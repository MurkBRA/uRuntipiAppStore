import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { resolveServiceLayout } from "./compose.ts";
import type { ContractCatalog, ContractVariableSpec } from "./contracts.ts";
import { parseUmbrelExports } from "./exports-hooks.ts";

export interface GlobalContractEntry {
  providerId: string;
  spec: ContractVariableSpec;
}

export interface UpstreamContractCatalog {
  byProvider: Record<string, ContractCatalog>;
  global: Record<string, GlobalContractEntry>;
  serviceDnsMap: Record<string, string>;
}

const IGNORED_DEPENDENCY_EXPORTS = new Set([
  "APP_DOMAIN",
  "APP_HIDDEN_SERVICE",
  "APP_PORT",
  "APP_DATA_DIR",
  "APP_CONTAINER_USER",
]);

const SENSITIVE_CONTRACT_NAME_RE = /(?:PASSWORD|_PASS$|^PASS_|SECRET|TOKEN|KEY|MACAROON)/i;
const PORT_CONTRACT_NAME_RE = /(?:_PORT$|^PORT_)/i;

function formatContractLabel(providerName: string, varName: string): string {
  const cleanName = varName
    .replace(/^APP_/, "")
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
  if (cleanName.toLowerCase().startsWith(providerName.toLowerCase())) {
    return cleanName;
  }
  return `${providerName} ${cleanName}`;
}

function normalizeExternalStaticValue(rawValue: string): string {
  return rawValue
    .replace(/\$\{APP_DATA_DIR\}\/data\b/g, "/data")
    .replace(/\$\{APP_DATA_DIR\}/g, "/data")
    .trim();
}

function resolveStaticExportsPass(rawExports: Record<string, string>): Record<string, string> {
  const resolved: Record<string, string> = { ...rawExports };
  let changed = true;
  let iters = 0;

  while (changed && iters < 8) {
    changed = false;
    iters++;
    for (const [k, v] of Object.entries(resolved)) {
      if (typeof v !== "string" || !v.includes("$")) continue;
      const next = v.replace(/\$\{([A-Za-z0-9_]+)\}|\$([A-Za-z0-9_]+)/g, (full, brk, plain) => {
        const ref = brk || plain;
        if (ref === "APP_DATA_DIR") return full;
        if (resolved[ref] !== undefined && !resolved[ref].includes(k)) {
          return resolved[ref];
        }
        return full;
      });
      if (next !== v) {
        resolved[k] = next;
        changed = true;
      }
    }
  }

  return resolved;
}

function inferSpecFromStaticExport(envVar: string, rawVal: string, providerName: string): ContractVariableSpec | null {
  if (IGNORED_DEPENDENCY_EXPORTS.has(envVar)) return null;
  if (envVar.endsWith("_NGINX_DOLLAR") || envVar.endsWith("_LOCAL_IPS") || envVar.endsWith("_LOCAL_URLS")) {
    return null;
  }

  const rawNormalized = normalizeExternalStaticValue(rawVal);
  // Skip unresolved shell variable placeholders that wouldn't form a usable default
  if (/\$\{?[A-Za-z_][A-Za-z0-9_]*\}?/.test(rawNormalized) || !rawNormalized) {
    return null;
  }

  const normalized =
    /(?:USER|USERNAME)$/i.test(envVar) && rawNormalized.toLowerCase() === "umbrel" ? "runtipi" : rawNormalized;

  const label = formatContractLabel(providerName, envVar).replace(/\bumbrel\b/gi, "Runtipi");

  if (PORT_CONTRACT_NAME_RE.test(envVar) && /^\d+$/.test(normalized)) {
    const portNum = Number.parseInt(normalized, 10);
    if (Number.isInteger(portNum) && portNum > 0 && portNum <= 65535) {
      return {
        type: "number",
        label,
        default: portNum,
      };
    }
  }

  if (SENSITIVE_CONTRACT_NAME_RE.test(envVar)) {
    return {
      type: "password",
      label,
      default: normalized,
      hint: `Match the credential configured in your ${providerName} app`,
    };
  }

  return {
    type: "text",
    label,
    default: normalized,
  };
}

/**
 * Scans an upstream Umbrel app store directory and infers cross-app external contract specs
 * from each provider's `umbrel-app.yml`, `exports.sh`, and `docker-compose.yml`
 * (mapping service `ipv4_address` exports to Runtipi Docker DNS names, ports to numbers,
 * and provider `derive_entropy` random credentials to consumer `password` fields).
 */
export function buildUpstreamContractCatalog(umbrelDir: string): UpstreamContractCatalog {
  const catalog: UpstreamContractCatalog = {
    byProvider: {},
    global: {},
    serviceDnsMap: {},
  };

  if (!fs.existsSync(umbrelDir)) {
    return catalog;
  }

  const dirs = fs
    .readdirSync(umbrelDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(umbrelDir, d.name, "umbrel-app.yml")))
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));

  for (const dirName of dirs) {
    const appDir = path.join(umbrelDir, dirName);
    let manifest: Record<string, any> = {};
    try {
      manifest =
        (YAML.parse(fs.readFileSync(path.join(appDir, "umbrel-app.yml"), "utf8")) as Record<string, any>) || {};
    } catch {
      continue;
    }

    const providerId = String(manifest.id || dirName).trim();
    const providerName = String(manifest.name || providerId).trim();
    if (!providerId) continue;

    const exportsPath = path.join(appDir, "exports.sh");
    const composePath = path.join(appDir, "docker-compose.yml");
    if (!fs.existsSync(exportsPath) && !fs.existsSync(composePath)) {
      continue;
    }

    const exportsRaw = fs.existsSync(exportsPath) ? fs.readFileSync(exportsPath, "utf8") : "";
    const parsedExports = exportsRaw
      ? parseUmbrelExports(exportsRaw, providerName)
      : { formFields: [], staticExports: {} };

    let rawServices: Record<string, any> = {};
    if (fs.existsSync(composePath)) {
      try {
        const composeRaw = fs.readFileSync(composePath, "utf8");
        const parsedCompose = (YAML.parse(composeRaw, { merge: true }) as Record<string, any>) || {};
        if (parsedCompose.services && typeof parsedCompose.services === "object") {
          rawServices = parsedCompose.services;
        }
      } catch {
        rawServices = {};
      }
    }

    const layout =
      Object.keys(rawServices).length > 0
        ? resolveServiceLayout({
            appId: providerId,
            rawServices,
            staticExports: parsedExports.staticExports,
            manifestPort: Number(manifest.port) || undefined,
          })
        : {
            serviceIpExports: {} as Record<string, string>,
            serviceRenameMap: {} as Record<string, string>,
          };

    for (const [origKey, finalKey] of Object.entries(layout.serviceRenameMap)) {
      const dnsName = `${providerId}_${origKey}_1`;
      if (!catalog.serviceDnsMap[dnsName]) {
        catalog.serviceDnsMap[dnsName] = finalKey;
      }
    }

    const providerContracts: ContractCatalog = {};
    const resolvedStatics = resolveStaticExportsPass(parsedExports.staticExports);

    for (const [envVar, rawVal] of Object.entries(resolvedStatics)) {
      if (layout.serviceIpExports[envVar]) continue;
      const spec = inferSpecFromStaticExport(envVar, rawVal, providerName);
      if (spec) {
        providerContracts[envVar] = spec;
      }
    }

    for (const field of parsedExports.formFields) {
      const envVar = field.env_variable;
      if (!envVar || IGNORED_DEPENDENCY_EXPORTS.has(envVar) || layout.serviceIpExports[envVar]) continue;

      if (field.type === "random" || field.type === "password") {
        providerContracts[envVar] = {
          type: "password",
          label: field.label || formatContractLabel(providerName, envVar),
          default: "changeme",
          hint: `Match the credential configured in your ${providerName} app`,
        };
      } else if (field.type === "number" || field.type === "text") {
        providerContracts[envVar] = {
          type: field.type,
          label: field.label || formatContractLabel(providerName, envVar),
          ...(field.default !== undefined ? { default: field.default } : {}),
          ...(field.hint ? { hint: field.hint } : {}),
        };
      }
    }

    // Service IP variables declared via ipv4_address in docker-compose.yml win over static 10.21.* exports
    for (const [ipVarName, serviceDnsName] of Object.entries(layout.serviceIpExports)) {
      if (IGNORED_DEPENDENCY_EXPORTS.has(ipVarName)) continue;
      providerContracts[ipVarName] = {
        type: "text",
        label: formatContractLabel(providerName, ipVarName),
        default: serviceDnsName,
        hint: `Hostname or IP of ${providerName} on the Runtipi network (service ${serviceDnsName})`,
      };
    }

    if (Object.keys(providerContracts).length > 0) {
      catalog.byProvider[providerId] = providerContracts;
      for (const [envVar, spec] of Object.entries(providerContracts)) {
        if (envVar.startsWith("APP_") && !catalog.global[envVar]) {
          catalog.global[envVar] = { providerId, spec };
        }
      }
    }
  }

  return catalog;
}

/**
 * Resolves the external contract map visible to a specific consumer app.
 * Explicit `manifest.dependencies` override global cross-app APP_* contracts,
 * while variables defined by the consumer app itself are excluded.
 */
export function resolveContractsForApp(
  catalog: UpstreamContractCatalog,
  appId: string,
  dependencies?: string[],
): ContractCatalog {
  const result: ContractCatalog = {};

  for (const [envVar, entry] of Object.entries(catalog.global)) {
    if (entry.providerId !== appId) {
      result[envVar] = entry.spec;
    }
  }

  if (Array.isArray(dependencies)) {
    for (const depRaw of dependencies) {
      const depId = String(depRaw || "").trim();
      if (!depId || depId === appId) continue;
      const depSpecs = catalog.byProvider[depId];
      if (depSpecs) {
        Object.assign(result, depSpecs);
      }
    }
  }

  return result;
}
