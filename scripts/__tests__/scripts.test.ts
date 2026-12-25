import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import jsyaml from "js-yaml";
import { describe, expect, it } from "vitest";
import { formatQuarantineIssueContent, quarantineFailures } from "../quarantine-failures.ts";
import {
  MAX_FREE_PLAN_SHARDS,
  applySharding,
  buildAppEnv,
  buildRuntipiRestartOverride,
  classifyAppChangeFiles,
  classifyChangedApps,
  computeSmokeShardCount,
  getChangedApps,
  hasRuntimeRelevantConfigChange,
  parseCliArgs,
} from "../smoke-test.ts";
import { generateReadme, runSync } from "../sync-umbrel.ts";
import {
  DEFAULT_COMPOSE_TIMEOUT_MS,
  isDockerComposeAvailableAsync,
  parseComposeValidationArgs,
  validateSingleAppCompose,
} from "../validate-compose.ts";
import { classifyExternalReportFailures, classifyVitestAppsReport } from "../verify-sync.ts";

describe("Automation Scripts Unit & Regression Tests", () => {
  it("parseCliArgs parses flags including --help, --prune, --changed, and --shard", () => {
    const cli = parseCliArgs([
      "node",
      "smoke-test.ts",
      "--changed",
      "--base=origin/main",
      "--prune",
      "--shard=2/10",
      "--wait=15",
      "--max-up=5",
      "--help",
    ]);

    expect(cli.changed).toBe(true);
    expect(cli.baseRef).toBe("origin/main");
    expect(cli.prune).toBe(true);
    expect(cli.shard).toBe("2/10");
    expect(cli.waitSec).toBe(15);
    expect(cli.maxUp).toBe(5);
    expect(cli.help).toBe(true);
  });

  it("applySharding distributes apps across all requested shards without duplicates or drops", () => {
    const apps = ["alpha", "beta", "gamma", "delta", "epsilon", "zeta"];
    const sharded = [
      ...applySharding(apps, "1/3"),
      ...applySharding(apps, "2/3"),
      ...applySharding(apps, "3/3"),
    ].sort();
    expect(sharded).toEqual([...apps].sort());
  });

  it("computeSmokeShardCount maximizes shards up to the GitHub Free plan cap (20) without empty shards", () => {
    expect(MAX_FREE_PLAN_SHARDS).toBe(20);
    expect(computeSmokeShardCount(0, 0)).toBe(0);
    expect(computeSmokeShardCount(0, 4)).toBe(1);
    expect(computeSmokeShardCount(1, 0)).toBe(1);
    expect(computeSmokeShardCount(5, 0)).toBe(5);
    expect(computeSmokeShardCount(15, 2)).toBe(15);
    expect(computeSmokeShardCount(20, 0)).toBe(20);
    expect(computeSmokeShardCount(33, 0)).toBe(20);
    expect(computeSmokeShardCount(272, 0)).toBe(20);

    const apps33 = Array.from({ length: 33 }, (_, i) => `app-${String(i + 1).padStart(2, "0")}`);
    const shardCount = computeSmokeShardCount(apps33.length, 0);
    expect(shardCount).toBe(20);
    const seen: string[] = [];
    for (let s = 1; s <= shardCount; s++) {
      const slice = applySharding(apps33, `${s}/${shardCount}`);
      expect(slice.length).toBeGreaterThanOrEqual(1);
      seen.push(...slice);
    }
    expect(seen.sort()).toEqual(apps33);
  });

  it("buildAppEnv pre-creates host directories/files for both ${APP_DATA_DIR} and $APP_DATA_DIR", () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-smoke-env-"));
    const tmpDataBase = path.join(tmpRoot, "smoke-data");
    try {
      const appDir = path.join(tmpRoot, "apps", "sample-app");
      fs.mkdirSync(appDir, { recursive: true });
      fs.writeFileSync(
        path.join(appDir, "config.json"),
        JSON.stringify({ id: "sample-app", port: 8123, form_fields: [] }),
        "utf8",
      );
      fs.writeFileSync(
        path.join(appDir, "docker-compose.yml"),
        [
          "services:",
          "  sample-app:",
          "    image: alpine:latest",
          "    volumes:",
          "      - ${APP_DATA_DIR}/data/db:/db",
          "      - $APP_DATA_DIR/data/config.yml:/etc/app/config.yml",
        ].join("\n"),
        "utf8",
      );

      const env = buildAppEnv("sample-app", { rootDir: tmpRoot, dataBaseDir: tmpDataBase });
      expect(env.APP_PORT).toBe("8123");
      expect(fs.existsSync(path.join(env.APP_DATA_DIR, "data", "db"))).toBe(true);
      expect(fs.statSync(path.join(env.APP_DATA_DIR, "data", "db")).isDirectory()).toBe(true);
      expect(fs.existsSync(path.join(env.APP_DATA_DIR, "data", "config.yml"))).toBe(true);
      expect(fs.statSync(path.join(env.APP_DATA_DIR, "data", "config.yml")).isFile()).toBe(true);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it("quarantineFailures reverts modified tracked apps, cleans new extra files, deletes unverified new apps, updates README.md, and restores sync-state.json", () => {
    const tmpRepo = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-quarantine-"));
    try {
      const git = (args: string[]) => execFileSync("git", args, { cwd: tmpRepo, encoding: "utf8" });

      git(["init"]);
      git(["config", "core.autocrlf", "false"]);
      git(["config", "user.email", "test@example.com"]);
      git(["config", "user.name", "Test"]);

      // Seed initial committed state with 1 healthy app "good-app"
      const goodAppDir = path.join(tmpRepo, "apps", "good-app");
      fs.mkdirSync(goodAppDir, { recursive: true });
      fs.writeFileSync(
        path.join(goodAppDir, "config.json"),
        JSON.stringify({ id: "good-app", name: "Good App", version: "1.0.0", port: 8001, categories: ["utilities"] }),
        "utf8",
      );
      fs.writeFileSync(path.join(goodAppDir, "docker-compose.yml"), "services:\n  good-app:\n    image: alpine:1\n");

      const stateDir = path.join(tmpRepo, "state");
      fs.mkdirSync(stateDir, { recursive: true });
      fs.writeFileSync(
        path.join(stateDir, "sync-state.json"),
        JSON.stringify({
          last_synced_at: "2026-01-01T00:00:00.000Z",
          apps: {
            "good-app": {
              tipi_version: 1,
              version: "1.0.0",
              port: 8001,
              created_at: 1000,
              updated_at: 2000,
              upstream_hash: "h1",
            },
          },
        }),
        "utf8",
      );
      generateReadme({ rootDir: tmpRepo, skippedBlacklistCount: 10 });

      git(["add", "."]);
      git(["commit", "-m", "initial"]);

      // Simulate broken sync:
      // 1) modifies good-app + leaves an extra untracked file inside apps/good-app/data/bad.conf
      fs.writeFileSync(
        path.join(goodAppDir, "config.json"),
        JSON.stringify({ id: "good-app", name: "Good App", version: "2.0.0", port: 8001, categories: ["utilities"] }),
        "utf8",
      );
      fs.mkdirSync(path.join(goodAppDir, "data"), { recursive: true });
      fs.writeFileSync(path.join(goodAppDir, "data", "bad.conf"), "broken", "utf8");

      // 2) adds a broken brand-new app "bad-new-app"
      const badNewDir = path.join(tmpRepo, "apps", "bad-new-app");
      fs.mkdirSync(badNewDir, { recursive: true });
      fs.writeFileSync(
        path.join(badNewDir, "config.json"),
        JSON.stringify({ id: "bad-new-app", name: "Bad New App", version: "1.0.0", port: 8002, categories: ["ai"] }),
        "utf8",
      );
      fs.writeFileSync(
        path.join(badNewDir, "docker-compose.yml"),
        "services:\n  bad-new-app:\n    image: alpine:bad\n",
      );

      // Confirm getChangedApps sees BOTH modified & untracked apps (-uall)
      expect(getChangedApps(undefined, tmpRepo)).toEqual(["bad-new-app", "good-app"]);

      // Update sync-state.json & README.md as sync would before smoke tests
      fs.writeFileSync(
        path.join(stateDir, "sync-state.json"),
        JSON.stringify({
          last_synced_at: "2026-01-02T00:00:00.000Z",
          apps: {
            "good-app": {
              tipi_version: 2,
              version: "2.0.0",
              port: 8001,
              created_at: 1000,
              updated_at: 3000,
              upstream_hash: "h2",
            },
            "bad-new-app": {
              tipi_version: 1,
              version: "1.0.0",
              port: 8002,
              created_at: 3000,
              updated_at: 3000,
              upstream_hash: "h3",
            },
          },
        }),
        "utf8",
      );
      generateReadme({ rootDir: tmpRepo, skippedBlacklistCount: 10 });

      const failuresPath = path.join(stateDir, "failures.json");
      fs.writeFileSync(
        failuresPath,
        JSON.stringify([
          { appId: "good-app", status: "CRASHED", details: "Container exited" },
          { appId: "bad-new-app", status: "PULL_FAILED", details: "Not found" },
        ]),
        "utf8",
      );

      const count = quarantineFailures(failuresPath, { rootDir: tmpRepo, githubActions: false });
      expect(count).toBe(2);

      // Verifications
      expect(fs.existsSync(failuresPath)).toBe(false);
      expect(fs.existsSync(badNewDir)).toBe(false);
      expect(fs.existsSync(path.join(goodAppDir, "data", "bad.conf"))).toBe(false);

      const revertedGoodConfig = JSON.parse(fs.readFileSync(path.join(goodAppDir, "config.json"), "utf8"));
      expect(revertedGoodConfig.version).toBe("1.0.0");

      const restoredState = JSON.parse(fs.readFileSync(path.join(stateDir, "sync-state.json"), "utf8"));
      expect(Object.keys(restoredState.apps)).toEqual(["good-app"]);
      expect(restoredState.apps["good-app"].version).toBe("1.0.0");

      const readme = fs.readFileSync(path.join(tmpRepo, "README.md"), "utf8");
      expect(readme).toContain("Ported Active Apps**: **1**");
      expect(readme).toContain("Blacklisted Duplicates / Disabled Apps**: **10**");
      expect(readme).toContain("`good-app`");
      expect(readme).not.toContain("`bad-new-app`");
    } finally {
      fs.rmSync(tmpRepo, { recursive: true, force: true });
    }
  });

  it("hasRuntimeRelevantConfigChange distinguishes metadata updates from runtime config changes", () => {
    const base = {
      id: "demo",
      port: 8080,
      uid: 1000,
      gid: 1000,
      form_fields: [{ env_variable: "APP_PASSWORD", type: "random" }],
      https: false,
      url_suffix: "/app",
      tipi_version: 1,
      updated_at: 1000,
      description: "Old desc",
    };

    expect(
      hasRuntimeRelevantConfigChange(base, {
        ...base,
        tipi_version: 2,
        updated_at: 2000,
        version: "1.2.3",
        description: "Updated prose",
      }),
    ).toBe(false);

    expect(hasRuntimeRelevantConfigChange(base, { ...base, port: 18080 })).toBe(true);
    expect(hasRuntimeRelevantConfigChange(base, { ...base, form_fields: [] })).toBe(true);
    expect(hasRuntimeRelevantConfigChange(null, base)).toBe(true);
  });

  it("classifyAppChangeFiles and classifyChangedApps separate runtime apps from metadata/syntax-only updates", () => {
    expect(
      classifyAppChangeFiles(["metadata/description.md", "config.json"], {
        existedBefore: true,
        prevConfig: { port: 8080, form_fields: [] },
        nextConfig: { port: 8080, form_fields: [], description: "Edited" },
      }),
    ).toBe("syntax-only");

    expect(
      classifyAppChangeFiles(["data/nginx.conf"], {
        existedBefore: true,
        prevConfig: { port: 8080 },
        nextConfig: { port: 8080 },
      }),
    ).toBe("runtime");

    expect(
      classifyAppChangeFiles(["metadata/description.md"], {
        existedBefore: false,
      }),
    ).toBe("runtime");

    const tmpRepo = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-classify-"));
    try {
      const git = (args: string[]) => execFileSync("git", args, { cwd: tmpRepo, encoding: "utf8" });
      git(["init"]);
      git(["config", "core.autocrlf", "false"]);
      git(["config", "user.email", "test@example.com"]);
      git(["config", "user.name", "Test"]);

      for (const id of ["docs-only", "compose-changed"]) {
        const dir = path.join(tmpRepo, "apps", id, "metadata");
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(
          path.join(tmpRepo, "apps", id, "config.json"),
          JSON.stringify({ id, port: 8000, form_fields: [], tipi_version: 1, updated_at: 100 }),
        );
        fs.writeFileSync(
          path.join(tmpRepo, "apps", id, "docker-compose.yml"),
          "services:\n  web:\n    image: alpine\n",
        );
        fs.writeFileSync(path.join(dir, "description.md"), "v1");
      }
      git(["add", "."]);
      git(["commit", "-m", "init"]);

      // Update only description.md + non-runtime config.json fields on docs-only
      fs.writeFileSync(path.join(tmpRepo, "apps", "docs-only", "metadata", "description.md"), "v2");
      fs.writeFileSync(
        path.join(tmpRepo, "apps", "docs-only", "config.json"),
        JSON.stringify({ id: "docs-only", port: 8000, form_fields: [], tipi_version: 2, updated_at: 200 }),
      );

      // Update compose on compose-changed
      fs.writeFileSync(
        path.join(tmpRepo, "apps", "compose-changed", "docker-compose.yml"),
        "services:\n  web:\n    image: alpine:3.21\n",
      );

      // Add brand-new app
      fs.mkdirSync(path.join(tmpRepo, "apps", "brand-new"), { recursive: true });
      fs.writeFileSync(
        path.join(tmpRepo, "apps", "brand-new", "config.json"),
        JSON.stringify({ id: "brand-new", port: 8001, form_fields: [] }),
      );
      fs.writeFileSync(
        path.join(tmpRepo, "apps", "brand-new", "docker-compose.yml"),
        "services:\n  web:\n    image: alpine\n",
      );

      const plan = classifyChangedApps({ rootDir: tmpRepo });
      expect(plan.syntaxOnlyApps).toEqual(["docs-only"]);
      expect(plan.runtimeApps).toEqual(["brand-new", "compose-changed"]);
      expect(plan.allChangedApps).toEqual(["brand-new", "compose-changed", "docs-only"]);
    } finally {
      fs.rmSync(tmpRepo, { recursive: true, force: true });
    }
  });

  it("buildAppEnv preserves existing data files such as torrc and default-password instead of truncating them", () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-preserve-data-"));
    const tmpDataBase = path.join(tmpRoot, "smoke-data");
    try {
      const appDir = path.join(tmpRoot, "apps", "simplexmq");
      fs.mkdirSync(path.join(appDir, "data"), { recursive: true });
      fs.writeFileSync(
        path.join(appDir, "config.json"),
        JSON.stringify({ id: "simplexmq", port: 8000, form_fields: [] }),
      );
      fs.writeFileSync(path.join(appDir, "data", "torrc"), "SocksPort 0.0.0.0:9050\n");
      fs.writeFileSync(
        path.join(appDir, "docker-compose.yml"),
        "services:\n  simplexmq-tor:\n    image: ghcr.io/getumbrel/tor:0.4.9.11\n    volumes:\n      - ${APP_DATA_DIR}/data/torrc:/etc/tor/torrc:ro\n",
      );

      const env = buildAppEnv("simplexmq", { rootDir: tmpRoot, dataBaseDir: tmpDataBase });
      expect(fs.readFileSync(path.join(env.APP_DATA_DIR, "data", "torrc"), "utf8")).toBe("SocksPort 0.0.0.0:9050\n");
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it("applySharding handles multi-shard bin-packing and quarantineFailures skips empty or unsafe entries cleanly", () => {
    const manyApps = Array.from({ length: 25 }, (_, i) => `app-${String(i).padStart(2, "0")}`);
    const seen: string[] = [];
    for (let s = 1; s <= 6; s++) {
      seen.push(...applySharding(manyApps, `${s}/6`));
    }
    expect(seen.sort()).toEqual(manyApps.sort());

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-quarantine-guard-"));
    try {
      const emptyFile = path.join(tmpDir, "empty.json");
      fs.writeFileSync(emptyFile, "   \n");
      expect(quarantineFailures(emptyFile, { rootDir: tmpDir, githubActions: false })).toBe(0);
      expect(fs.existsSync(emptyFile)).toBe(false);

      const badIdFile = path.join(tmpDir, "bad-id.json");
      fs.writeFileSync(badIdFile, JSON.stringify([{ appId: "../../etc/passwd", status: "CRASHED" }]));
      expect(quarantineFailures(badIdFile, { rootDir: tmpDir, githubActions: false })).toBe(0);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("maintains consistent MIT license metadata, NOTICE third-party scope, and README license notices", () => {
    const repoRoot = path.resolve(import.meta.dirname, "..", "..");
    const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8"));
    const lock = JSON.parse(fs.readFileSync(path.join(repoRoot, "package-lock.json"), "utf8"));
    const licenseText = fs.readFileSync(path.join(repoRoot, "LICENSE"), "utf8");
    const noticeText = fs.readFileSync(path.join(repoRoot, "NOTICE"), "utf8");
    const readmeText = fs.readFileSync(path.join(repoRoot, "README.md"), "utf8");

    expect(pkg.license).toBe("MIT");
    expect(lock.packages?.[""]?.license).toBe("MIT");
    expect(licenseText).toMatch(/^MIT License\n/);
    expect(licenseText).toContain("Permission is hereby granted, free of charge");
    expect(noticeText).toContain("getumbrel/umbrel-apps");
    expect(noticeText).toContain("getumbrel/umbrel-apps-gallery");
    expect(noticeText).toContain("not claim copyright over, nor relicense under MIT");
    expect(readmeText).toContain("## License & Third-Party Notices");
    expect(readmeText).toContain("[`LICENSE`](./LICENSE)");
    expect(readmeText).toContain("[`NOTICE`](./NOTICE)");
  });

  it("verify-sync classifies changed per-app test/schema failures as quarantinable and global/untouched failures as fatal", () => {
    const changedApps = new Set(["changed-bad-app"]);

    const vitestClassified = classifyVitestAppsReport(
      {
        success: false,
        testResults: [
          {
            name: "apps/__tests__/umbrel-port.test.ts",
            status: "failed",
            assertionResults: [
              {
                ancestorTitles: [
                  "Umbrel -> Runtipi Port Integrity & Security Suite",
                  "Per-app zero-leak, digest removal, DNS rewrite, and JPEG magic header validation",
                ],
                fullName: "Per-app > changed-bad-app",
                status: "failed",
                title: "changed-bad-app",
                failureMessages: ["Leaked $DEVICE_HOSTNAME"],
              },
              {
                ancestorTitles: ["Umbrel -> Runtipi Port Integrity & Security Suite"],
                fullName: "state/sync-state.json is strictly synchronized with apps/",
                status: "failed",
                title: "state/sync-state.json is strictly synchronized with apps/",
                failureMessages: ["State mismatch"],
              },
            ],
          },
        ],
      },
      changedApps,
    );

    expect(vitestClassified.perAppQuarantine).toEqual([
      {
        appId: "changed-bad-app",
        status: "TEST_APPS_FAILED",
        stage: "prepare",
        details: "Leaked $DEVICE_HOSTNAME",
      },
    ]);
    expect(vitestClassified.globalFailures).toHaveLength(1);
    expect(vitestClassified.globalFailures[0]).toContain("state/sync-state.json");

    // Untouched app failure must never be silently quarantined
    const external = classifyExternalReportFailures(
      {
        failures: [
          { appId: "changed-bad-app", status: "schema-invalid", details: "bad config" },
          { appId: "untouched-app", status: "schema-invalid", details: "regression" },
        ],
      },
      changedApps,
      "SCHEMA_INVALID",
    );
    expect(external.perAppQuarantine.map((f) => f.appId)).toEqual(["changed-bad-app"]);
    expect(external.globalFailures).toHaveLength(1);
    expect(external.globalFailures[0]).toContain("untouched-app");
  });

  it("buildAppEnv preserves explicit empty-string form_field defaults instead of clobbering them with placeholder values", () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-empty-default-"));
    try {
      const appDir = path.join(tmpRoot, "apps", "executor");
      fs.mkdirSync(appDir, { recursive: true });
      fs.writeFileSync(
        path.join(appDir, "config.json"),
        JSON.stringify({
          id: "executor",
          port: 4788,
          form_fields: [
            {
              type: "text",
              label: "Executor trusted origins",
              required: false,
              default: "",
              env_variable: "APP_EXECUTOR_TRUSTED_ORIGINS",
            },
          ],
        }),
      );
      fs.writeFileSync(
        path.join(appDir, "docker-compose.yml"),
        [
          "services:",
          "  executor:",
          "    image: alpine:latest",
          "    environment:",
          "      - EXECUTOR_TRUSTED_ORIGINS=${APP_EXECUTOR_TRUSTED_ORIGINS:-https://${APP_DOMAIN}}",
          "      - UNDECLARED_VAR=${UNDECLARED_CUSTOM_TOKEN}",
          "",
        ].join("\n"),
      );

      const env = buildAppEnv("executor", { rootDir: tmpRoot, dataBaseDir: path.join(tmpRoot, "smoke") });
      expect(env.APP_EXECUTOR_TRUSTED_ORIGINS).toBe("");
      expect(env.UNDECLARED_CUSTOM_TOKEN).toBe("default");
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it("buildAppEnv only chmods script files (.sh or shebang) executable without widening non-script secret/config modes", () => {
    if (process.platform === "win32") return;
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-chmod-scope-"));
    try {
      const appDir = path.join(tmpRoot, "apps", "secret-app");
      fs.mkdirSync(path.join(appDir, "data"), { recursive: true });
      fs.writeFileSync(
        path.join(appDir, "config.json"),
        JSON.stringify({ id: "secret-app", port: 8181, form_fields: [] }),
      );
      fs.writeFileSync(
        path.join(appDir, "docker-compose.yml"),
        "services:\n  secret-app:\n    image: alpine:latest\n    volumes:\n      - ${APP_DATA_DIR}/data:/data\n",
      );

      const secretFile = path.join(appDir, "data", "admin-password");
      const shFile = path.join(appDir, "data", "run.sh");
      const shebangFile = path.join(appDir, "data", "entrypoint");
      fs.writeFileSync(secretFile, "supersecret\n", "utf8");
      fs.chmodSync(secretFile, 0o600);
      fs.writeFileSync(shFile, "echo ok\n", "utf8");
      fs.chmodSync(shFile, 0o644);
      fs.writeFileSync(shebangFile, "#!/bin/sh\necho ok\n", "utf8");
      fs.chmodSync(shebangFile, 0o644);

      const env = buildAppEnv("secret-app", { rootDir: tmpRoot, dataBaseDir: path.join(tmpRoot, "smoke") });
      const copiedSecretMode = fs.statSync(path.join(env.APP_DATA_DIR, "data", "admin-password")).mode & 0o777;
      const copiedShMode = fs.statSync(path.join(env.APP_DATA_DIR, "data", "run.sh")).mode & 0o777;
      const copiedShebangMode = fs.statSync(path.join(env.APP_DATA_DIR, "data", "entrypoint")).mode & 0o777;

      expect(copiedSecretMode & 0o077).toBe(0);
      expect(copiedShMode & 0o111).toBeGreaterThan(0);
      expect(copiedShebangMode & 0o111).toBeGreaterThan(0);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it("parseComposeValidationArgs parses flags and validateSingleAppCompose wires env, timeout, and error handling deterministically", async () => {
    const cli = parseComposeValidationArgs([
      "--changed",
      "--base=origin/main",
      "--app=alpha,beta",
      "--report-json=/tmp/out.json",
      "--require-docker",
    ]);
    expect(cli.mode).toBe("apps");
    expect(cli.baseRef).toBe("origin/main");
    expect(cli.appIds).toEqual(["alpha", "beta"]);
    expect(cli.reportJsonPath).toBe("/tmp/out.json");
    expect(cli.requireDocker).toBe(true);

    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-compose-unit-"));
    try {
      const missing = await validateSingleAppCompose("missing-app", { rootDir: tmpRoot });
      expect(missing).toEqual({
        appId: "missing-app",
        status: "compose-invalid",
        details: "Missing apps/missing-app/docker-compose.yml",
      });

      const okDir = path.join(tmpRoot, "apps", "valid-app");
      fs.mkdirSync(okDir, { recursive: true });
      fs.writeFileSync(
        path.join(okDir, "config.json"),
        JSON.stringify({ id: "valid-app", port: 8099, form_fields: [] }),
      );
      fs.writeFileSync(
        path.join(okDir, "docker-compose.yml"),
        "services:\n  valid-app:\n    image: alpine:latest\n    environment:\n      - PORT=${APP_PORT}\n",
      );

      let seenArgs: string[] = [];
      let seenTimeout = 0;
      let seenEnv: Record<string, string> = {};
      const okResult = await validateSingleAppCompose("valid-app", {
        rootDir: tmpRoot,
        execCompose: async (args, opts) => {
          seenArgs = args;
          seenTimeout = opts.timeout;
          seenEnv = opts.env;
        },
      });
      expect(okResult).toBeNull();
      expect(seenArgs).toEqual(["compose", "-f", path.join(okDir, "docker-compose.yml"), "config", "-q"]);
      expect(seenTimeout).toBe(DEFAULT_COMPOSE_TIMEOUT_MS);
      expect(seenEnv.APP_PORT).toBe("8099");
      expect(seenEnv.ROOT_FOLDER_HOST).toBe(seenEnv.APP_DATA_DIR);
      expect(seenEnv.APP_CONTAINER_USER).toBe("1000:1000");

      const errResult = await validateSingleAppCompose("valid-app", {
        rootDir: tmpRoot,
        timeoutMs: 12_345,
        execCompose: async (_args, opts) => {
          expect(opts.timeout).toBe(12_345);
          const err: any = new Error("compose failed");
          err.stderr = "service depends on undefined service nonexistent-service";
          throw err;
        },
      });
      expect(errResult).toEqual({
        appId: "valid-app",
        status: "compose-invalid",
        details: "service depends on undefined service nonexistent-service",
      });
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it("validateSingleAppCompose validates valid and catches broken compose files against real Docker Compose CLI", async () => {
    if (!(await isDockerComposeAvailableAsync())) return;

    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-compose-val-"));
    const sharedDataDir = path.join(tmpRoot, "smoke-data");
    try {
      const okDir = path.join(tmpRoot, "apps", "valid-app");
      fs.mkdirSync(okDir, { recursive: true });
      fs.writeFileSync(
        path.join(okDir, "config.json"),
        JSON.stringify({ id: "valid-app", port: 8099, form_fields: [] }),
      );
      fs.writeFileSync(
        path.join(okDir, "docker-compose.yml"),
        "services:\n  valid-app:\n    image: alpine:latest\n    environment:\n      - PORT=${APP_PORT}\n",
      );

      const badDir = path.join(tmpRoot, "apps", "broken-app");
      fs.mkdirSync(badDir, { recursive: true });
      fs.writeFileSync(path.join(badDir, "config.json"), JSON.stringify({ id: "broken-app", port: 8100 }));
      fs.writeFileSync(
        path.join(badDir, "docker-compose.yml"),
        "services:\n  broken-app:\n    image: alpine:latest\n    depends_on:\n      - nonexistent-service\n",
      );

      const [validResult, brokenResult] = await Promise.all([
        validateSingleAppCompose("valid-app", { rootDir: tmpRoot, dataBaseDir: sharedDataDir }),
        validateSingleAppCompose("broken-app", { rootDir: tmpRoot, dataBaseDir: sharedDataDir }),
      ]);

      expect(validResult).toBeNull();
      expect(brokenResult?.appId).toBe("broken-app");
      expect(brokenResult?.status).toBe("compose-invalid");
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  }, 30_000);

  it("formatQuarantineIssueContent differentiates prepare vs smoke issue titles and runSync isolates per-app errors", async () => {
    const prepIssue = formatQuarantineIssueContent({
      appId: "broken-upstream",
      status: "SYNC_TRANSPILE_FAILED",
      stage: "prepare",
      details: "No valid runtime services",
    });
    expect(prepIssue.title).toContain("Falha no Prepare/Validação: broken-upstream");

    const smokeIssue = formatQuarantineIssueContent({
      appId: "crashing-upstream",
      status: "CRASHED",
      stage: "smoke",
      details: "Exit code 1",
    });
    expect(smokeIssue.title).toContain("Falha no Smoke Test: crashing-upstream");

    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-sync-isolate-"));
    try {
      fs.mkdirSync(path.join(tmpRoot, "apps"), { recursive: true });
      fs.mkdirSync(path.join(tmpRoot, "state"), { recursive: true });
      fs.writeFileSync(
        path.join(tmpRoot, "blacklist.json"),
        JSON.stringify({ blacklisted_umbrel_ids: [], runtipi_official_apps: [], reserved_runtipi_ports: [] }),
      );

      const umbrelDir = path.join(tmpRoot, "umbrel-apps");
      const galleryDir = path.join(tmpRoot, "gallery");
      fs.mkdirSync(galleryDir, { recursive: true });

      // Broken app (app_proxy only -> throws "no valid runtime services")
      fs.mkdirSync(path.join(umbrelDir, "broken-app"), { recursive: true });
      fs.writeFileSync(
        path.join(umbrelDir, "broken-app", "umbrel-app.yml"),
        "id: broken-app\nname: Broken App\nversion: '1.0.0'\ntagline: Broken\ndescription: Broken\ncategory: utilities\ndeveloper: Dev\nwebsite: https://example.com\nrepo: https://example.com\nsupport: https://example.com\nport: 8111\n",
      );
      fs.writeFileSync(
        path.join(umbrelDir, "broken-app", "docker-compose.yml"),
        "services:\n  app_proxy:\n    environment:\n      APP_HOST: broken_web_1\n      APP_PORT: 80\n",
      );

      // Healthy app
      fs.mkdirSync(path.join(umbrelDir, "healthy-app"), { recursive: true });
      fs.writeFileSync(
        path.join(umbrelDir, "healthy-app", "umbrel-app.yml"),
        "id: healthy-app\nname: Healthy App\nversion: '1.2.3'\ntagline: Healthy\ndescription: Healthy app description\ncategory: utilities\ndeveloper: Dev\nwebsite: https://example.com\nrepo: https://example.com\nsupport: https://example.com\nport: 8112\n",
      );
      fs.writeFileSync(
        path.join(umbrelDir, "healthy-app", "docker-compose.yml"),
        "services:\n  web:\n    image: nginx:1.2.3\n",
      );

      const failuresJsonPath = path.join(tmpRoot, "sync-failures.json");
      await runSync({
        rootDir: tmpRoot,
        umbrelDir,
        galleryDir,
        failuresJsonPath,
      });

      const recorded = JSON.parse(fs.readFileSync(failuresJsonPath, "utf8"));
      expect(recorded).toHaveLength(1);
      expect(recorded[0].appId).toBe("broken-app");
      expect(recorded[0].status).toBe("SYNC_TRANSPILE_FAILED");
      expect(fs.existsSync(path.join(tmpRoot, "apps", "broken-app"))).toBe(false);
      expect(fs.existsSync(path.join(tmpRoot, "apps", "healthy-app", "config.json"))).toBe(true);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it("buildAppEnv generates byte-sized base64 strings when form field encoding is base64", () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-smoke-base64-"));
    try {
      fs.mkdirSync(path.join(tmpRoot, "apps", "b64-app"), { recursive: true });
      fs.writeFileSync(
        path.join(tmpRoot, "apps", "b64-app", "config.json"),
        JSON.stringify({
          id: "b64-app",
          port: 8080,
          form_fields: [
            { type: "random", label: "B64 Key", min: 32, encoding: "base64", env_variable: "APP_B64_KEY" },
            { type: "random", label: "Hex Key", min: 32, encoding: "hex", env_variable: "APP_HEX_KEY" },
          ],
        }),
      );
      const env = buildAppEnv("b64-app", { rootDir: tmpRoot, dataBaseDir: path.join(tmpRoot, "smoke-data") });
      expect(Buffer.from(env.APP_B64_KEY, "base64").length).toBe(32);
      expect(env.APP_HEX_KEY).toMatch(/^[0-9a-f]{32}$/);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it("buildRuntipiRestartOverride mirrors Runtipi default restart policy without overriding explicit restart", () => {
    const composeRaw = [
      "services:",
      "  app:",
      "    image: alpine:latest",
      "    depends_on:",
      "      init:",
      "        condition: service_completed_successfully",
      "  init:",
      "    image: busybox:1.37",
      "    restart: 'no'",
      "  migrator:",
      "    image: busybox:1.37",
      "    restart: on-failure",
    ].join("\n");

    const overrideYaml = buildRuntipiRestartOverride(composeRaw);
    expect(overrideYaml).not.toBeNull();
    expect(jsyaml.load(overrideYaml!)).toEqual({
      services: {
        app: { restart: "unless-stopped" },
      },
    });

    const allExplicit = ["services:", "  app:", "    image: alpine", "    restart: 'no'"].join("\n");
    expect(buildRuntipiRestartOverride(allExplicit)).toBeNull();
  });
});
