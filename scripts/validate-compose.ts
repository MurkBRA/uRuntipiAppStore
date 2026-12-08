import { execFile, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { buildAppEnv, classifyChangedApps } from "./smoke-test.ts";

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

export interface ComposeValidationFailure {
  appId: string;
  status: "compose-invalid";
  details: string;
}

export interface ComposeValidationResult {
  checkedCount: number;
  skippedNoDocker: boolean;
  failures: ComposeValidationFailure[];
}

export interface ComposeValidationCliArgs {
  mode: "all" | "changed" | "apps";
  baseRef?: string;
  appIds: string[];
  reportJsonPath?: string;
  requireDocker: boolean;
}

export function parseComposeValidationArgs(argv: string[]): ComposeValidationCliArgs {
  let mode: "all" | "changed" | "apps" = "all";
  let baseRef: string | undefined;
  const appIds: string[] = [];
  let reportJsonPath: string | undefined;
  let requireDocker = false;

  for (const arg of argv) {
    if (arg === "--changed") {
      mode = "changed";
    } else if (arg === "--all") {
      mode = "all";
    } else if (arg.startsWith("--base=")) {
      baseRef = arg.slice("--base=".length).trim() || undefined;
    } else if (arg.startsWith("--app=")) {
      mode = "apps";
      for (const id of arg.slice("--app=".length).split(",")) {
        const clean = id.trim();
        if (clean) appIds.push(clean);
      }
    } else if (arg.startsWith("--report-json=")) {
      reportJsonPath = arg.slice("--report-json=".length).trim() || undefined;
    } else if (arg === "--require-docker") {
      requireDocker = true;
    }
  }

  return { mode, baseRef, appIds, reportJsonPath, requireDocker };
}

export const DEFAULT_COMPOSE_TIMEOUT_MS = 30_000;

export type ComposeExecRunner = (
  args: string[],
  options: { cwd: string; env: Record<string, string>; maxBuffer: number; timeout: number },
) => Promise<unknown>;

function isDockerComposeAvailable(): boolean {
  try {
    execFileSync("docker", ["compose", "version"], { stdio: "ignore", timeout: 15_000 });
    return true;
  } catch {
    return false;
  }
}

export async function isDockerComposeAvailableAsync(timeoutMs = 15_000): Promise<boolean> {
  try {
    await execFileAsync("docker", ["compose", "version"], { timeout: timeoutMs });
    return true;
  } catch {
    return false;
  }
}

function listAllApps(rootDir: string): string[] {
  const appsDir = path.join(rootDir, "apps");
  if (!fs.existsSync(appsDir)) return [];
  return fs
    .readdirSync(appsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("__") && !d.name.startsWith("."))
    .map((d) => d.name)
    .filter((id) => fs.existsSync(path.join(appsDir, id, "docker-compose.yml")))
    .sort((a, b) => a.localeCompare(b));
}

export async function validateSingleAppCompose(
  appId: string,
  options?: { rootDir?: string; dataBaseDir?: string; timeoutMs?: number; execCompose?: ComposeExecRunner },
): Promise<ComposeValidationFailure | null> {
  const rootDir = options?.rootDir ?? ROOT_DIR;
  const appDir = path.join(rootDir, "apps", appId);
  const composeFile = path.join(appDir, "docker-compose.yml");

  if (!fs.existsSync(composeFile)) {
    return {
      appId,
      status: "compose-invalid",
      details: `Missing apps/${appId}/docker-compose.yml`,
    };
  }

  const ownedTempDir = !options?.dataBaseDir;
  const dataBaseDir = options?.dataBaseDir ?? fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-compose-check-"));
  const timeout = options?.timeoutMs ?? DEFAULT_COMPOSE_TIMEOUT_MS;
  const runCompose: ComposeExecRunner =
    options?.execCompose ?? ((args, execOpts) => execFileAsync("docker", args, execOpts));

  try {
    const appEnv = buildAppEnv(appId, { rootDir, dataBaseDir });
    const fullEnv: Record<string, string> = {
      ...appEnv,
      ROOT_FOLDER_HOST: appEnv.APP_DATA_DIR,
      DNS_IP: "10.21.21.10",
      TIPI_VERSION: "v4.0.0",
      APP_CONTAINER_USER: "1000:1000",
    };

    await runCompose(["compose", "-f", composeFile, "config", "-q"], {
      cwd: appDir,
      env: fullEnv,
      maxBuffer: 1024 * 1024,
      timeout,
    });
    return null;
  } catch (err: any) {
    const stderr = String(err?.stderr || "").trim();
    const stdout = String(err?.stdout || "").trim();
    const msg = stderr || stdout || err?.message || String(err);
    return {
      appId,
      status: "compose-invalid",
      details: msg,
    };
  } finally {
    if (ownedTempDir) {
      fs.rmSync(dataBaseDir, { recursive: true, force: true });
    }
  }
}

export async function runComposeValidation(options?: {
  rootDir?: string;
  mode?: "all" | "changed" | "apps";
  baseRef?: string;
  appIds?: string[];
  reportJsonPath?: string;
  requireDocker?: boolean;
  concurrency?: number;
}): Promise<ComposeValidationResult> {
  const rootDir = options?.rootDir ?? ROOT_DIR;
  const mode = options?.mode ?? "all";
  const requireDocker = options?.requireDocker ?? false;
  const concurrency = Math.max(1, options?.concurrency ?? 8);

  let targetApps: string[];
  if (mode === "apps") {
    targetApps = Array.from(new Set(options?.appIds || [])).filter((id) =>
      fs.existsSync(path.join(rootDir, "apps", id, "docker-compose.yml")),
    );
  } else if (mode === "changed") {
    const classification = classifyChangedApps({
      baseRef: options?.baseRef,
      rootDir,
    });
    targetApps = classification.allChangedApps;
  } else {
    targetApps = listAllApps(rootDir);
  }

  if (targetApps.length === 0) {
    const emptyResult: ComposeValidationResult = {
      checkedCount: 0,
      skippedNoDocker: false,
      failures: [],
    };
    if (options?.reportJsonPath) {
      fs.mkdirSync(path.dirname(options.reportJsonPath), { recursive: true });
      fs.writeFileSync(options.reportJsonPath, `${JSON.stringify(emptyResult, null, 2)}\n`, "utf8");
    }
    return emptyResult;
  }

  if (!isDockerComposeAvailable()) {
    if (requireDocker) {
      throw new Error("docker compose CLI is required (--require-docker) but is not available.");
    }
    console.warn("Warning: `docker compose` CLI not available; skipping docker compose config validation.");
    const skipped: ComposeValidationResult = {
      checkedCount: 0,
      skippedNoDocker: true,
      failures: [],
    };
    if (options?.reportJsonPath) {
      fs.mkdirSync(path.dirname(options.reportJsonPath), { recursive: true });
      fs.writeFileSync(options.reportJsonPath, `${JSON.stringify(skipped, null, 2)}\n`, "utf8");
    }
    return skipped;
  }

  const dataBaseDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-compose-batch-"));
  const failures: ComposeValidationFailure[] = [];

  try {
    let cursor = 0;
    const worker = async () => {
      while (cursor < targetApps.length) {
        const idx = cursor++;
        const appId = targetApps[idx];
        const failure = await validateSingleAppCompose(appId, { rootDir, dataBaseDir });
        if (failure) {
          failures.push(failure);
        }
      }
    };

    const workers = Array.from({ length: Math.min(concurrency, targetApps.length) }, () => worker());
    await Promise.all(workers);
  } finally {
    fs.rmSync(dataBaseDir, { recursive: true, force: true });
  }

  failures.sort((a, b) => a.appId.localeCompare(b.appId));

  const result: ComposeValidationResult = {
    checkedCount: targetApps.length,
    skippedNoDocker: false,
    failures,
  };

  if (options?.reportJsonPath) {
    fs.mkdirSync(path.dirname(options.reportJsonPath), { recursive: true });
    fs.writeFileSync(options.reportJsonPath, `${JSON.stringify(result, null, 2)}\n`, "utf8");
  }

  return result;
}

const isEntrypoint = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  const cli = parseComposeValidationArgs(process.argv.slice(2));
  runComposeValidation(cli)
    .then((res) => {
      if (res.skippedNoDocker) {
        return;
      }
      if (res.checkedCount === 0) {
        console.log("No apps to validate with docker compose config.");
        return;
      }
      if (res.failures.length > 0) {
        console.error(`Docker Compose config validation failed for ${res.failures.length} app(s):`);
        for (const f of res.failures) {
          console.error(`\n[${f.appId}]\n${f.details}`);
        }
        process.exit(1);
      }
      console.log(`Docker Compose config validation passed for ${res.checkedCount} app(s).`);
    })
    .catch((err) => {
      console.error("Compose validation runner failed:", err);
      process.exit(1);
    });
}
