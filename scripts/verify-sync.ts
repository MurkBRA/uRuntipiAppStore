import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { type FailureItem, quarantineFailures } from "./quarantine-failures.ts";
import { getChangedApps } from "./smoke-test.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const PER_APP_DESCRIBE_TITLES = new Set([
  "config.json satisfies @runtipi/common appInfoSchema",
  "docker-compose.json satisfies @runtipi/common parseComposeJson",
  "docker-compose.yml satisfies @runtipi/common dynamicComposeSchemaYaml v2",
  "package files, versions, form_fields, and timestamps are consistent",
  "Per-app zero-leak, digest removal, DNS rewrite, and JPEG magic header validation",
]);

export interface VitestJsonOutput {
  success: boolean;
  testResults?: Array<{
    name: string;
    status: string;
    message?: string;
    assertionResults?: Array<{
      ancestorTitles: string[];
      fullName: string;
      status: string;
      title: string;
      failureMessages?: string[];
    }>;
  }>;
}

export interface ClassifiedVitestResults {
  perAppQuarantine: FailureItem[];
  globalFailures: string[];
}

export function classifyVitestAppsReport(report: VitestJsonOutput, changedApps: Set<string>): ClassifiedVitestResults {
  const perAppMap = new Map<string, FailureItem>();
  const globalFailures: string[] = [];

  for (const fileResult of report.testResults || []) {
    const assertions = fileResult.assertionResults || [];
    if (fileResult.status === "failed" && assertions.length === 0) {
      globalFailures.push(`Test file failed to execute (${fileResult.name}): ${fileResult.message || "unknown error"}`);
      continue;
    }

    for (const assertion of assertions) {
      if (assertion.status !== "failed") continue;
      const details = (assertion.failureMessages || []).join("\n").trim() || assertion.fullName;
      const isPerAppTest =
        assertion.ancestorTitles.length === 2 && PER_APP_DESCRIBE_TITLES.has(assertion.ancestorTitles[1]);

      if (isPerAppTest && changedApps.has(assertion.title)) {
        const existing = perAppMap.get(assertion.title);
        if (existing) {
          existing.details = `${existing.details}\n\n${details}`;
        } else {
          perAppMap.set(assertion.title, {
            appId: assertion.title,
            status: "TEST_APPS_FAILED",
            stage: "prepare",
            details,
          });
        }
      } else {
        globalFailures.push(`[${assertion.fullName}] ${details}`);
      }
    }
  }

  if (!report.success && perAppMap.size === 0 && globalFailures.length === 0) {
    globalFailures.push("Vitest apps suite failed without structured assertion details.");
  }

  return {
    perAppQuarantine: Array.from(perAppMap.values()),
    globalFailures,
  };
}

export interface ExternalCheckReport {
  failures?: Array<{
    appId: string;
    status: string;
    details?: string;
  }>;
}

export function classifyExternalReportFailures(
  report: ExternalCheckReport,
  changedApps: Set<string>,
  defaultStatus: string,
): { perAppQuarantine: FailureItem[]; globalFailures: string[] } {
  const perAppQuarantine: FailureItem[] = [];
  const globalFailures: string[] = [];

  for (const f of report.failures || []) {
    if (f.appId && changedApps.has(f.appId)) {
      perAppQuarantine.push({
        appId: f.appId,
        status: f.status || defaultStatus,
        stage: "prepare",
        details: f.details || defaultStatus,
      });
    } else {
      globalFailures.push(`[${f.appId || "unknown"}] (${f.status || defaultStatus}): ${f.details || "failed"}`);
    }
  }

  return { perAppQuarantine, globalFailures };
}

function mergeFailureItems(lists: FailureItem[][]): FailureItem[] {
  const byApp = new Map<string, FailureItem>();
  for (const list of lists) {
    for (const item of list) {
      if (!item.appId) continue;
      const prev = byApp.get(item.appId);
      if (prev) {
        const statuses = new Set([...prev.status.split("+"), item.status]);
        prev.status = Array.from(statuses).join("+");
        prev.details = [prev.details, item.details].filter(Boolean).join("\n\n---\n\n");
      } else {
        byApp.set(item.appId, { ...item, stage: "prepare" });
      }
    }
  }
  return Array.from(byApp.values()).sort((a, b) => a.appId.localeCompare(b.appId));
}

function runAppsTestsJson(rootDir: string, outputFile: string): VitestJsonOutput {
  const res = spawnSync(
    process.execPath,
    [
      path.join(rootDir, "node_modules", "vitest", "vitest.mjs"),
      "run",
      "apps/__tests__/apps.test.ts",
      "apps/__tests__/umbrel-port.test.ts",
      "--reporter=json",
      `--outputFile=${outputFile}`,
    ],
    {
      cwd: rootDir,
      encoding: "utf8",
      maxBuffer: 50 * 1024 * 1024,
    },
  );

  if (!fs.existsSync(outputFile)) {
    throw new Error(
      `Vitest apps test suite did not emit JSON report (exit=${res.status}): ${res.stderr || res.stdout}`,
    );
  }

  return JSON.parse(fs.readFileSync(outputFile, "utf8")) as VitestJsonOutput;
}

function runValidateJsonWithReport(rootDir: string, reportFile: string): { ok: boolean; report: ExternalCheckReport } {
  const res = spawnSync(process.execPath, ["scripts/validate-json.js", `--report-json=${reportFile}`], {
    cwd: rootDir,
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
  });

  if (!fs.existsSync(reportFile)) {
    throw new Error(
      `validate-json.js failed before producing report (exit=${res.status}): ${res.stderr || res.stdout}`,
    );
  }

  const report = JSON.parse(fs.readFileSync(reportFile, "utf8")) as ExternalCheckReport;
  return { ok: res.status === 0, report };
}

function runValidateComposeWithReport(
  rootDir: string,
  reportFile: string,
  requireDocker: boolean,
): { ok: boolean; report: ExternalCheckReport } {
  const args = [
    "--experimental-strip-types",
    "scripts/validate-compose.ts",
    "--changed",
    `--report-json=${reportFile}`,
  ];
  if (requireDocker) args.push("--require-docker");

  const res = spawnSync(process.execPath, args, {
    cwd: rootDir,
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
  });

  if (!fs.existsSync(reportFile)) {
    throw new Error(
      `validate-compose.ts failed before producing report (exit=${res.status}): ${res.stderr || res.stdout}`,
    );
  }

  const report = JSON.parse(fs.readFileSync(reportFile, "utf8")) as ExternalCheckReport;
  return { ok: res.status === 0, report };
}

export interface PrepareVerifyOptions {
  rootDir?: string;
  syncFailuresPath?: string;
  quarantineOutPath?: string;
  requireDocker?: boolean;
}

export interface PrepareVerifyResult {
  quarantined: FailureItem[];
}

export function runPrepareVerification(options?: PrepareVerifyOptions): PrepareVerifyResult {
  const rootDir = options?.rootDir ?? ROOT_DIR;
  const requireDocker = options?.requireDocker ?? false;
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-verify-sync-"));

  try {
    let syncFailures: FailureItem[] = [];
    if (options?.syncFailuresPath && fs.existsSync(options.syncFailuresPath)) {
      const raw = fs.readFileSync(options.syncFailuresPath, "utf8").trim();
      if (raw) {
        syncFailures = JSON.parse(raw) as FailureItem[];
      }
    }

    const changedApps = new Set(getChangedApps(undefined, rootDir));

    const vitestOutPath = path.join(workDir, "vitest-apps.json");
    const vitestReport = runAppsTestsJson(rootDir, vitestOutPath);
    const vitestClassified = classifyVitestAppsReport(vitestReport, changedApps);

    const schemaReportPath = path.join(workDir, "schema-report.json");
    const schemaOutcome = runValidateJsonWithReport(rootDir, schemaReportPath);
    const schemaClassified = classifyExternalReportFailures(schemaOutcome.report, changedApps, "SCHEMA_INVALID");

    const composeReportPath = path.join(workDir, "compose-report.json");
    const composeOutcome = runValidateComposeWithReport(rootDir, composeReportPath, requireDocker);
    const composeClassified = classifyExternalReportFailures(composeOutcome.report, changedApps, "COMPOSE_INVALID");

    const allGlobalFailures = [
      ...vitestClassified.globalFailures,
      ...schemaClassified.globalFailures,
      ...composeClassified.globalFailures,
    ];

    if (allGlobalFailures.length > 0) {
      throw new Error(
        `Non-quarantinable global or untouched-app failures detected during prepare verification:\n- ${allGlobalFailures.join("\n- ")}`,
      );
    }

    const combinedQuarantine = mergeFailureItems([
      syncFailures,
      vitestClassified.perAppQuarantine,
      schemaClassified.perAppQuarantine,
      composeClassified.perAppQuarantine,
    ]);

    if (combinedQuarantine.length > 0) {
      const quarantineInputPath = path.join(workDir, "to-quarantine.json");
      fs.writeFileSync(quarantineInputPath, `${JSON.stringify(combinedQuarantine, null, 2)}\n`, "utf8");
      quarantineFailures(quarantineInputPath, {
        rootDir,
        githubActions: false,
        stage: "prepare",
      });

      // Re-verify ALL store checks strictly pass after quarantining broken changed apps
      console.log("\n🔍 Re-verifying entire store after prepare-stage quarantine cleanup...");
      const postVitest = runAppsTestsJson(rootDir, path.join(workDir, "post-vitest.json"));
      if (!postVitest.success) {
        throw new Error("apps/__tests__ still failed after prepare-stage quarantine cleanup.");
      }

      const postSchema = runValidateJsonWithReport(rootDir, path.join(workDir, "post-schema.json"));
      if (!postSchema.ok || (postSchema.report.failures || []).length > 0) {
        throw new Error("validate-json.js still failed after prepare-stage quarantine cleanup.");
      }

      const postCompose = runValidateComposeWithReport(rootDir, path.join(workDir, "post-compose.json"), requireDocker);
      if (!postCompose.ok || (postCompose.report.failures || []).length > 0) {
        throw new Error("validate-compose.ts still failed after prepare-stage quarantine cleanup.");
      }
      console.log("✅ Store verification passed 100% after prepare-stage quarantine.\n");
    } else {
      if (!vitestReport.success || !schemaOutcome.ok || !composeOutcome.ok) {
        throw new Error("Verification suite reported failures without attributable changed apps.");
      }
      console.log("✅ Store verification passed with zero prepare-stage quarantines.\n");
    }

    if (options?.quarantineOutPath) {
      fs.mkdirSync(path.dirname(options.quarantineOutPath), { recursive: true });
      fs.writeFileSync(options.quarantineOutPath, `${JSON.stringify(combinedQuarantine, null, 2)}\n`, "utf8");
    }

    // Ensure git doesn't keep stale untracked dirs if an empty dir lingered
    execFileSync("git", ["status", "--short"], { cwd: rootDir, stdio: "ignore" });

    return { quarantined: combinedQuarantine };
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

function parseVerifyCliArgs(argv: string[]): PrepareVerifyOptions {
  let syncFailuresPath: string | undefined;
  let quarantineOutPath: string | undefined;
  let requireDocker = false;

  for (const arg of argv) {
    if (arg.startsWith("--sync-failures=")) {
      syncFailuresPath = path.resolve(arg.slice("--sync-failures=".length).trim());
    } else if (arg.startsWith("--quarantine-out=")) {
      quarantineOutPath = path.resolve(arg.slice("--quarantine-out=".length).trim());
    } else if (arg === "--require-docker") {
      requireDocker = true;
    }
  }

  return { syncFailuresPath, quarantineOutPath, requireDocker };
}

const isEntrypoint = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  const cli = parseVerifyCliArgs(process.argv.slice(2));
  try {
    const res = runPrepareVerification(cli);
    console.log(
      `Prepare verification summary: ${res.quarantined.length} quarantined app(s)${
        res.quarantined.length > 0 ? ` (${res.quarantined.map((f) => f.appId).join(", ")})` : ""
      }.`,
    );
  } catch (err) {
    console.error("❌ Prepare verification failed:", (err as Error).message || err);
    process.exit(1);
  }
}
