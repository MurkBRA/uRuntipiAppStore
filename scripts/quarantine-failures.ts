import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { generateReadme } from "./sync-umbrel.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

export interface FailureItem {
  appId: string;
  status: string;
  duration?: number;
  details?: string;
  logFile?: string;
  stage?: "smoke" | "prepare";
}

function ensureGitHubLabel(rootDir: string, name: string, color: string, description: string): void {
  try {
    execFileSync("gh", ["label", "create", name, "--description", description, "--color", color, "--force"], {
      cwd: rootDir,
      stdio: "ignore",
    });
  } catch {
    // Label likely already exists or token lacks label creation permission; ignore
  }
}

export function formatQuarantineIssueContent(
  item: FailureItem,
  defaultStage: "smoke" | "prepare" = "smoke",
): { title: string; body: string } {
  const safeAppId = item.appId.replace(/"/g, "");
  const stage = item.stage ?? defaultStage;

  let logContent = "(no logs captured)";
  if (item.logFile && fs.existsSync(item.logFile)) {
    const raw = fs.readFileSync(item.logFile, "utf8");
    const lines = raw.split("\n");
    logContent = lines.slice(Math.max(0, lines.length - 80)).join("\n");
  }

  const trimmedDetails = item.details ? item.details.slice(0, 2500) : "Falha não detalhada";

  if (stage === "prepare") {
    const title = `🚨 [Auto-Quarantine] Falha no Prepare/Validação: ${safeAppId}`;
    const body = `### Falha Detectada Durante Transpilação / Validação Estática

O aplicativo **\`${safeAppId}\`** falhou na etapa de preparo (\`prepare\`) durante o sincronismo automático com o repositório upstream da Umbrel.

- **Status da Falha**: \`${item.status}\`
- **Motivo**:
\`\`\`
${trimmedDetails}
\`\`\`
- **Ação Automática**: O app foi isolado e revertido para o estado estável anterior (ou removido se for novo) ainda no job \`prepare\`, permitindo que os demais aplicativos saudáveis avancem no pipeline.

*Este alerta foi gerado automaticamente pelo pipeline de sincronismo.*`;
    return { title, body };
  }

  const title = `🚨 [Auto-Quarantine] Falha no Smoke Test: ${safeAppId}`;
  const body = `### Falha Detectada na Sincronização Automática

O aplicativo **\`${safeAppId}\`** falhou nos testes de inicialização (*Smoke Test*) durante o sincronismo diário com o repositório upstream da Umbrel.

- **Status da Falha**: \`${item.status}\`
- **Motivo**: ${item.details || "Falha de container ou inicialização"}
- **Ação Automática**: O app foi revertido para a versão anterior estável e isolado para não bloquear os demais aplicativos saudáveis da loja.

#### Últimos Logs do Container:
\`\`\`
${logContent}
\`\`\`

*Este alerta foi gerado automaticamente pelo pipeline de sincronismo.*`;

  return { title, body };
}

export function reportQuarantineIssues(
  failures: FailureItem[],
  options?: { rootDir?: string; stage?: "smoke" | "prepare" },
): number {
  const rootDir = options?.rootDir ?? ROOT_DIR;
  const defaultStage = options?.stage ?? "smoke";
  let labelsEnsured = false;
  let reportedCount = 0;

  for (const item of failures) {
    if (!item.appId || !/^[a-z0-9][a-z0-9-]*$/i.test(item.appId)) {
      continue;
    }

    try {
      if (!labelsEnsured) {
        ensureGitHubLabel(rootDir, "auto-quarantine", "D93F0B", "Auto-quarantined app from daily sync");
        ensureGitHubLabel(rootDir, "bug", "D73A4A", "Something isn't working");
        labelsEnsured = true;
      }

      const { title, body } = formatQuarantineIssueContent(item, defaultStage);
      const safeAppId = item.appId.replace(/"/g, "");

      const existingOut = execFileSync(
        "gh",
        ["issue", "list", "--search", `"${title}" in:title state:open`, "--json", "number"],
        { cwd: rootDir, encoding: "utf8" },
      );
      const existingList = JSON.parse(existingOut || "[]");

      if (existingList.length > 0) {
        const issueNum = existingList[0].number;
        console.log(`    ℹ Issue #${issueNum} already open for ${safeAppId}. Adding comment...`);
        execFileSync("gh", ["issue", "comment", String(issueNum), "--body", body], {
          cwd: rootDir,
          stdio: "inherit",
        });
      } else {
        console.log(`    ℹ Opening new GitHub Issue for ${safeAppId}...`);
        try {
          execFileSync("gh", ["issue", "create", "--title", title, "--body", body, "--label", "auto-quarantine,bug"], {
            cwd: rootDir,
            stdio: "inherit",
          });
        } catch {
          execFileSync("gh", ["issue", "create", "--title", title, "--body", body], {
            cwd: rootDir,
            stdio: "inherit",
          });
        }
      }
      reportedCount++;
    } catch (err) {
      console.warn(`    ⚠️ Failed to create/update GitHub Issue for ${item.appId}:`, (err as Error).message);
    }
  }

  return reportedCount;
}

export function quarantineFailures(
  failuresJsonPath: string,
  options?: { rootDir?: string; githubActions?: boolean; stage?: "smoke" | "prepare"; removeFailuresFile?: boolean },
): number {
  const rootDir = options?.rootDir ?? ROOT_DIR;
  const isGithubActions = options?.githubActions ?? process.env.GITHUB_ACTIONS === "true";
  const removeFailuresFile = options?.removeFailuresFile ?? true;
  const defaultStage = options?.stage ?? "smoke";

  if (!fs.existsSync(failuresJsonPath)) {
    console.log("No failures file found. Everything is healthy!");
    return 0;
  }

  const rawFailures = fs.readFileSync(failuresJsonPath, "utf8").trim();
  if (!rawFailures) {
    console.log("Empty failures file. Everything is healthy!");
    if (removeFailuresFile) {
      try {
        fs.rmSync(failuresJsonPath, { force: true });
      } catch {
        // ignore
      }
    }
    return 0;
  }

  let failures: FailureItem[] = [];
  try {
    failures = JSON.parse(rawFailures);
  } catch (err) {
    console.warn("Could not parse failures JSON:", (err as Error).message);
    return 0;
  }

  if (!Array.isArray(failures) || failures.length === 0) {
    console.log("Zero failed apps in failures file.");
    if (removeFailuresFile) {
      try {
        fs.rmSync(failuresJsonPath, { force: true });
      } catch {
        // ignore
      }
    }
    return 0;
  }

  console.log(`\n🛡️ Isolating and quarantining ${failures.length} failed app(s)...`);

  const syncStatePath = path.join(rootDir, "state", "sync-state.json");
  let syncState: any = null;
  if (fs.existsSync(syncStatePath)) {
    try {
      syncState = JSON.parse(fs.readFileSync(syncStatePath, "utf8"));
    } catch {
      // ignore
    }
  }

  let headState: any = null;
  try {
    const headStateRaw = execFileSync("git", ["show", "HEAD:state/sync-state.json"], {
      cwd: rootDir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    headState = JSON.parse(headStateRaw);
  } catch {
    headState = null;
  }

  let quarantinedCount = 0;
  const validFailures: FailureItem[] = [];

  for (const item of failures) {
    const { appId, status, details } = item;
    if (!appId || !/^[a-z0-9][a-z0-9-]*$/i.test(appId)) {
      console.warn(`  ⚠️ Skipping invalid appId in failures file: ${String(appId)}`);
      continue;
    }
    validFailures.push(item);
    const appDir = path.join(rootDir, "apps", appId);

    console.log(`  - Quarantining "${appId}" (Reason: ${status} - ${details || "No details"})`);

    let existedInHead = false;
    try {
      execFileSync("git", ["cat-file", "-e", `HEAD:apps/${appId}/config.json`], { cwd: rootDir, stdio: "ignore" });
      existedInHead = true;
    } catch {
      existedInHead = false;
    }

    if (existedInHead) {
      try {
        execFileSync("git", ["checkout", "HEAD", "--", `apps/${appId}`], { cwd: rootDir, stdio: "inherit" });
        execFileSync("git", ["clean", "-fd", "--", `apps/${appId}`], { cwd: rootDir, stdio: "ignore" });
        quarantinedCount++;
        console.log(`    ✓ Reverted apps/${appId} to previous healthy version in git HEAD.`);
      } catch (err) {
        console.warn(`    ⚠️ Failed to git checkout apps/${appId}:`, (err as Error).message);
      }
    } else {
      try {
        fs.rmSync(appDir, { recursive: true, force: true });
        quarantinedCount++;
        console.log(`    ✓ Removed new unverified app folder apps/${appId}.`);
      } catch (err) {
        console.warn(`    ⚠️ Failed to delete apps/${appId}:`, (err as Error).message);
      }
    }

    if (syncState?.apps?.[appId]) {
      if (headState?.apps?.[appId]) {
        syncState.apps[appId] = headState.apps[appId];
      } else {
        delete syncState.apps[appId];
      }
    }
  }

  if (syncState) {
    fs.writeFileSync(syncStatePath, `${JSON.stringify(syncState, null, 2)}\n`, "utf8");
  }

  if (quarantinedCount > 0 && fs.existsSync(path.join(rootDir, "apps"))) {
    generateReadme({ rootDir });
    console.log("    ✓ Regenerated README.md to reflect quarantined apps.");
  }

  if (isGithubActions && validFailures.length > 0) {
    reportQuarantineIssues(validFailures, { rootDir, stage: defaultStage });
  }

  if (removeFailuresFile) {
    try {
      fs.rmSync(failuresJsonPath, { force: true });
    } catch {
      // ignore
    }
  }

  console.log(`🛡️ Quarantine completed for ${quarantinedCount} app(s).\n`);
  return quarantinedCount;
}

const isEntrypoint = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  const args = process.argv.slice(2);
  let reportOnly = false;
  let stage: "smoke" | "prepare" = "smoke";
  let filePath = "";

  for (const arg of args) {
    if (arg === "--report-only") {
      reportOnly = true;
    } else if (arg.startsWith("--stage=")) {
      const val = arg.slice("--stage=".length).trim();
      if (val === "prepare" || val === "smoke") stage = val;
    } else if (!arg.startsWith("-")) {
      filePath = arg;
    }
  }

  const targetPath = filePath || path.join(ROOT_DIR, "smoke-results", "failures.json");

  if (reportOnly) {
    if (fs.existsSync(targetPath)) {
      const raw = fs.readFileSync(targetPath, "utf8").trim();
      if (raw) {
        const items = JSON.parse(raw) as FailureItem[];
        if (Array.isArray(items) && items.length > 0) {
          reportQuarantineIssues(items, { rootDir: ROOT_DIR, stage });
        }
      }
    }
  } else {
    quarantineFailures(targetPath, { stage });
  }
}
