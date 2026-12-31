import fs from "node:fs";
import path from "node:path";
import type { FormFieldInput } from "./contracts.ts";

export interface ParsedExportsResult {
  formFields: FormFieldInput[];
  staticExports: Record<string, string>;
}

export interface ShellStatement {
  text: string;
  conditionalDepth: number;
}

export interface CopyDataFilesOptions {
  resolvedStaticExports?: Record<string, string>;
  keepTor?: boolean;
  referencedTemplates?: Set<string>;
  knownExternalAppIds?: Set<string>;
  containerNameMap?: Record<string, string>;
  allocatedPort?: number;
}

const IGNORED_PACKAGE_ROOT_FILES = new Set([
  "umbrel-app.yml",
  "docker-compose.yml",
  "exports.sh",
  ".gitkeep",
  ".gitattributes",
  ".gitignore",
]);

const TOR_ROOT_FILES = new Set(["torrc", "torrc.template"]);

function humanizeVarName(envVar: string, appName: string): string {
  const appPrefix = appName.toUpperCase().replace(/[^A-Z0-9]/g, "_");
  const cleaned = envVar
    .replace(new RegExp(`^APP_${appPrefix}_`), "")
    .replace(/^APP_/, "")
    .replace(/_/g, " ")
    .toLowerCase()
    .trim();
  if (!cleaned) return `${appName} secret`;
  return `${appName} ${cleaned}`;
}

type LexFrame =
  | { kind: "single" }
  | { kind: "double" }
  | { kind: "brace" }
  | { kind: "paren"; caseStates: Array<"header" | "pattern" | "body">; pendingWord: string; atCommandPos: boolean };

/**
 * Strips quoted strings, backslash escapes, and subshells/brace expansions so
 * top-level compound keywords (if/fi/case/esac/for/while/until/done/{/}) can be
 * detected reliably without matching literals inside variable values.
 */
function stripQuotesAndSubstitutions(seg: string): string {
  let out = "";
  const stack: Array<"single" | "double" | "paren" | "brace"> = [];

  for (let i = 0; i < seg.length; i++) {
    const ch = seg[i];
    const next = i + 1 < seg.length ? seg[i + 1] : "";
    const top = stack[stack.length - 1];

    if (top === "single") {
      if (ch === "'") {
        stack.pop();
        out += " ";
      }
      continue;
    }

    if (top === "double") {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === "$" && next === "(") {
        stack.push("paren");
        i++;
        continue;
      }
      if (ch === "$" && next === "{") {
        stack.push("brace");
        i++;
        continue;
      }
      if (ch === '"') {
        stack.pop();
        out += " ";
      }
      continue;
    }

    if (top === "paren" || top === "brace") {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === "'") {
        stack.push("single");
        continue;
      }
      if (ch === '"') {
        stack.push("double");
        continue;
      }
      if (ch === "$" && next === "(") {
        stack.push("paren");
        i++;
        continue;
      }
      if (ch === "(" && top === "paren") {
        stack.push("paren");
        continue;
      }
      if (ch === "$" && next === "{") {
        stack.push("brace");
        i++;
        continue;
      }
      if (ch === ")" && top === "paren") {
        stack.pop();
        if (stack.length === 0) out += " ";
        continue;
      }
      if (ch === "}" && top === "brace") {
        stack.pop();
        if (stack.length === 0) out += " ";
        continue;
      }
      continue;
    }

    // Top level
    if (ch === "\\") {
      out += " ";
      i++;
      continue;
    }
    if (ch === "'") {
      stack.push("single");
      continue;
    }
    if (ch === '"') {
      stack.push("double");
      continue;
    }
    if (ch === "$" && next === "(") {
      stack.push("paren");
      i++;
      continue;
    }
    if (ch === "$" && next === "{") {
      stack.push("brace");
      i++;
      continue;
    }
    if (ch === "(") {
      stack.push("paren");
      continue;
    }

    out += ch;
  }

  return out;
}

/**
 * Splits a POSIX/Bash exports script into statements while keeping multi-line subshells `$(...)`,
 * nested quotes inside `"$(...)"`, `case ... in ...) ... ;; esac`, and backslash continuations intact,
 * while tracking outer conditional/loop/group block depth.
 */
export function splitShellStatements(content: string): ShellStatement[] {
  const statements: ShellStatement[] = [];
  const blockStack: string[] = [];
  const stack: LexFrame[] = [];
  const rootCaseStates: Array<"header" | "pattern" | "body"> = [];

  let rootPendingWord = "";
  let rootAtCommandPos = true;
  let extglobDepth = 0;

  let current = "";
  let inComment = false;
  let currentConditionalDepth = 0;

  function activeCaseStateHost(): {
    caseStates: Array<"header" | "pattern" | "body">;
    pendingWord: string;
    atCommandPos: boolean;
  } | null {
    for (let k = stack.length - 1; k >= 0; k--) {
      const f = stack[k];
      if (f.kind === "paren") return f;
      if (f.kind === "brace") return null;
    }
    return null;
  }

  function flushLexWord(isCommandBoundary = false): void {
    const parenHost = activeCaseStateHost();
    const word = parenHost ? parenHost.pendingWord : stack.length === 0 ? rootPendingWord : "";
    const atCmd = parenHost ? parenHost.atCommandPos : stack.length === 0 ? rootAtCommandPos : false;
    const cs = parenHost ? parenHost.caseStates : rootCaseStates;

    if (word) {
      const topCase = cs[cs.length - 1];
      if (atCmd && word === "case") {
        cs.push("header");
      } else if (word === "in" && topCase === "header") {
        cs[cs.length - 1] = "pattern";
      } else if (atCmd && word === "esac" && cs.length > 0) {
        cs.pop();
      }
    }

    let nextCmdPos = isCommandBoundary;
    if (word && !isCommandBoundary) {
      nextCmdPos = ["then", "do", "else", "elif", "!"].includes(word);
    }

    if (parenHost) {
      parenHost.pendingWord = "";
      parenHost.atCommandPos = nextCmdPos;
    } else if (stack.length === 0) {
      rootPendingWord = "";
      rootAtCommandPos = nextCmdPos;
    }
  }

  function updateBlockStackForSegment(rawSeg: string): number {
    const stripped = stripQuotesAndSubstitutions(rawSeg).trim();
    if (!stripped) return blockStack.length;

    const tokens = stripped.match(/&&|\|\||[;|&{}()]|[^\s;|&{}()]+/g) || [];
    let depthForStmt = blockStack.length;
    let atCmdPos = true;

    for (const token of tokens) {
      if (token === ";" || token === "&" || token === "|" || token === "&&" || token === "||") {
        atCmdPos = true;
        continue;
      }

      if (token === "}") {
        depthForStmt = Math.max(depthForStmt, blockStack.length, 1);
        if (blockStack.length > 0) blockStack.pop();
        atCmdPos = false;
        continue;
      }

      if (token === "{" && atCmdPos) {
        blockStack.push("{");
        depthForStmt = Math.max(depthForStmt, blockStack.length);
        atCmdPos = true;
        continue;
      }

      if (atCmdPos) {
        if (token === "if" || token === "for" || token === "while" || token === "until" || token === "case") {
          blockStack.push(token);
          depthForStmt = Math.max(depthForStmt, blockStack.length);
          atCmdPos = false;
        } else if (token === "then" || token === "do" || token === "else" || token === "elif" || token === "!") {
          atCmdPos = true;
        } else if (token === "fi" || token === "done" || token === "esac") {
          depthForStmt = Math.max(depthForStmt, blockStack.length, 1);
          if (blockStack.length > 0) blockStack.pop();
          atCmdPos = false;
        } else {
          atCmdPos = false;
        }
      }
    }

    return depthForStmt;
  }

  function flushStatement(): void {
    flushLexWord(true);
    const trimmed = current.trim();
    current = "";
    if (!trimmed) return;
    const depth = updateBlockStackForSegment(trimmed);
    const effectiveDepth = Math.max(currentConditionalDepth, depth);
    statements.push({ text: trimmed, conditionalDepth: effectiveDepth });
    currentConditionalDepth = blockStack.length;
  }

  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    const next = i + 1 < content.length ? content[i + 1] : "";
    const top = stack[stack.length - 1];

    if (inComment) {
      if (ch === "\n") {
        inComment = false;
        if (stack.length === 0) {
          flushStatement();
        } else {
          current += ch;
          flushLexWord(true);
        }
      }
      continue;
    }

    if (top?.kind === "single") {
      current += ch;
      if (ch === "'") {
        stack.pop();
      }
      continue;
    }

    if (top?.kind === "double") {
      if (ch === "\\") {
        if (next === "\n") {
          i++;
          continue;
        }
        if (next === "\r" && content[i + 2] === "\n") {
          i += 2;
          continue;
        }
        current += ch;
        if (i + 1 < content.length) {
          current += content[++i];
        }
        continue;
      }
      if (ch === "$" && next === "(") {
        stack.push({ kind: "paren", caseStates: [], pendingWord: "", atCommandPos: true });
        current += "$(";
        i++;
        continue;
      }
      if (ch === "$" && next === "{") {
        stack.push({ kind: "brace" });
        current += "${";
        i++;
        continue;
      }
      if (ch === '"') {
        stack.pop();
      }
      current += ch;
      continue;
    }

    // Outside quotes (top-level, inside $(...), inside (...), or inside ${...})
    if (ch === "\\") {
      if (next === "\n") {
        i++;
        continue;
      }
      if (next === "\r" && content[i + 2] === "\n") {
        i += 2;
        continue;
      }
      current += ch;
      if (i + 1 < content.length) {
        current += content[++i];
      }
      continue;
    }

    if (ch === "#" && top?.kind !== "brace") {
      const prev = i > 0 ? content[i - 1] : "\n";
      if (/\s|;|\(|&|\|/.test(prev)) {
        flushLexWord(false);
        inComment = true;
        continue;
      }
    }

    if (ch === "'") {
      flushLexWord(false);
      stack.push({ kind: "single" });
      current += ch;
      continue;
    }

    if (ch === '"') {
      flushLexWord(false);
      stack.push({ kind: "double" });
      current += ch;
      continue;
    }

    if (ch === "$" && next === "(") {
      flushLexWord(false);
      stack.push({ kind: "paren", caseStates: [], pendingWord: "", atCommandPos: true });
      current += "$(";
      i++;
      continue;
    }

    if (ch === "$" && next === "{") {
      flushLexWord(false);
      stack.push({ kind: "brace" });
      current += "${";
      i++;
      continue;
    }

    if (ch === "(" && top?.kind !== "brace") {
      const parenHost = activeCaseStateHost();
      const cs = parenHost ? parenHost.caseStates : rootCaseStates;
      const inPattern = cs[cs.length - 1] === "pattern";
      const prev = i > 0 ? content[i - 1] : "";
      if (inPattern && (extglobDepth > 0 || /[@*+?!]/.test(prev))) {
        extglobDepth++;
      } else if (inPattern && /\s/.test(prev || " ")) {
        // Optional leading '(' in POSIX case pattern `(foo|bar)` — matching ')' ends pattern
        extglobDepth = 0;
      } else {
        flushLexWord(false);
        stack.push({ kind: "paren", caseStates: [], pendingWord: "", atCommandPos: true });
      }
      current += ch;
      continue;
    }

    if (ch === ")" && top?.kind !== "brace") {
      const parenHost = activeCaseStateHost();
      const cs = parenHost ? parenHost.caseStates : rootCaseStates;
      if (cs[cs.length - 1] === "pattern" && (parenHost ? top?.kind === "paren" && parenHost === top : true)) {
        if (extglobDepth > 0) {
          extglobDepth--;
        } else {
          cs[cs.length - 1] = "body";
          if (parenHost) {
            parenHost.pendingWord = "";
            parenHost.atCommandPos = true;
          } else {
            rootPendingWord = "";
            rootAtCommandPos = true;
          }
        }
        current += ch;
        continue;
      }
      if (top?.kind === "paren") {
        stack.pop();
        current += ch;
        continue;
      }
    }

    if (ch === "}" && top?.kind === "brace") {
      stack.pop();
      current += ch;
      continue;
    }

    // Track case pattern/body transitions and statement boundaries
    if (top?.kind !== "brace") {
      const parenHost = activeCaseStateHost();
      const cs = parenHost ? parenHost.caseStates : rootCaseStates;

      if (ch === ";" && next === ";" && cs[cs.length - 1] === "body") {
        flushLexWord(true);
        cs[cs.length - 1] = "pattern";
        current += ";;";
        i++;
        continue;
      }

      if (/[A-Za-z0-9_{}!]/.test(ch)) {
        if (parenHost) {
          parenHost.pendingWord += ch;
        } else if (stack.length === 0) {
          rootPendingWord += ch;
        }
      } else if (ch === ";" || ch === "&" || ch === "|" || ch === "\n" || ch === "\r") {
        flushLexWord(true);
      } else if (/\s/.test(ch)) {
        flushLexWord(false);
      } else {
        if (parenHost) {
          parenHost.pendingWord = "";
          parenHost.atCommandPos = false;
        } else if (stack.length === 0) {
          rootPendingWord = "";
          rootAtCommandPos = false;
        }
      }
    }

    if (stack.length === 0 && (ch === "\n" || ch === "\r" || ch === ";")) {
      if (ch === "\r" && next === "\n") i++;
      flushStatement();
      continue;
    }

    current += ch;
  }

  flushStatement();
  return statements;
}

export function parseUmbrelExports(exportsContent: string, appName: string): ParsedExportsResult {
  const formFields: FormFieldInput[] = [];
  const staticExports: Record<string, string> = {};
  const localAssignments: Record<string, string> = {};
  const seenVars = new Set<string>();

  if (!exportsContent.trim()) {
    return { formFields, staticExports };
  }

  const statements = splitShellStatements(exportsContent);

  // First pass: collect top-level unconditional shell variable assignments (skip conditional blocks)
  for (const stmt of statements) {
    if (stmt.conditionalDepth > 0) continue;
    const line = stmt.text.trim();
    if (!line || line.startsWith("#")) continue;

    const assignMatch = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)=(.*)$/s);
    if (!assignMatch) continue;

    const [, k, rawV] = assignMatch;
    let v = rawV.trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    // Do not overwrite base value with self-referencing mutations like BLOCK_EXPLORER_URL="${BLOCK_EXPLORER_URL}/..."
    if (localAssignments[k] && (v.includes(`\${${k}}`) || v.includes(`$${k}`))) {
      continue;
    }
    localAssignments[k] = v;
  }

  for (const stmt of statements) {
    if (stmt.conditionalDepth > 0) continue;
    const line = stmt.text.trim();
    if (!line || line.startsWith("#")) continue;

    const match = line.match(/^export\s+([A-Za-z_][A-Za-z0-9_]*)=(.*)$/s);
    if (!match) continue;

    const [, varName, rawValue] = match;
    if (seenVars.has(varName)) continue;

    const value = rawValue.trim();

    // Check if value uses derive_entropy, openssl rand, urandom, or APP_SEED/APP_PASSWORD
    if (
      value.includes("derive_entropy") ||
      value.includes("openssl rand") ||
      value.includes("/dev/urandom") ||
      value.includes("APP_SEED") ||
      value.includes("APP_PASSWORD")
    ) {
      let length = 32;
      const headMatch = value.match(/head\s+-c\s*(\d+)/);
      if (headMatch) {
        const parsedLen = Number.parseInt(headMatch[1], 10);
        if (parsedLen >= 8 && parsedLen <= 128) {
          length = parsedLen;
        }
      }
      seenVars.add(varName);
      const encoding = value.includes("base64")
        ? ("base64" as const)
        : value.includes("hex") || value.includes("derive_entropy")
          ? ("hex" as const)
          : undefined;
      formFields.push({
        type: "random",
        label: humanizeVarName(varName, appName),
        min: length,
        ...(encoding ? { encoding } : {}),
        env_variable: varName,
      });
      continue;
    }

    // Check if it is a simple static assignment (strip quotes)
    let unquoted = value;
    if ((unquoted.startsWith('"') && unquoted.endsWith('"')) || (unquoted.startsWith("'") && unquoted.endsWith("'"))) {
      unquoted = unquoted.slice(1, -1);
    }

    // Detect if unquoted references a local variable backed by an entropy/random generator (e.g. "${secret:0:32}")
    let referencedRandomExpr = "";
    let sliceLength: number | undefined;
    for (const m of unquoted.matchAll(/\$\{([A-Za-z0-9_]+)(?::\d+:(\d+))?\}|\$([A-Za-z0-9_]+)/g)) {
      const ref = m[1] || m[3];
      const localVal = ref ? localAssignments[ref] : undefined;
      if (
        localVal &&
        (localVal.includes("derive_entropy") ||
          localVal.includes("openssl rand") ||
          localVal.includes("/dev/urandom") ||
          localVal.includes("APP_SEED") ||
          localVal.includes("APP_PASSWORD"))
      ) {
        referencedRandomExpr = localVal;
        if (m[2]) {
          const parsedSlice = Number.parseInt(m[2], 10);
          if (parsedSlice >= 8 && parsedSlice <= 128) {
            sliceLength = parsedSlice;
          }
        }
        break;
      }
    }

    if (referencedRandomExpr) {
      let length = sliceLength ?? 32;
      const headMatch = referencedRandomExpr.match(/head\s+-c\s*(\d+)/);
      if (!sliceLength && headMatch) {
        const parsedLen = Number.parseInt(headMatch[1], 10);
        if (parsedLen >= 8 && parsedLen <= 128) {
          length = parsedLen;
        }
      }
      seenVars.add(varName);
      const refEncoding = referencedRandomExpr.includes("base64")
        ? ("base64" as const)
        : referencedRandomExpr.includes("hex") || referencedRandomExpr.includes("derive_entropy")
          ? ("hex" as const)
          : undefined;
      formFields.push({
        type: "random",
        label: humanizeVarName(varName, appName),
        min: length,
        ...(refEncoding ? { encoding: refEncoding } : {}),
        env_variable: varName,
      });
      continue;
    }

    // Resolve any references to earlier localAssignments
    unquoted = unquoted.replace(/\$\{([A-Za-z0-9_]+)\}|\$([A-Za-z0-9_]+)/g, (full, brk, plain) => {
      const ref = brk || plain;
      if (localAssignments[ref] !== undefined && !localAssignments[ref].includes("$(")) {
        return localAssignments[ref];
      }
      return full;
    });

    // Special Umbrel network and URL patterns
    if (varName.endsWith("_LOCAL_URLS") || varName === "APP_WGER_LOCAL_URLS") {
      seenVars.add(varName);
      staticExports[varName] = "http://${INTERNAL_IP}:${APP_PORT}";
      continue;
    }
    if (varName.endsWith("_LOCAL_IPS")) {
      seenVars.add(varName);
      staticExports[varName] = "${INTERNAL_IP}";
      continue;
    }

    // Handle complex subshells that aren't simple variable interpolations
    if (unquoted.includes("$(") || unquoted.includes("`")) {
      // If the command is detecting an IP address or network host, do NOT generate a random hex string!
      if (
        /hostname\s+-I|ip\s+(?:route|addr)|ifconfig/i.test(unquoted) ||
        varName.includes("MACHINE_IP") ||
        varName.includes("LOCAL_IP")
      ) {
        seenVars.add(varName);
        staticExports[varName] = "host.docker.internal";
        continue;
      }

      // Directory or file path variables (e.g. ELEMENTS_DATA_DIR)
      if (/(?:DIR|PATH|FOLDER)$/i.test(varName)) {
        seenVars.add(varName);
        const defaultPath = varName === "ELEMENTS_DATA_DIR" ? "/data/elements" : "/data";
        formFields.push({
          type: "text",
          label: humanizeVarName(varName, appName),
          required: false,
          default: defaultPath,
          env_variable: varName,
        });
        continue;
      }

      // URLs, origins, hostnames, domains, services, IPs, commands, args (e.g. APP_TAILSCALE_URL, APP_LNDG_CSRF_TRUSTED_ORIGINS, APP_LIGHTNING_COMMAND)
      if (
        /(?:URL|URI|URLS|URIS|ORIGINS|SERVICE|SERVICES|HOST|HOSTS|HOSTNAME|HOSTNAMES|DOMAIN|DOMAINS|IPS|COMMAND|CMD|ARGS|FLAGS|OPTIONS)$/i.test(
          varName,
        )
      ) {
        seenVars.add(varName);
        formFields.push({
          type: "text",
          label: humanizeVarName(varName, appName),
          required: false,
          default: "",
          env_variable: varName,
        });
        continue;
      }

      // Port numbers
      if (/(?:PORT|PORTS)$/i.test(varName)) {
        seenVars.add(varName);
        formFields.push({
          type: "text",
          label: humanizeVarName(varName, appName),
          required: false,
          default: "8080",
          env_variable: varName,
        });
        continue;
      }

      // Users or emails
      if (/(?:USER|USERNAME|EMAIL|EMAILS)$/i.test(varName)) {
        seenVars.add(varName);
        const isEmail = /(?:EMAIL|EMAILS)$/i.test(varName);
        formFields.push({
          type: isEmail ? "email" : "text",
          label: humanizeVarName(varName, appName),
          required: false,
          default: isEmail ? "tipi@tipi.local" : "tipi",
          env_variable: varName,
        });
        continue;
      }

      seenVars.add(varName);
      formFields.push({
        type: "random",
        label: humanizeVarName(varName, appName),
        min: 32,
        env_variable: varName,
      });
      continue;
    }

    // Normalize Umbrel export-time paths (including default/required modifiers like ${EXPORTS_APP_DATA_DIR:-...} or ${EXPORTS_APP_DIR:?})
    let normalizedVal = unquoted
      .replace(/\$\{EXPORTS_APP_DATA_DIR(?::[?-][^}]*)?\}|\$EXPORTS_APP_DATA_DIR\b/g, "${APP_DATA_DIR}/data")
      .replace(/\$\{EXPORTS_APP_DIR(?::[?-][^}]*)?\}|\$EXPORTS_APP_DIR\b/g, "${APP_DATA_DIR}/data")
      .replace(/\$\{EXPORTS_DATA_ROOT(?::[?-][^}]*)?\}|\$EXPORTS_DATA_ROOT\b/g, "${APP_DATA_DIR}/data")
      .replace(/\$\{EXPORTS_TOR_DATA_DIR(?::[?-][^}]*)?\}|\$EXPORTS_TOR_DATA_DIR\b/g, "${APP_DATA_DIR}/data/tor");

    // Replace default "umbrel" RPC/service usernames in upstream exports with "runtipi"
    if (/(?:USER|USERNAME)$/i.test(varName) && normalizedVal.trim().toLowerCase() === "umbrel") {
      normalizedVal = "runtipi";
    }

    seenVars.add(varName);
    staticExports[varName] = normalizedVal;
  }

  return { formFields, staticExports };
}

/**
 * Copies seed data files and renders top-level/nested .template files into apps/<appId>/data/
 * so that Runtipi automatically provisions them into ${APP_DATA_DIR}/data/ on app install.
 */
export function copyAndPrepareAppDataFiles(
  umbrelAppDir: string,
  destAppDir: string,
  appId: string,
  serviceRenameMap: Record<string, string>,
  options?: CopyDataFilesOptions,
): void {
  const destDataRoot = path.join(destAppDir, "data");
  const staticMap = options?.resolvedStaticExports || {};
  const keepTor = Boolean(options?.keepTor);
  const referencedTemplates = options?.referencedTemplates;
  const containerNameMap = options?.containerNameMap || {};

  const knownExternalApps = options?.knownExternalAppIds ?? new Set(["transmission", "qbittorrent", "sabnzbd"]);

  function transformFileContent(
    content: string,
    opts: { isHtml?: boolean; isTemplate?: boolean; targetRelInData: string },
  ): string {
    let out = content;
    // Rewrite Umbrel container DNS names <appId>_<service>_1 -> renamed service
    for (const [origService, newService] of Object.entries(serviceRenameMap)) {
      const umbrelDns = `${appId}_${origService}_1`;
      out = out.replaceAll(umbrelDns, newService);
    }

    // Rewrite explicit upstream container_name references (e.g. plane-minio-1 -> plane-minio)
    for (const [containerName, targetService] of Object.entries(containerNameMap)) {
      const escaped = containerName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out = out.replace(new RegExp(`(?<![A-Za-z0-9_-])${escaped}(?![A-Za-z0-9_-])`, "g"), targetService);
    }

    // Rewrite cross-app Umbrel main service DNS references (<otherAppId>_web_1 / _server_1 -> <otherAppId>)
    out = out.replace(/\b([a-z0-9][a-z0-9-]*)_(?:server|web|app|main)_1\b/g, (full, targetAppId) => {
      if (targetAppId !== appId && knownExternalApps.has(targetAppId)) {
        return targetAppId;
      }
      return full;
    });

    // Interpolate resolved static export variables and APP_PROXY_PORT inside .template files while leaving nginx/PHP variables intact
    if (opts.isTemplate) {
      out = out.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-([^}]*))?\}|\$([A-Za-z_][A-Za-z0-9_]*)/g, (full, b, _, p) => {
        const varName = b || p;
        if (varName && Object.prototype.hasOwnProperty.call(staticMap, varName)) {
          return staticMap[varName];
        }
        if (varName === "APP_PROXY_PORT" && options?.allocatedPort !== undefined) {
          return String(options.allocatedPort);
        }
        return full;
      });
    }

    out = out
      .replace(/(?<!\$)\$\{?APP_HIDDEN_SERVICE\}?/g, "localhost")
      .replace(/(?<!\$)\$\{?DEVICE_DOMAIN_NAME\}?/g, "localhost")
      .replace(/(?<!\$)\$\{?DEVICE_HOSTNAME\}?/g, "localhost");
    if (options?.allocatedPort !== undefined) {
      out = out.replace(/(?<!\$)\$\{?APP_PROXY_PORT\}?\b/g, String(options.allocatedPort));
    }

    if (opts.isHtml) {
      out = out.replace(/(?<!@)\bumbrel\.local\b/gi, "<IP-DO-SERVIDOR>");
    }

    // Replace user-facing Umbrel platform branding in data/ config, template, UI, and script files
    // while preserving external URLs (https?://...) and lowercase internal file paths (e.g. umbrel-lnd.conf).
    out = out
      .split(/(https?:\/\/[^\s"'<>)\]]+)/g)
      .map((part, idx) => {
        if (idx % 2 === 1) return part;
        return part
          .replace(/\b(?:umbrelOS|umbrel\s*os)\b/gi, "Runtipi")
          .replace(/\bUmbrel\/OS\b/g, "Runtipi")
          .replace(/(?<![A-Za-z0-9])Umbrel('s)?(?![A-Za-z0-9])/g, (_m, suffix) => (suffix ? "Runtipi's" : "Runtipi"))
          .replace(/\b(a)n\s+(Runtipi\b)/gi, "$1 $2");
      })
      .join("");

    if (appId === "copyparty" && opts.targetRelInData === "config/config.conf") {
      out = out.replace(/^([ \t]*admin:\s*)umbrel\b/gm, "$1runtipi");
    }
    if (appId === "datum" && opts.targetRelInData === "settings/datum_gateway_config.json") {
      out = out.replace(/("admin_password"\s*:\s*)"umbrel"/g, '$1"runtipi"');
    }
    if (appId === "poznote" && path.posix.basename(opts.targetRelInData) === "runtipi-mcp.php") {
      out = out.replaceAll("umbrel-mcp.php", "runtipi-mcp.php").replaceAll("UMBREL_MCP_TOKEN", "RUNTIPI_MCP_TOKEN");
    }

    // Tor SocksPolicy does not accept DNS hostnames; use private Docker bridge CIDRs instead
    const targetBase = path.posix.basename(opts.targetRelInData);
    if (keepTor && (targetBase === "torrc" || targetBase === "torrc.template")) {
      out = out.replace(/^[ \t]*SocksPolicy\s+accept\s+([^\s#]+).*$/gim, (line, target) => {
        if (target === "*" || /^\d+\.\d+\.\d+\.\d+(?:\/\d+)?$/.test(target)) {
          return line;
        }
        return [
          "SocksPolicy accept 10.0.0.0/8",
          "SocksPolicy accept 172.16.0.0/12",
          "SocksPolicy accept 192.168.0.0/16",
        ].join("\n");
      });
    }

    if (appId === "opencloud" && targetBase === "nginx.conf") {
      out = out
        .replace(/if\s*\(\$http_host\s*!=[\s\S]*?\n\s*\}\n/m, "")
        .replace(/if\s*\(\$http_x_forwarded_proto\s*!=[\s\S]*?\n\s*\}\n/m, "")
        .replace(/proxy_set_header\s+X-Forwarded-Proto\s+https;/g, "proxy_set_header X-Forwarded-Proto $scheme;")
        .replace(/proxy_set_header\s+Host\s+"[^"]+";/g, "proxy_set_header Host $http_host;")
        .replace(/proxy_set_header\s+X-Forwarded-Host\s+"[^"]+";/g, "proxy_set_header X-Forwarded-Host $http_host;");
    }

    if (appId === "openthread-border-router" && targetBase === "Caddyfile") {
      out = out.replace(/\$\{?GATEWAY_IP\}?/g, "host.docker.internal");
    }

    if (appId === "wazuh") {
      if (targetBase === "certs.yml") {
        out = out.replace(/^([ \t]*ip:\s*)([A-Za-z0-9_.-]+)[ \t]*$/gm, (line, prefix, host) => {
          const mapped = serviceRenameMap[host];
          return mapped?.includes(".") ? `${prefix}${mapped}` : line;
        });
      } else if (targetBase === "opensearch_dashboards.yml" || targetBase === "ossec.conf") {
        for (const [origService, newService] of Object.entries(serviceRenameMap)) {
          if (origService !== newService) {
            out = out.replaceAll(`://${origService}`, `://${newService}`);
          }
        }
      }
    }

    if (appId === "agora" && targetBase === "entrypoint.sh") {
      out = out
        .replace(
          "/filebrowser users add umbrel ${APP_PASSWORD}",
          '/filebrowser users add "${APP_ADMIN_USERNAME:-tipi}" "${APP_PASSWORD}"',
        )
        .replace(
          '/filebrowser users add "${APP_ADMIN_USERNAME:-admin}" "${APP_PASSWORD}"',
          '/filebrowser users add "${APP_ADMIN_USERNAME:-tipi}" "${APP_PASSWORD}"',
        );
    }
    if (appId === "pocketbase") {
      out = out
        .replace(
          'record.set("email", "umbrel@umbrel.local")',
          'record.set("email", $os.getenv("PB_ADMIN_EMAIL") || "tipi@tipi.local")',
        )
        .replace(
          'record.set("password", "umbrel-pocketbase")',
          'record.set("password", $os.getenv("APP_PASSWORD") || "tipi-pocketbase")',
        )
        .replaceAll('"umbrel-pocketbase"', '"tipi-pocketbase"')
        .replace(
          'findAuthRecordByEmail("_superusers", "umbrel@umbrel.local")',
          'findAuthRecordByEmail("_superusers", $os.getenv("PB_ADMIN_EMAIL") || "tipi@tipi.local")',
        );
    }
    if (appId === "frigate") {
      out = out.replace(
        /name_of_your_camera:\s*(?:#[^\n]*)?\n\s*ffmpeg:/,
        "name_of_your_camera: # <------ Name the camera\n    enabled: False # <---- Set to True once you configure a valid RTSP camera stream\n    ffmpeg:",
      );
    }
    return out;
  }

  function walkAndCopy(currentSrcDir: string, relDir = ""): void {
    const entries = fs.readdirSync(currentSrcDir, { withFileTypes: true });
    for (const entry of entries) {
      const relPath = relDir ? path.join(relDir, entry.name) : entry.name;
      const normRel = relPath.replace(/\\/g, "/");
      const fullSrcPath = path.join(currentSrcDir, entry.name);

      // Copy akaunting's runtime entrypoint script hooks/pre-start -> data/umbrel-bootstrap
      if (appId === "akaunting" && normRel === "hooks" && entry.isDirectory()) {
        walkAndCopy(fullSrcPath, relPath);
        continue;
      }
      if (appId === "akaunting" && normRel === "hooks/pre-start" && entry.isFile()) {
        const destBootstrapPath = path.join(destDataRoot, "umbrel-bootstrap");
        fs.mkdirSync(path.dirname(destBootstrapPath), { recursive: true });
        fs.copyFileSync(fullSrcPath, destBootstrapPath);
        fs.chmodSync(destBootstrapPath, 0o755);
        continue;
      }

      // Skip hooks dir and root metadata files
      if (normRel === "hooks" || normRel.startsWith("hooks/")) continue;
      if (!relDir && IGNORED_PACKAGE_ROOT_FILES.has(entry.name)) continue;
      if (!relDir && !keepTor && TOR_ROOT_FILES.has(entry.name)) continue;
      if (!relDir && appId === "manifold-fedimint-guardian" && entry.name === "admin-password.template") continue;
      if (appId === "torq" && (normRel === "passwd" || normRel === "data/passwd")) continue;
      if (entry.name === ".gitkeep") continue;

      if (entry.isDirectory()) {
        walkAndCopy(fullSrcPath, relPath);
        continue;
      }

      // Determine target path inside apps/<appId>/data/
      let targetRelInData = normRel.startsWith("data/") ? normRel.slice("data/".length) : normRel;
      const isTemplate = targetRelInData.endsWith(".template");
      if (isTemplate && !referencedTemplates?.has(entry.name)) {
        targetRelInData = targetRelInData.slice(0, -".template".length);
      }
      if (appId === "poznote" && targetRelInData === "umbrel-mcp.php") {
        targetRelInData = "runtipi-mcp.php";
      }

      const fullDestPath = path.join(destDataRoot, targetRelInData);
      fs.mkdirSync(path.dirname(fullDestPath), { recursive: true });

      const stat = fs.statSync(fullSrcPath);
      const isTextFile =
        isTemplate ||
        /\.(conf|yml|yaml|json|sh|env|ini|toml|xml|py|js|php|html|css|sql|txt|example)$/i.test(fullDestPath) ||
        path.posix.basename(targetRelInData) === "torrc" ||
        path.posix.basename(targetRelInData) === "Caddyfile";

      if (isTextFile && stat.size < 512 * 1024) {
        const raw = fs.readFileSync(fullSrcPath, "utf8");
        fs.writeFileSync(
          fullDestPath,
          transformFileContent(raw, {
            isHtml: /\.html?$/i.test(fullDestPath),
            isTemplate,
            targetRelInData,
          }),
          "utf8",
        );
      } else {
        fs.copyFileSync(fullSrcPath, fullDestPath);
      }

      // Preserve executable bit from upstream scripts/binaries
      if ((stat.mode & 0o111) !== 0) {
        fs.chmodSync(fullDestPath, 0o755);
      }
    }
  }

  walkAndCopy(umbrelAppDir);
}
