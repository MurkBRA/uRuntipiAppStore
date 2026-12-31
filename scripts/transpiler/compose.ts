import fs from "node:fs";
import path from "node:path";
import { convertLegacyToYaml, parseComposeJson } from "@runtipi/common/schemas";
import {
  type ContractCatalog,
  type FormFieldInput,
  createFormFieldFromContract,
  createFormFieldFromSpec,
} from "./contracts.ts";
import { APP_OVERRIDES } from "./overrides.ts";

export interface TranspiledComposeResult {
  composeJson: Record<string, any>;
  composeYamlObj: Record<string, any>;
  formFields: FormFieldInput[];
  mainImageTag: string;
  serviceRenameMap: Record<string, string>;
  resolvedStaticExports: Record<string, string>;
  keepTor: boolean;
  referencedTemplates: Set<string>;
  containerNameMap: Record<string, string>;
  uid?: number;
  gid?: number;
}

const RUNTIPI_BUILTIN_ENV_VARS = new Set([
  "APP_DATA_DIR",
  "APP_DOMAIN",
  "APP_PROTOCOL",
  "APP_PORT",
  "LOCAL_DOMAIN",
  "INTERNAL_IP",
  "ROOT_FOLDER_HOST",
  "DNS_IP",
  "TZ",
  "TIPI_VERSION",
]);

export const CONTAINER_USER_FORM_FIELD: FormFieldInput = {
  type: "text",
  label: "Container User (UID:GID)",
  hint: "Process user and group ID (UID:GID). Keep 1000:1000 unless custom host permissions are required.",
  required: false,
  default: "1000:1000",
  regex: "^[0-9]+(:[0-9]+)?$",
  pattern_error: "Must be a numeric UID:GID (e.g. 1000:1000) or numeric UID (e.g. 1000)",
  env_variable: "APP_CONTAINER_USER",
};

export const ADMIN_USERNAME_ENV_VARS = new Set([
  "DJANGO_SUPERUSER_USERNAME",
  "DJANGO_ADMIN_USERNAME",
  "AppSettings__UserName",
  "ADMIN_USER",
  "ADMIN_USERNAME",
  "APP_USER",
  "APP_ADMIN_USERNAME",
  "SQUEAKNODE_WEBADMIN_USERNAME",
  "SQUEAKROAD_ADMIN_USERNAME",
  "TELA_ADMIN_USERNAME",
  "INFLUXDB_ADMIN_USER",
]);

export const ADMIN_EMAIL_ENV_VARS = new Set([
  "DJANGO_SUPERUSER_EMAIL",
  "DJANGO_ADMIN_EMAIL",
  "AppSettings__Email",
  "INIT_SEAFILE_ADMIN_EMAIL",
  "ADMIN_EMAIL",
  "APP_ADMIN_EMAIL",
  "PB_ADMIN_EMAIL",
  "TUDUDI_USER_EMAIL",
]);

export const ADMIN_EMAIL_WITH_SEPARATE_USERNAME_ENV_VARS = new Set([
  "DJANGO_SUPERUSER_EMAIL",
  "DJANGO_ADMIN_EMAIL",
  "AppSettings__Email",
]);

export const DEFAULT_ADMIN_USERNAME = "tipi";
export const DEFAULT_ADMIN_EMAIL = "tipi@tipi.local";
export const APP_PASSWORD_AUTO_VAR = "APP_PASSWORD_AUTO";

export const CONFIGURABLE_USERNAME_ENV_VARS = new Set([...ADMIN_USERNAME_ENV_VARS, "UPLOAD_USER"]);

/**
 * Apps where APP_PASSWORD is used strictly for internal encryption, database,
 * object storage, or inter-service RPC rather than a user-facing login.
 */
export const NON_LOGIN_APP_PASSWORD_APPS = new Set([
  "appsmith",
  "elements",
  "komodo",
  "krystal-bull",
  "lawallet-nwc",
  "plane",
  "suredbits-wallet",
]);

const HARDCODED_UMBRELLOCAL_EMAIL_RE = /^(?:umbrel|admin)@umbrel\.local$/i;

export function isDatabaseImage(image: string): boolean {
  if (!image) return false;
  const clean = image.toLowerCase();
  return (
    /(?:^|\/)(?:postgres|postgres-documentdb|timescaledb(?!-ha)|postgis|mariadb|mysql|mongo|mongodb|redis|valkey)(?::|$)/i.test(
      clean,
    ) || /-(?:db|database)(?::|$)/i.test(clean)
  );
}

function stripImageDigest(image: string): string {
  const withoutDigest = image.split("@sha256:")[0].trim();
  const lastSlash = withoutDigest.lastIndexOf("/");
  const afterSlash = lastSlash >= 0 ? withoutDigest.slice(lastSlash + 1) : withoutDigest;
  if (!afterSlash.includes(":")) {
    return `${withoutDigest}:latest`;
  }
  return withoutDigest;
}

export function extractImageVersionTag(image: string): string {
  const clean = stripImageDigest(image);
  const parts = clean.split(":");
  return parts[parts.length - 1] || "latest";
}

export function shouldKeepTorSidecar(rawServices: Record<string, any>): boolean {
  const torSvc = rawServices?.tor;
  if (!torSvc || typeof torSvc !== "object") return false;
  if (typeof torSvc.network_mode === "string" && torSvc.network_mode.startsWith("service:")) {
    return false;
  }

  const torVols = Array.isArray(torSvc.volumes) ? torSvc.volumes.map(String) : [];
  const usesSharedUmbrelTorDir = torVols.some((v: string) => v.includes("TOR_DATA_DIR"));
  if (usesSharedUmbrelTorDir) return false;

  const hasAppTorDataDir = torVols.some(
    (v: string) => /\$\{?APP_DATA_DIR\}?\/(?:data\/)?tor\b/.test(v) || /\$\{?APP_DATA_DIR\}?\/torrc\b/.test(v),
  );
  if (!hasAppTorDataDir) return false;

  return Object.entries(rawServices).some(([name, svc]) => {
    if (name === "tor" || name === "app_proxy" || !svc || typeof svc !== "object") return false;
    const deps = (svc as any).depends_on;
    const dependsOnTor =
      (Array.isArray(deps) && deps.includes("tor")) ||
      (deps && typeof deps === "object" && Object.prototype.hasOwnProperty.call(deps, "tor"));
    const siblingVols = Array.isArray((svc as any).volumes) ? (svc as any).volumes.map(String) : [];
    const mountsAppTorDir = siblingVols.some((v: string) => /\$\{?APP_DATA_DIR\}?\/(?:data\/)?tor\b/.test(v));
    return dependsOnTor && mountsAppTorDir;
  });
}

function isIgnoredSidecarService(serviceName: string, serviceConfig: Record<string, any>, keepTor = false): boolean {
  if (serviceName === "app_proxy") return true;
  const image = String(serviceConfig?.image || "").toLowerCase();
  if (!image) return true;
  if (serviceName === "tor" && keepTor) {
    return false;
  }
  if (image.includes("getumbrel/tor") || (serviceName === "tor" && image.includes("tor"))) {
    return true;
  }
  if (image.includes("-widget-server") || image.includes("-widget:") || image.includes("media-app-configurator")) {
    return true;
  }
  return false;
}

function parseEnvToMap(envInput: any): Array<{ key: string; value: string | number | boolean }> {
  const result: Array<{ key: string; value: string | number | boolean }> = [];
  const seen = new Set<string>();

  if (Array.isArray(envInput)) {
    for (const item of envInput) {
      if (typeof item !== "string") continue;
      const eqIdx = item.indexOf("=");
      if (eqIdx <= 0) continue;
      const key = item.slice(0, eqIdx).trim();
      const val = item.slice(eqIdx + 1).trim();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      result.push({ key, value: val });
    }
  } else if (envInput && typeof envInput === "object") {
    for (const [k, v] of Object.entries(envInput)) {
      const key = k.trim();
      if (!key || v === undefined || v === null) continue;
      if (key === "<<" && typeof v === "object") {
        const objects = Array.isArray(v) ? v : [v];
        for (const obj of objects) {
          if (obj && typeof obj === "object") {
            for (const [subK, subV] of Object.entries(obj as Record<string, any>)) {
              const subKey = subK.trim();
              if (!subKey || subV === undefined || subV === null || seen.has(subKey)) continue;
              seen.add(subKey);
              if (typeof subV === "number" || typeof subV === "boolean") {
                result.push({ key: subKey, value: subV });
              } else {
                result.push({ key: subKey, value: String(subV) });
              }
            }
          }
        }
        continue;
      }
      if (seen.has(key)) continue;
      seen.add(key);
      if (typeof v === "number" || typeof v === "boolean") {
        result.push({ key, value: v });
      } else {
        result.push({ key, value: String(v) });
      }
    }
  }
  return result;
}

export function loadEnvFileTemplateEntries(
  envFileInput: any,
  umbrelAppDir?: string,
): Array<{ key: string; value: string }> {
  if (!umbrelAppDir || !envFileInput) return [];

  const refs: string[] = [];
  if (typeof envFileInput === "string") {
    refs.push(envFileInput);
  } else if (Array.isArray(envFileInput)) {
    for (const item of envFileInput) {
      if (typeof item === "string") {
        refs.push(item);
      } else if (item && typeof item === "object" && typeof item.path === "string") {
        refs.push(item.path);
      }
    }
  }

  const rootResolved = path.resolve(umbrelAppDir);
  const byKey = new Map<string, string>();

  for (const rawRef of refs) {
    const cleaned = rawRef
      .trim()
      .replace(/^\$\{APP_DATA_DIR\}\/?/, "")
      .replace(/^\$APP_DATA_DIR\/?/, "")
      .replace(/^\.\//, "")
      .replace(/^\/+/, "");
    if (!cleaned || cleaned.includes("..")) continue;

    // Only inline declarative *.template env_files rendered via envsubst on Umbrel
    // (skip mutable settings.env/.env placeholder files rewritten at runtime by hooks/pre-start)
    const candidates = cleaned.endsWith(".template")
      ? [path.resolve(rootResolved, cleaned)]
      : [path.resolve(rootResolved, `${cleaned}.template`), path.resolve(rootResolved, "data", `${cleaned}.template`)];

    const templatePath = candidates.find(
      (candidate) =>
        (candidate === rootResolved || candidate.startsWith(`${rootResolved}${path.sep}`)) &&
        fs.existsSync(candidate) &&
        fs.statSync(candidate).isFile(),
    );
    if (!templatePath) continue;

    const rawContent = fs.readFileSync(templatePath, "utf8");
    for (const rawLine of rawContent.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const stripped = line.startsWith("export ") ? line.slice("export ".length).trim() : line;
      const match = stripped.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (!match) continue;

      const key = match[1];
      let val = match[2].trim();
      if (val.length >= 2 && val.startsWith('"') && val.endsWith('"')) {
        val = val.slice(1, -1).replace(/\\"/g, '"');
      } else if (val.length >= 2 && val.startsWith("'") && val.endsWith("'")) {
        val = val.slice(1, -1);
      } else {
        val = val.replace(/\s+#.*$/, "").trim();
      }

      if (!val || /^changeme$/i.test(val)) continue;
      byKey.set(key, val);
    }
  }

  return Array.from(byKey.entries()).map(([key, value]) => ({ key, value }));
}

function replaceEnvExpressions(input: string, resolveVar: (varName: string, fallback?: string) => string): string {
  let result = "";
  let i = 0;

  while (i < input.length) {
    if (input[i] !== "$") {
      result += input[i];
      i++;
      continue;
    }

    // Preserve escaped $$VAR literals used by Docker Compose
    if (input[i + 1] === "$") {
      result += "$$";
      i += 2;
      continue;
    }

    if (input[i + 1] === "{") {
      let depth = 1;
      let j = i + 2;
      while (j < input.length && depth > 0) {
        if (input[j] === "{") depth++;
        else if (input[j] === "}") depth--;
        j++;
      }

      if (depth === 0) {
        const inner = input.slice(i + 2, j - 1);
        const match = inner.match(/^([A-Za-z_][A-Za-z0-9_]*)(?::([?-])([\s\S]*))?$/);
        if (match) {
          const fallback = match[2] === "-" ? match[3] : undefined;
          result += resolveVar(match[1], fallback);
          i = j;
          continue;
        }
      }
      result += "$";
      i++;
      continue;
    }

    const plainMatch = input.slice(i + 1).match(/^([A-Za-z_][A-Za-z0-9_]*)/);
    if (plainMatch) {
      result += resolveVar(plainMatch[1]);
      i += 1 + plainMatch[1].length;
      continue;
    }

    result += "$";
    i++;
  }

  return result;
}

function splitVolumeSpec(vol: string): string[] {
  const parts: string[] = [];
  let current = "";
  let braceDepth = 0;

  for (let i = 0; i < vol.length; i++) {
    const ch = vol[i];
    if (ch === "$" && vol[i + 1] === "{") {
      braceDepth++;
      current += "${";
      i++;
      continue;
    }
    if (ch === "}" && braceDepth > 0) {
      braceDepth--;
      current += "}";
      continue;
    }
    if (ch === ":" && braceDepth === 0) {
      parts.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  parts.push(current);
  return parts;
}

export const PRESERVED_UPSTREAM_SERVICE_NAMES: Record<string, string[]> = {
  auralog: ["proxy"],
  bffless: ["backend", "frontend"],
  "bark-wallet": ["api", "barkd"],
  "miner-sentinel": ["backend", "data-service"],
  nostrudel: ["cors"],
  wavelog: ["wavelog-db"],
  wazuh: ["wazuh.indexer", "wazuh.manager"],
};

export interface ServiceLayoutResult {
  rawAppHostOrig: string;
  rawAppHost: string;
  internalPort: number;
  keepTor: boolean;
  keptServiceKeys: string[];
  mainOrigKey: string;
  serviceRenameMap: Record<string, string>;
  serviceIpExports: Record<string, string>;
  ignoredTorIpExports: Record<string, string>;
}

function getServiceIpv4AddressVar(rawSvc: Record<string, any> | undefined): string | undefined {
  if (!rawSvc || typeof rawSvc.networks !== "object" || rawSvc.networks === null) return undefined;
  const defaultIp = rawSvc.networks.default?.ipv4_address;
  if (typeof defaultIp === "string" && defaultIp.trim()) return defaultIp.trim();
  for (const netCfg of Object.values(rawSvc.networks)) {
    const candidate = (netCfg as any)?.ipv4_address;
    if (typeof candidate === "string" && candidate.trim()) return candidate.trim();
  }
  return undefined;
}

export function resolveServiceLayout(params: {
  appId: string;
  rawServices: Record<string, any>;
  staticExports: Record<string, string>;
  manifestPort?: number;
  allocatedPort?: number;
}): ServiceLayoutResult {
  const { appId, rawServices, staticExports, manifestPort, allocatedPort } = params;

  const proxyEnvEntries = parseEnvToMap(rawServices.app_proxy?.environment);
  const proxyEnv = new Map(proxyEnvEntries.map((e) => [e.key, String(e.value)]));

  const rawAppHostOrig = proxyEnv.get("APP_HOST") || "";
  const rawAppHost = rawAppHostOrig.replace(/\$\{?([A-Za-z0-9_]+)\}?/g, (_, v) => staticExports[v] ?? "");

  let rawAppPort = proxyEnv.get("APP_PORT") || "";
  rawAppPort = rawAppPort.replace(/\$\{?([A-Za-z0-9_]+)\}?/g, (_, v) => staticExports[v] ?? "");

  let internalPort = Number.parseInt(rawAppPort, 10);
  if (!Number.isInteger(internalPort) || internalPort <= 0 || internalPort > 65535) {
    for (const s of Object.values(rawServices)) {
      if (s && Array.isArray((s as any).ports)) {
        for (const p of (s as any).ports) {
          const parts = String(p).split(":");
          if (parts.length >= 2) {
            const containerPort = Number.parseInt(parts[parts.length - 1], 10);
            if (Number.isInteger(containerPort) && containerPort > 0 && containerPort <= 65535) {
              internalPort = containerPort;
              break;
            }
          }
        }
        if (Number.isInteger(internalPort) && internalPort > 0 && internalPort <= 65535) break;
      }
    }
  }
  if (!Number.isInteger(internalPort) || internalPort <= 0 || internalPort > 65535) {
    internalPort = manifestPort || allocatedPort || 8080;
  }

  const keepTor = shouldKeepTorSidecar(rawServices);
  const keptServiceKeys = Object.keys(rawServices).filter(
    (key) =>
      rawServices[key] &&
      typeof rawServices[key] === "object" &&
      !isIgnoredSidecarService(key, rawServices[key], keepTor),
  );

  let mainOrigKey = "";
  if (rawAppHost && keptServiceKeys.length > 0) {
    const prefix = `${appId}_`;
    const suffix = "_1";
    if (rawAppHost.startsWith(prefix) && rawAppHost.endsWith(suffix)) {
      const candidate = rawAppHost.slice(prefix.length, -suffix.length);
      if (keptServiceKeys.includes(candidate)) {
        mainOrigKey = candidate;
      }
    }
    if (!mainOrigKey && keptServiceKeys.includes(rawAppHost)) {
      mainOrigKey = rawAppHost;
    }
    if (!mainOrigKey) {
      const cleanHostVar = rawAppHostOrig.replace(/^\$\{?|\}?$/g, "");
      for (const k of keptServiceKeys) {
        const svcIp = getServiceIpv4AddressVar(rawServices[k]);
        if (svcIp) {
          const cleanSvcIpVar = svcIp.replace(/^\$\{?|\}?$/g, "");
          const resolvedSvcIp = staticExports[cleanSvcIpVar] ?? cleanSvcIpVar;
          if (cleanSvcIpVar === cleanHostVar || resolvedSvcIp === rawAppHost) {
            mainOrigKey = k;
            break;
          }
        }
      }
    }
  }

  if (!mainOrigKey && keptServiceKeys.length > 0) {
    const preferredNames = [appId, "web", "app", "server", "frontend", "ui"];
    for (const p of preferredNames) {
      if (keptServiceKeys.includes(p)) {
        mainOrigKey = p;
        break;
      }
    }
  }
  if (!mainOrigKey && keptServiceKeys.length > 0) {
    mainOrigKey = keptServiceKeys[0];
  }

  const serviceRenameMap: Record<string, string> = {};
  for (const key of keptServiceKeys) {
    if (key === mainOrigKey) {
      serviceRenameMap[key] = appId;
    } else if (PRESERVED_UPSTREAM_SERVICE_NAMES[appId]?.includes(key)) {
      serviceRenameMap[key] = key;
    } else if (key === appId) {
      serviceRenameMap[key] = `${appId}-${key}-sidecar`;
    } else {
      serviceRenameMap[key] = `${appId}-${key}`;
    }
  }

  const serviceIpExports: Record<string, string> = {};
  for (const key of keptServiceKeys) {
    const svcIp = getServiceIpv4AddressVar(rawServices[key]);
    if (svcIp?.startsWith("$")) {
      const ipVarName = svcIp.replace(/^\$\{?|\}?$/g, "");
      if (ipVarName) {
        serviceIpExports[ipVarName] = serviceRenameMap[key];
      }
    }
  }

  const ignoredTorIpExports: Record<string, string> = {};
  if (!keepTor) {
    for (const key of Object.keys(rawServices)) {
      if (keptServiceKeys.includes(key)) continue;
      const rawSvc = rawServices[key];
      if (!rawSvc || typeof rawSvc !== "object") continue;
      const img = String(rawSvc.image || "").toLowerCase();
      if (key === "tor" || img.includes("getumbrel/tor") || img.includes("tor:")) {
        const svcIp = getServiceIpv4AddressVar(rawSvc);
        if (svcIp?.startsWith("$")) {
          const ipVarName = svcIp.replace(/^\$\{?|\}?$/g, "");
          if (ipVarName) {
            ignoredTorIpExports[ipVarName] = "${TOR_PROXY_IP}";
          }
        }
      }
    }
  }

  return {
    rawAppHostOrig,
    rawAppHost,
    internalPort,
    keepTor,
    keptServiceKeys,
    mainOrigKey,
    serviceRenameMap,
    serviceIpExports,
    ignoredTorIpExports,
  };
}

export const INIT_PERMISSIONS_HEALTHCHECK = {
  test: "test -f /tmp/.init-done",
  interval: "30s",
  timeout: "5s",
  retries: 3,
  startPeriod: "1s",
  startInterval: "1s",
} as const;

/**
 * Runtipi v4.13 AppStatusSyncService counts every container labeled
 * `runtipi.managed=true` (including exited `restart: 'no'` init containers) and
 * marks the whole app `stopped` whenever `running !== total`. Keeping the
 * init-permissions container alive after chown + gating dependents on
 * `service_healthy` preserves pre-start ownership repair without flipping apps
 * to `stopped`.
 */
export function buildInitPermissionsCommand(chownCmds: string[]): string {
  return `rm -f /tmp/.init-done && ${chownCmds.join(" && ")} && touch /tmp/.init-done || exit 1; trap 'exit 0' TERM INT; while :; do sleep 3600 & wait $$!; done`;
}

/**
 * Runtipi injects `restart: unless-stopped` on any service without an explicit
 * `restart` field. Docker then restarts one-shot init/migration containers even
 * after exit code 0, deadlocking dependents using `service_completed_successfully`.
 */
export function enforceOneShotRestartPolicies(composeYamlObj: Record<string, any>): void {
  const services = composeYamlObj?.services;
  if (!services || typeof services !== "object") return;

  const oneShotTargets = new Set<string>();
  for (const svc of Object.values(services) as Array<Record<string, any>>) {
    const dependsOn = svc?.depends_on;
    if (!dependsOn || typeof dependsOn !== "object" || Array.isArray(dependsOn)) continue;
    for (const [targetName, cfg] of Object.entries(dependsOn) as Array<[string, any]>) {
      if (cfg?.condition === "service_completed_successfully") {
        oneShotTargets.add(targetName);
      }
    }
  }

  for (const targetName of oneShotTargets) {
    const targetSvc = services[targetName];
    if (!targetSvc || typeof targetSvc !== "object") continue;
    const current = targetSvc.restart;
    if (
      current === undefined ||
      current === null ||
      current === "" ||
      current === false ||
      current === "always" ||
      current === "unless-stopped"
    ) {
      targetSvc.restart = "no";
    }
  }
}

export function transpileCompose(params: {
  appId: string;
  appName: string;
  appVersion?: string;
  manifestPort: number;
  allocatedPort: number;
  umbrelCompose: Record<string, any>;
  staticExports: Record<string, string>;
  initialFormFields: FormFieldInput[];
  hasDependencies: boolean;
  dependencyContracts?: ContractCatalog;
  knownExternalAppIds?: Set<string>;
  externalServiceDnsMap?: Record<string, string>;
  umbrelAppDir?: string;
}): TranspiledComposeResult {
  const {
    appId,
    appName,
    appVersion,
    manifestPort,
    allocatedPort,
    umbrelCompose,
    staticExports,
    initialFormFields,
    hasDependencies,
    dependencyContracts,
    knownExternalAppIds,
    externalServiceDnsMap,
    umbrelAppDir,
  } = params;

  const rawServices: Record<string, any> = umbrelCompose?.services || {};
  const formFields: FormFieldInput[] = [...initialFormFields];
  const formFieldVars = new Set(formFields.map((f) => f.env_variable));

  function ensureFormField(field: FormFieldInput): void {
    if (formFieldVars.has(field.env_variable)) return;
    // Never mark random fields as required (Runtipi test rule)
    const cleanField: FormFieldInput = { ...field };
    if (cleanField.type === "random") {
      Reflect.deleteProperty(cleanField, "required");
    }
    formFields.push(cleanField);
    formFieldVars.add(field.env_variable);
  }

  // Collect explicit *.template references from compose (excluding YAML comments)
  const referencedTemplates = new Set<string>();
  const composeSerialized = JSON.stringify(umbrelCompose || {});
  const hasAppPassword = /\$\{?APP_PASSWORD\b/.test(composeSerialized) || appId === "pocketbase" || appId === "agora";
  for (const m of composeSerialized.matchAll(/([A-Za-z0-9_.-]+\.template)(?=["'\s:/]|$)/g)) {
    referencedTemplates.add(m[1]);
  }

  // 1-3. Identify main service, internalPort, kept services, rename map, and IP exports
  const {
    rawAppHost,
    internalPort,
    keepTor,
    keptServiceKeys,
    mainOrigKey,
    serviceRenameMap,
    serviceIpExports,
    ignoredTorIpExports,
  } = resolveServiceLayout({
    appId,
    rawServices,
    staticExports,
    manifestPort,
    allocatedPort,
  });

  if (keptServiceKeys.length === 0) {
    throw new Error(`App ${appId} has no valid runtime services after filtering.`);
  }

  // Map legacy Umbrel per-service ipv4_address variables ($APP_*_IP) to their Docker DNS service names
  const resolvedStaticExports: Record<string, string> = {
    ...staticExports,
    ...(APP_OVERRIDES[appId]?.staticEnvOverrides || {}),
    ...ignoredTorIpExports,
    ...serviceIpExports,
  };

  // Iteratively resolve static export variables referencing each other (e.g. DATABASE_URL referencing USERNAME, HOST, etc.)
  let staticChanged = true;
  let staticIters = 0;
  while (staticChanged && staticIters < 10) {
    staticChanged = false;
    staticIters++;
    for (const [k, v] of Object.entries(resolvedStaticExports)) {
      if (typeof v === "string" && (v.includes("$") || v.includes("%5F") || v.includes("%5f"))) {
        let newVal = v.replaceAll("%5F", "_").replaceAll("%5f", "_");
        // Also map any Umbrel container name references in staticExports
        for (const [origKey, finalKey] of Object.entries(serviceRenameMap)) {
          newVal = newVal.replaceAll(`${appId}_${origKey}_1`, finalKey);
        }
        newVal = newVal.replace(/\$\{([A-Za-z0-9_]+)\}|\$([A-Za-z0-9_]+)/g, (full, brk, plain) => {
          const varName = brk || plain;
          if (resolvedStaticExports[varName] !== undefined && resolvedStaticExports[varName] !== full) {
            staticChanged = true;
            return resolvedStaticExports[varName];
          }
          return full;
        });
        if (newVal !== v) {
          resolvedStaticExports[k] = newVal;
          staticChanged = true;
        }
      }
    }
  }

  // Map explicit Umbrel container_name directives and Docker network aliases to their renamed Runtipi service names
  const containerNameMap: Record<string, string> = {};
  const keptFinalNames = new Set(Object.values(serviceRenameMap));
  for (const key of keptServiceKeys) {
    const rawSvc = rawServices[key];
    const finalKey = serviceRenameMap[key];
    if (!rawSvc || !finalKey) continue;
    if (typeof rawSvc.container_name === "string" && rawSvc.container_name.trim()) {
      const cName = rawSvc.container_name.trim();
      if (cName !== finalKey) {
        containerNameMap[cName] = finalKey;
      }
    }
    if (rawSvc.networks && typeof rawSvc.networks === "object" && !Array.isArray(rawSvc.networks)) {
      for (const netCfg of Object.values(rawSvc.networks)) {
        const aliases = (netCfg as any)?.aliases;
        if (!Array.isArray(aliases)) continue;
        for (const aliasRaw of aliases) {
          const alias = String(aliasRaw || "").trim();
          if (alias && alias !== finalKey && !keptFinalNames.has(alias) && !serviceRenameMap[alias]) {
            containerNameMap[alias] = finalKey;
          }
        }
      }
    }
  }

  // Helper to transform strings (DNS names, Umbrel vars, static exports)
  let usesExternalContract = hasDependencies;

  function transformString(input: string, opts?: { isImageRef?: boolean }): string {
    let out = input;

    // 0. Unescape %5F URL-encoded underscores in hostnames
    if (out.includes("%5F") || out.includes("%5f")) {
      out = out.replaceAll("%5F", "_").replaceAll("%5f", "_");
    }

    // 1. Replace staticExports variables first (multi-pass for nested variables)
    let prevOut = "";
    let passes = 0;
    while (prevOut !== out && passes < 5) {
      prevOut = out;
      passes++;
      out = out.replace(/\$\{([A-Za-z0-9_]+)(?::\?[^}]*)?\}|\$([A-Za-z0-9_]+)/g, (full, brk, plain, offset, str) => {
        // Do not touch escaped $$VAR
        if (offset > 0 && str[offset - 1] === "$") return full;
        const varName = brk || plain;
        if (resolvedStaticExports[varName] !== undefined) {
          return resolvedStaticExports[varName];
        }
        return full;
      });
    }

    // 1b. Strip pinned @sha256 image digests from tagged image references inside commands/env values
    out = out.replace(/([a-z0-9._/-]+:[a-z0-9._-]+)@sha256:[a-f0-9]{64}\b/gi, "$1");

    // 2. Replace Umbrel container DNS names & internal service hosts -> renamed service
    for (const [origKey, finalKey] of Object.entries(serviceRenameMap)) {
      const umbrelContainerName = `${appId}_${origKey}_1`;
      out = out.replaceAll(umbrelContainerName, finalKey);

      // If the service was prefixed, also replace internal URL / URI references to the raw original service name
      if (origKey !== finalKey) {
        const escapedOrig = origKey.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        // Replace URL / URI hostnames: http://origKey:port, postgres://user:pass@origKey:5432, etc.
        const urlHostRegex = new RegExp(
          `((?:https?|postgres|postgresql|mysql|redis|mongodb|grpc|wss?):\\/\\/(?:[^@\\/\\s"']+@)?)${escapedOrig}((?::\\d+)?(?:\\/|["'\\s]|$))`,
          "g",
        );
        out = out.replace(urlHostRegex, `$1${finalKey}$2`);
        if (!opts?.isImageRef) {
          // Also catch bare host:port references (e.g. TDEX_WALLET_ADDR=oceand:18000) in non-image values
          const bareHostPortRegex = new RegExp(`(^|[\\s=,;@"'])${escapedOrig}(:\\d{2,5})(?=$|[\\s,;/"'])`, "g");
          out = out.replace(bareHostPortRegex, `$1${finalKey}$2`);
        }
      }
    }
    // Also catch any removed tor service references
    if (!keepTor) {
      out = out.replaceAll(`${appId}_tor_1`, "127.0.0.1");
      out = out.replaceAll(`${appId}_tor_server_1`, "127.0.0.1");
    }

    // Replace explicit Umbrel container_name and network aliases in URLs/URIs and host:port refs -> renamed service
    for (const [cName, finalKey] of Object.entries(containerNameMap)) {
      const escapedName = cName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const urlHostRegex = new RegExp(
        `((?:https?|postgres|postgresql|mysql|redis|mongodb|grpc|wss?):\\/\\/(?:[^@\\/\\s"']+@)?)${escapedName}((?::\\d+)?(?:\\/|["'\\s]|$))`,
        "g",
      );
      out = out.replace(urlHostRegex, `$1${finalKey}$2`);
      if (!opts?.isImageRef) {
        const bareHostPortRegex = new RegExp(`(^|[\\s=,;@"'])${escapedName}(:\\d{2,5})(?=$|[\\s,;/"'])`, "g");
        out = out.replace(bareHostPortRegex, `$1${finalKey}$2`);
      }
    }

    // 2b. Rewrite cross-app Umbrel container DNS names (<otherAppId>_<service>_1 -> Runtipi service name)
    if (externalServiceDnsMap || knownExternalAppIds) {
      out = out.replace(/\b([a-z0-9][a-z0-9-]*)_([a-z0-9][a-z0-9_-]*)_1\b/g, (full, targetAppId, targetSvc) => {
        if (targetAppId === appId) return full;
        if (externalServiceDnsMap && Object.prototype.hasOwnProperty.call(externalServiceDnsMap, full)) {
          usesExternalContract = true;
          return externalServiceDnsMap[full];
        }
        if (
          knownExternalAppIds?.has(targetAppId) &&
          (targetSvc === "server" || targetSvc === "web" || targetSvc === "app" || targetSvc === "main")
        ) {
          usesExternalContract = true;
          return targetAppId;
        }
        return full;
      });
    }

    // 3. Replace Umbrel URL patterns (handles DEVICE_DOMAIN_NAME and DEVICE_HOSTNAME with ports)
    out = out.replace(
      /https?:\/\/\$\{?DEVICE_DOMAIN_NAME(?::-[^}]*)?\}?:\$\{?(?:APP_PROXY_PORT|[A-Za-z0-9_]+)\}?/g,
      "${APP_PROTOCOL:-http}://${APP_DOMAIN}",
    );
    out = out.replace(
      new RegExp(`https?://\\$\\{?DEVICE_DOMAIN_NAME(?::-[^}]*)?\\}?:${manifestPort}\\b`, "g"),
      "${APP_PROTOCOL:-http}://${APP_DOMAIN}",
    );
    out = out.replace(
      /(https?):\/\/\$\{?DEVICE_HOSTNAME(?::-[^}]*)?\}?:\$\{?(?:APP_PROXY_PORT)\}?/g,
      "$1://${LOCAL_DOMAIN}:${APP_PORT}",
    );
    out = out.replace(
      new RegExp(`(https?)://\\$\\{?DEVICE_HOSTNAME(?::-[^}]*)?\\}?:${manifestPort}\\b`, "g"),
      "$1://${LOCAL_DOMAIN}:${APP_PORT}",
    );

    // 4. Replace Umbrel platform paths & variables (handling ${VAR}, ${VAR:-default}, and $VAR while preserving escaped $$VAR)
    out = out
      .replace(
        /(?:\$\{UMBREL_ROOT(?::-[^}]*)?\}|(?<!\$)\$UMBREL_ROOT)\/data\/storage\/downloads/g,
        "${APP_DATA_DIR}/data/downloads",
      )
      .replace(/\$\{UMBREL_ROOT(?::-[^}]*)?\}|(?<!\$)\$UMBREL_ROOT\b/g, "${APP_DATA_DIR}/data")
      .replace(/\$\{EXPORTS_APP_DATA_DIR(?::-[^}]*)?\}|(?<!\$)\$EXPORTS_APP_DATA_DIR\b/g, "${APP_DATA_DIR}/data")
      .replace(/\$\{EXPORTS_APP_DIR(?::-[^}]*)?\}|(?<!\$)\$EXPORTS_APP_DIR\b/g, "${APP_DATA_DIR}/data")
      .replace(/\$\{EXPORTS_DATA_ROOT(?::-[^}]*)?\}|(?<!\$)\$EXPORTS_DATA_ROOT\b/g, "${APP_DATA_DIR}/data")
      .replace(/\$\{EXPORTS_TOR_DATA_DIR(?::-[^}]*)?\}|(?<!\$)\$EXPORTS_TOR_DATA_DIR\b/g, "${APP_DATA_DIR}/data/tor")
      .replace(/\$\{TOR_DATA_DIR(?::-[^}]*)?\}|(?<!\$)\$TOR_DATA_DIR\b/g, "${APP_DATA_DIR}/data/tor")
      .replace(/\$\{DEVICE_DOMAIN_NAME(?::-[^}]*)?\}|(?<!\$)\$DEVICE_DOMAIN_NAME\b/g, "${APP_DOMAIN}")
      .replace(/\$\{DEVICE_HOSTNAME(?::-[^}]*)?\}|(?<!\$)\$DEVICE_HOSTNAME\b/g, "${LOCAL_DOMAIN}")
      .replace(/\b(?:umbrel|admin)@umbrel\.local\b/gi, "admin@tipi.local")
      .replace(/(?<!@)\bumbrel\.local\b/g, "${LOCAL_DOMAIN}")
      .replace(/\$\{APP_HIDDEN_SERVICE(?::-[^}]*)?\}|(?<!\$)\$APP_HIDDEN_SERVICE\b/g, "${APP_DOMAIN}")
      .replace(/\$\{APP_PROXY_PORT(?::-[^}]*)?\}|(?<!\$)\$APP_PROXY_PORT\b/g, String(allocatedPort))
      .replace(
        /\$\{APP_[A-Za-z0-9_]+_LOCAL_URLS(?::-[^}]*)?\}|(?<!\$)\$APP_[A-Za-z0-9_]+_LOCAL_URLS\b/g,
        "http://${INTERNAL_IP}:${APP_PORT}",
      )
      .replace(/\$\{ips_with_port(?::-[^}]*)?\}|(?<!\$)\$ips_with_port\b/g, "http://${INTERNAL_IP}:${APP_PORT}")
      .replace(/\$\{local_urls(?::-[^}]*)?\}|(?<!\$)\$local_urls\b/g, "http://${INTERNAL_IP}:${APP_PORT}")
      .replace(/\$\{NETWORK_IP(?::-[^}]*)?\}|(?<!\$)\$NETWORK_IP\b/g, "${INTERNAL_IP}")
      .replace(
        /\$\{APP_[A-Za-z0-9_]+_LOCAL_IPS(?::-[^}]*)?\}|(?<!\$)\$APP_[A-Za-z0-9_]+_LOCAL_IPS\b/g,
        "${INTERNAL_IP}",
      )
      .replace(/\$\{local_ips(?::-[^}]*)?\}|(?<!\$)\$local_ips\b/g, "${INTERNAL_IP}");
    if (appVersion) {
      out = out.replace(/\$\{APP_VERSION(?::-[^}]*)?\}|(?<!\$)\$APP_VERSION\b/g, appVersion);
    }

    // 4b. Replace user-facing capitalized "Umbrel" / "umbrelOS" branding in non-image, non-URL strings
    // (e.g. LNBITS_SITE_TITLE, POOL_IDENTIFIER, POOL_SIGNATURE, init log messages) while keeping
    // lowercase/uppercase container protocol flags (TARGET=umbrel, DEP_ENV=UMBREL, HOST_OS=umbrel) intact.
    if (!opts?.isImageRef && /umbrel/i.test(out)) {
      out = out
        .split(/(https?:\/\/[^\s"'<>)\]]+)/g)
        .map((part, idx) => {
          if (idx % 2 === 1) return part;
          return part
            .replace(/\b(?:umbrelOS|umbrel\s*os)\b/gi, "Runtipi")
            .replace(/(?<![A-Za-z0-9])Umbrel('s)?(?![A-Za-z0-9])/g, (_m, suffix) => (suffix ? "Runtipi's" : "Runtipi"));
        })
        .join("");
    }

    // 5. Inspect any remaining ${VAR} or $VAR references (supporting balanced nested ${VAR:-${INNER}})
    out = replaceEnvExpressions(out, (varName, fallback) => {
      if (RUNTIPI_BUILTIN_ENV_VARS.has(varName)) {
        return fallback !== undefined ? `\${${varName}:-${transformString(fallback)}}` : `\${${varName}}`;
      }

      if (varName === "APP_PASSWORD") {
        ensureFormField({
          type: "random",
          label: `${appName} password`,
          min: 32,
          env_variable: "APP_PASSWORD",
        });
        return "${APP_PASSWORD}";
      }

      if (varName === "APP_SEED") {
        ensureFormField({
          type: "random",
          label: `${appName} seed`,
          min: 64,
          encoding: "hex",
          env_variable: "APP_SEED",
        });
        return "${APP_SEED}";
      }

      if (formFieldVars.has(varName)) {
        return `\${${varName}}`;
      }

      const contractField = createFormFieldFromContract(varName);
      if (contractField) {
        if (
          varName.startsWith("APP_BITCOIN_") ||
          varName.startsWith("APP_LIGHTNING_") ||
          varName.startsWith("APP_CORE_LIGHTNING_") ||
          varName.startsWith("APP_ELECTRS_") ||
          varName.startsWith("APP_FULCRUM_") ||
          varName.startsWith("APP_MEMPOOL_") ||
          varName.startsWith("APP_NEXTCLOUD_")
        ) {
          usesExternalContract = true;
        }
        ensureFormField(contractField);
        return `\${${varName}}`;
      }

      const inferredSpec = dependencyContracts?.[varName];
      if (inferredSpec) {
        usesExternalContract = true;
        ensureFormField(createFormFieldFromSpec(varName, inferredSpec));
        return `\${${varName}}`;
      }

      // If fallback was explicitly declared in compose: ${VAR:-value}
      const cleanFallback = fallback !== undefined ? transformString(fallback.trim()) : undefined;

      if (cleanFallback !== undefined) {
        ensureFormField({
          type: "text",
          label: `${appName} ${varName.toLowerCase().replace(/_/g, " ")}`,
          required: false,
          default: cleanFallback,
          env_variable: varName,
        });
      } else if (/(?:PASSWORD|_PASS$|^PASS_|SECRET|KEY|TOKEN|SALT|HASH)/i.test(varName)) {
        ensureFormField({
          type: "random",
          label: `${appName} ${varName.toLowerCase().replace(/_/g, " ")}`,
          min: 32,
          env_variable: varName,
        });
      } else {
        ensureFormField({
          type: "text",
          label: `${appName} ${varName.toLowerCase().replace(/_/g, " ")}`,
          required: false,
          default: "default",
          env_variable: varName,
        });
      }
      return `\${${varName}}`;
    });

    return out;
  }

  let detectedUid: number | undefined;
  let detectedGid: number | undefined;
  let mainImageTag = "latest";

  // Pre-scan which kept services have valid healthchecks
  const servicesWithHealthcheck = new Set<string>();
  for (const origKey of keptServiceKeys) {
    const hc = rawServices[origKey]?.healthcheck;
    if (hc && typeof hc === "object" && !hc.disable && hc.test) {
      const testStr = Array.isArray(hc.test) ? hc.test.join(" ") : String(hc.test);
      if (!testStr.includes("/curl") && !(appId === "wanderer" && origKey === "db")) {
        servicesWithHealthcheck.add(serviceRenameMap[origKey]);
      }
    }
  }
  if (appId === "adventurelog" && keptServiceKeys.includes("db")) {
    servicesWithHealthcheck.add("adventurelog-db");
  }

  const transpiledServices: Array<Record<string, any>> = [];
  const usedTcpHostPorts = new Set<number>([allocatedPort]);
  const usedUdpHostPorts = new Set<number>();

  for (const origKey of keptServiceKeys) {
    const raw = rawServices[origKey];
    const finalName = serviceRenameMap[origKey];
    const isMain = origKey === mainOrigKey;

    const cleanImage = transformString(stripImageDigest(String(raw.image)), { isImageRef: true });
    if (isMain) {
      mainImageTag = extractImageVersionTag(cleanImage);
    }

    const svc: Record<string, any> = {
      name: finalName,
      image: cleanImage,
    };

    if (isMain) {
      svc.isMain = true;
      svc.internalPort = internalPort;
    }

    if (usesExternalContract) {
      svc.addToMainNetwork = true;
    }

    if (typeof raw.network_mode === "string" && raw.network_mode === "host" && !isMain) {
      svc.networkMode = "host";
    }

    if (raw.user !== undefined && !isDatabaseImage(raw.image || "") && appId !== "airtrail") {
      const userStr = String(raw.user)
        .trim()
        .replace(/^['"]|['"]$/g, "");
      if (userStr === "1000:1000") {
        svc.user = "${APP_CONTAINER_USER:-1000:1000}";
        detectedUid = 1000;
        detectedGid = 1000;
        ensureFormField(CONTAINER_USER_FORM_FIELD);
      } else {
        svc.user = userStr;
      }
    }

    if (typeof raw.hostname === "string" && raw.hostname.trim()) {
      let h = transformString(raw.hostname.trim());
      // Container hostnames must follow RFC 1123 and cannot contain ports (e.g. ":8929")
      if (h.includes(":")) {
        h = h.replace(/:\d+$/, "");
        if (h.includes(":")) {
          h = h.split(":")[0];
        }
      }
      svc.hostname = h.trim() || finalName;
    }
    if (appId === "gitlab") {
      svc.hostname = "gitlab";
    }

    if (typeof raw.working_dir === "string" && raw.working_dir.trim()) {
      svc.workingDir = transformString(raw.working_dir.trim());
    }

    if (typeof raw.shm_size === "string" && raw.shm_size.trim()) {
      svc.shmSize = raw.shm_size.trim();
    }

    if (typeof raw.privileged === "boolean") {
      svc.privileged = raw.privileged;
    }

    if (typeof raw.tty === "boolean") {
      svc.tty = raw.tty;
    }

    if (typeof raw.stdin_open === "boolean") {
      svc.stdinOpen = raw.stdin_open;
    }

    const hasTmpfs =
      (Array.isArray(raw.tmpfs) && raw.tmpfs.length > 0) ||
      (typeof raw.tmpfs === "string" && raw.tmpfs.trim().length > 0);
    if (typeof raw.read_only === "boolean" && !(raw.read_only && hasTmpfs)) {
      svc.readOnly = raw.read_only;
    }

    if (typeof raw.stop_signal === "string" && raw.stop_signal.trim()) {
      svc.stopSignal = raw.stop_signal.trim();
    }

    if (typeof raw.stop_grace_period === "string" && raw.stop_grace_period.trim()) {
      svc.stopGracePeriod = raw.stop_grace_period.trim();
    }

    if (typeof raw.pid === "string" && raw.pid.trim()) {
      svc.pid = raw.pid.trim();
    }

    // Command & Entrypoint
    if (typeof raw.command === "string" && raw.command.trim()) {
      svc.command = transformString(raw.command.trim());
    } else if (Array.isArray(raw.command) && raw.command.length > 0) {
      svc.command = raw.command.map((c: any) => transformString(String(c)));
    }

    if (typeof raw.entrypoint === "string" && raw.entrypoint.trim()) {
      svc.entrypoint = transformString(raw.entrypoint.trim());
    } else if (Array.isArray(raw.entrypoint)) {
      svc.entrypoint = raw.entrypoint.map((e: any) => transformString(String(e)));
    }

    // Environment (including merging any declarative *.template env_file if present in Umbrel package)
    const envFileEntries = loadEnvFileTemplateEntries(raw.env_file, umbrelAppDir);
    const rawEnvEntries = parseEnvToMap(raw.environment);
    const explicitEnvKeys = new Set(rawEnvEntries.map((e) => e.key));
    const envEntries: Array<{ key: string; value: string | number | boolean }> = [
      ...envFileEntries.filter((e) => !explicitEnvKeys.has(e.key)),
      ...rawEnvEntries,
    ];
    let transformedEnv: Array<{ key: string; value: string | number | boolean }> = [];
    for (const entry of envEntries) {
      if (typeof entry.value === "number" || typeof entry.value === "boolean") {
        transformedEnv.push(entry);
      } else {
        let rawVal = entry.value;
        const trimmed = rawVal.trim();
        // Convert hardcoded Umbrel admin emails and configurable login accounts into Runtipi form_fields
        if (entry.key === "SUPER_ADMINS" && HARDCODED_UMBRELLOCAL_EMAIL_RE.test(trimmed)) {
          ensureFormField({
            type: "text",
            label: `${appName} Super Admin Emails`,
            hint: "Comma-separated email address(es) granted super-admin (/admin) access. Does not create a user account automatically.",
            required: false,
            default: "admin@tipi.local",
            env_variable: entry.key,
          });
          rawVal = `\${${entry.key}}`;
        } else if (
          HARDCODED_UMBRELLOCAL_EMAIL_RE.test(trimmed) ||
          (hasAppPassword && ADMIN_EMAIL_ENV_VARS.has(entry.key) && trimmed.length > 0 && !trimmed.includes("$"))
        ) {
          const defaultEmail = DEFAULT_ADMIN_EMAIL;
          ensureFormField({
            type: "email",
            label: `${appName} Admin Email`,
            required: false,
            default: defaultEmail,
            env_variable: entry.key,
          });
          transformedEnv.push({
            key: entry.key,
            value: `\${${entry.key}:-${defaultEmail}}`,
          });
          continue;
        } else if (
          hasAppPassword &&
          ((ADMIN_USERNAME_ENV_VARS.has(entry.key) && trimmed.length > 0 && !trimmed.includes("$")) ||
            (appId === "influxdb" && entry.key === "INFLUXDB_USERNAME" && !trimmed.includes("$")))
        ) {
          const targetVar =
            appId === "influxdb" && entry.key === "INFLUXDB_USERNAME" ? "INFLUXDB_ADMIN_USER" : entry.key;
          const defaultUsername = DEFAULT_ADMIN_USERNAME;
          ensureFormField({
            type: "text",
            label: `${appName} Admin Username`,
            required: false,
            default: defaultUsername,
            env_variable: targetVar,
          });
          rawVal = `\${${targetVar}:-${defaultUsername}}`;
        } else if (
          (entry.key === "ENCRYPTION_KEY" || entry.key.endsWith("_ENCRYPTION_KEY")) &&
          (trimmed === "${APP_PASSWORD}" || trimmed === "$APP_PASSWORD")
        ) {
          ensureFormField({
            type: "random",
            label: `${appName} encryption key`,
            min: 32,
            env_variable: "APP_ENCRYPTION_KEY",
          });
          transformedEnv.push({ key: entry.key, value: "${APP_ENCRYPTION_KEY:-${APP_PASSWORD}}" });
          continue;
        } else if (
          (entry.key === "FRIGATE_RTSP_PASSWORD" ||
            entry.key.endsWith("_RTSP_PASSWORD") ||
            entry.key === "RTSP_PASSWORD") &&
          (trimmed === "${APP_PASSWORD}" || trimmed === "$APP_PASSWORD")
        ) {
          ensureFormField({
            type: "random",
            label: `${appName} RTSP password`,
            hint: "Password used for RTSP camera stream authentication. Web UI admin password is generated in container console/logs.",
            min: 32,
            env_variable: "APP_RTSP_PASSWORD",
          });
          transformedEnv.push({ key: entry.key, value: "${APP_RTSP_PASSWORD:-${APP_PASSWORD}}" });
          continue;
        } else if (
          (entry.key === "JWT_SECRET_KEY" ||
            entry.key === "JWT_SECRET" ||
            entry.key.endsWith("_JWT_SECRET") ||
            entry.key.endsWith("_JWT_SECRET_KEY")) &&
          (trimmed === "${APP_PASSWORD}" || trimmed === "$APP_PASSWORD")
        ) {
          ensureFormField({
            type: "random",
            label: `${appName} JWT secret`,
            min: 32,
            env_variable: "APP_JWT_SECRET",
          });
          transformedEnv.push({ key: entry.key, value: "${APP_JWT_SECRET:-${APP_PASSWORD}}" });
          continue;
        } else if (
          (entry.key === "SECRET_KEY" || entry.key.endsWith("_SECRET_KEY")) &&
          (trimmed === "${APP_PASSWORD}" || trimmed === "$APP_PASSWORD")
        ) {
          ensureFormField({
            type: "random",
            label: `${appName} secret key`,
            min: 32,
            env_variable: "APP_SECRET_KEY",
          });
          transformedEnv.push({ key: entry.key, value: "${APP_SECRET_KEY:-${APP_PASSWORD}}" });
          continue;
        } else if (
          /^(?:ALLOWED_HOSTS|TRUSTED_HOSTS|.*_(?:ALLOWED_HOSTS|ALLOWED_HOSTNAMES|TRUSTED_HOSTS|TRUSTED_DOMAINS))$/i.test(
            entry.key,
          ) &&
          (trimmed.includes("${local_ips}") ||
            trimmed.includes("$local_ips") ||
            trimmed.includes("LOCAL_IPS") ||
            trimmed.includes("DEVICE_HOSTNAME") ||
            trimmed.includes("APP_DOMAIN"))
        ) {
          const defaultHosts =
            "${APP_DOMAIN},${LOCAL_DOMAIN},${APP_HOST:-${INTERNAL_IP}},${INTERNAL_IP},localhost,${APP_DOMAIN}:${APP_PORT},${LOCAL_DOMAIN}:${APP_PORT},${INTERNAL_IP}:${APP_PORT}";
          const formVar =
            entry.key === "PAPERCLIP_ALLOWED_HOSTNAMES"
              ? "APP_ALLOWED_HOSTNAMES"
              : entry.key === "TRUSTED_HOSTS"
                ? "APP_TRUSTED_HOSTS"
                : "APP_ALLOWED_HOSTS";
          ensureFormField({
            type: "text",
            label: "Allowed Hosts",
            hint: "Allowed hosts. Enter * to allow all.",
            required: false,
            default: defaultHosts,
            env_variable: formVar,
          });
          transformedEnv.push({ key: entry.key, value: `\${${formVar}:-${defaultHosts}}` });
          continue;
        } else if (
          // Only rewrite bare service or container name if the env variable key explicitly represents a host, IP, seed, address, or server
          /^(?:HOST|PGHOST|.*_(?:HOST|IP|SEEDS|ADDR|SERVER))$/i.test(entry.key) &&
          (containerNameMap[trimmed] || (serviceRenameMap[trimmed] && serviceRenameMap[trimmed] !== trimmed))
        ) {
          rawVal = containerNameMap[trimmed] || serviceRenameMap[trimmed];
        }
        let val = transformString(rawVal).trim();
        if ((entry.key === "IMAGE" || entry.key.endsWith("_IMAGE")) && val.includes("@sha256:")) {
          val = stripImageDigest(val);
        } else if (entry.key.endsWith("_IMAGES") && val.includes("@sha256:")) {
          val = val
            .split(",")
            .map((img) => (img.includes("@sha256:") ? stripImageDigest(img) : img.trim()))
            .join(",");
        }
        if (
          val.includes(",") &&
          /(?:ORIGIN|ORIGINS|ALLOWED_HOSTS|TRUSTED_HOSTS|TRUSTED_DOMAINS|LOCAL_URLS)/i.test(entry.key) &&
          !val.includes("'") &&
          !val.startsWith("[") &&
          !val.startsWith("{")
        ) {
          const seen = new Set<string>();
          const deduped: string[] = [];
          for (const part of val.split(",")) {
            const item = part.trim();
            if (item && !seen.has(item)) {
              seen.add(item);
              deduped.push(item);
            }
          }
          if (deduped.length > 0) {
            val = deduped.join(",");
          }
        }
        // Schema rule: string env value must have minLength: 1
        if (val.length > 0) {
          transformedEnv.push({ key: entry.key, value: val });
        }
      }
    }
    if (appId === "pocketbase" && isMain) {
      ensureFormField({
        type: "email",
        label: `${appName} Admin Email`,
        required: false,
        default: DEFAULT_ADMIN_EMAIL,
        env_variable: "PB_ADMIN_EMAIL",
      });
      ensureFormField({
        type: "password",
        label: `${appName} Admin Password`,
        required: false,
        env_variable: "APP_PASSWORD",
      });
      transformedEnv.push({ key: "PB_ADMIN_EMAIL", value: "${PB_ADMIN_EMAIL:-tipi@tipi.local}" });
      transformedEnv.push({ key: "APP_PASSWORD", value: "${APP_PASSWORD:-${APP_PASSWORD_AUTO}}" });
    }
    if (appId === "adventurelog" && origKey === "db") {
      const hasPgData = transformedEnv.some((e) => e.key === "PGDATA");
      if (!hasPgData) {
        transformedEnv.push({ key: "PGDATA", value: "/var/lib/postgresql/data/pgdata" });
      }
    }
    if (appId === "bffless" && isMain) {
      const hasBackendHost = transformedEnv.some((e) => e.key === "BACKEND_HOST");
      if (!hasBackendHost) {
        transformedEnv.push({ key: "BACKEND_HOST", value: "backend" });
      }
    }
    if (appId === "home-assistant-fusion-ui" && isMain) {
      ensureFormField({
        type: "text",
        label: "Home Assistant URL",
        hint: "URL of your Home Assistant instance. Use http://homeassistant-1:8123 if running on the same host.",
        required: false,
        default: "http://homeassistant-1:8123",
        env_variable: "HASS_URL",
      });
      const hassIdx = transformedEnv.findIndex((e) => e.key === "HASS_URL");
      if (hassIdx >= 0) {
        transformedEnv[hassIdx].value = "${HASS_URL:-http://homeassistant-1:8123}";
      } else {
        transformedEnv.push({ key: "HASS_URL", value: "${HASS_URL:-http://homeassistant-1:8123}" });
      }
    }
    if (appId === "gitlab" && isMain) {
      transformedEnv = transformedEnv.filter((e) => e.key !== "PUID" && e.key !== "PGID");
      const omnibusIdx = transformedEnv.findIndex((e) => e.key === "GITLAB_OMNIBUS_CONFIG");
      const omnibusConfig = [
        "external_url '${APP_PROTOCOL:-http}://${APP_DOMAIN}'",
        "gitlab_rails['initial_root_password'] = '${APP_PASSWORD}'",
        "gitlab_rails['gitlab_shell_ssh_port'] = 2424",
        "gitlab_rails['nginx']['listen_port'] = 8929",
        "gitlab_rails['nginx']['listen_https'] = false",
      ].join("\n");
      if (omnibusIdx >= 0) {
        transformedEnv[omnibusIdx].value = omnibusConfig;
      } else {
        transformedEnv.push({ key: "GITLAB_OMNIBUS_CONFIG", value: omnibusConfig });
      }
    }
    if (transformedEnv.length > 0) {
      svc.environment = transformedEnv;
    }

    // Volumes
    if (Array.isArray(raw.volumes) && raw.volumes.length > 0) {
      const parsedVolumes: Array<Record<string, any>> = [];
      for (const vol of raw.volumes) {
        if (typeof vol !== "string") continue;
        const transformedVol = transformString(vol);
        const parts = splitVolumeSpec(transformedVol);
        if (parts.length < 2) continue;

        let hostPath = parts[0].trim();
        const containerPath = parts[1].trim();
        const modeRaw = parts.slice(2).join(":").trim();

        if (!hostPath || !containerPath) continue;

        // Normalize ${APP_DATA_DIR}/<subpath> -> ${APP_DATA_DIR}/data/<subpath> (preserving sibling ../ paths)
        if (
          hostPath.startsWith("${APP_DATA_DIR}/") &&
          !hostPath.startsWith("${APP_DATA_DIR}/data/") &&
          !hostPath.startsWith("${APP_DATA_DIR}/../") &&
          hostPath !== "${APP_DATA_DIR}/data"
        ) {
          const rest = hostPath.slice("${APP_DATA_DIR}/".length);
          hostPath = `\${APP_DATA_DIR}/data/${rest}`;
        } else if (hostPath === "${APP_DATA_DIR}") {
          hostPath = "${APP_DATA_DIR}/data";
        }

        const volObj: Record<string, any> = {
          hostPath,
          containerPath,
        };

        if (modeRaw) {
          const flags = modeRaw.split(",").map((f) => f.trim());
          if (flags.includes("ro")) volObj.readOnly = true;
          if (flags.includes("z")) volObj.shared = true;
          else if (flags.includes("Z")) volObj.private = true;
          const prop = flags.find((f) => ["rprivate", "private", "rshared", "shared", "rslave", "slave"].includes(f));
          if (prop) {
            volObj.bind = { propagation: prop };
          }
        }

        parsedVolumes.push(volObj);
      }
      if (parsedVolumes.length > 0) {
        svc.volumes = parsedVolumes;
      }
    }

    // Extra Ports (addPorts)
    if (Array.isArray(raw.ports) && raw.ports.length > 0) {
      const addPorts: Array<Record<string, any>> = [];
      for (const p of raw.ports) {
        const pStr = transformString(String(p)).trim();
        let proto = "tcp";
        let cleanPort = pStr;
        if (cleanPort.endsWith("/udp")) {
          proto = "udp";
          cleanPort = cleanPort.slice(0, -4);
        } else if (cleanPort.endsWith("/tcp")) {
          proto = "tcp";
          cleanPort = cleanPort.slice(0, -4);
        }

        const segments = cleanPort.split(":");
        if (segments.length < 2) continue;
        const cPortStr = segments[segments.length - 1];
        const hPortStr = segments[segments.length - 2];

        const hostPort = Number.parseInt(hPortStr, 10);
        const containerPort = Number.parseInt(cPortStr, 10);

        if (
          !Number.isInteger(hostPort) ||
          !Number.isInteger(containerPort) ||
          hostPort <= 0 ||
          hostPort > 65535 ||
          containerPort <= 0 ||
          containerPort > 65535
        ) {
          continue;
        }

        // Skip if this is already the main web port
        if (isMain && (hostPort === manifestPort || hostPort === allocatedPort || containerPort === internalPort)) {
          continue;
        }
        const targetPortSet = proto === "udp" ? usedUdpHostPorts : usedTcpHostPorts;
        if (targetPortSet.has(hostPort)) {
          continue;
        }
        targetPortSet.add(hostPort);

        addPorts.push({
          hostPort,
          containerPort,
          ...(proto === "udp" ? { udp: true, tcp: false } : { tcp: true }),
        });
      }
      if (addPorts.length > 0) {
        svc.addPorts = addPorts;
      }
    }

    // HealthCheck
    if (raw.healthcheck && typeof raw.healthcheck === "object" && !raw.healthcheck.disable && raw.healthcheck.test) {
      let testStr = "";
      if (typeof raw.healthcheck.test === "string") {
        testStr = transformString(raw.healthcheck.test.trim());
      } else if (Array.isArray(raw.healthcheck.test)) {
        const arr = raw.healthcheck.test.map((x: any) => String(x));
        if (arr[0] === "CMD-SHELL") {
          testStr = transformString(arr.slice(1).join(" ").trim());
        } else if (arr[0] === "CMD") {
          const quotedArgs = arr.slice(1).map((part: string) => {
            const transformed = transformString(part);
            if (transformed === "" || /[^A-Za-z0-9_./:=?@%+,^~-]/.test(transformed)) {
              return `'${transformed.replace(/'/g, "'\\''")}'`;
            }
            return transformed;
          });
          testStr = quotedArgs.join(" ").trim();
        } else if (arr[0] === "NONE") {
          testStr = "";
        } else {
          testStr = transformString(arr.join(" ").trim());
        }
      }

      if (testStr) {
        if (!testStr.includes("/curl") && !(appId === "wanderer" && origKey === "db")) {
          const hcObj: Record<string, any> = { test: testStr };
          if (typeof raw.healthcheck.interval === "string") hcObj.interval = raw.healthcheck.interval;
          if (typeof raw.healthcheck.timeout === "string") hcObj.timeout = raw.healthcheck.timeout;
          if (typeof raw.healthcheck.retries === "number") hcObj.retries = raw.healthcheck.retries;
          if (typeof raw.healthcheck.start_period === "string") hcObj.startPeriod = raw.healthcheck.start_period;
          if (typeof raw.healthcheck.start_interval === "string") hcObj.startInterval = raw.healthcheck.start_interval;
          svc.healthCheck = hcObj;
        }
      }
    } else if (appId === "adventurelog" && origKey === "db") {
      svc.healthCheck = {
        test: "pg_isready -U adventure -d database",
        interval: "5s",
        timeout: "5s",
        retries: 10,
        startPeriod: "10s",
      };
    }

    // DependsOn
    if (Array.isArray(raw.depends_on)) {
      const mappedDeps = raw.depends_on
        .map((d: any) => serviceRenameMap[String(d)])
        .filter((d: string | undefined): d is string => Boolean(d) && d !== finalName);
      if (mappedDeps.length > 0) {
        svc.dependsOn = Array.from(new Set(mappedDeps));
      }
    } else if (raw.depends_on && typeof raw.depends_on === "object") {
      const depMap: Record<
        string,
        { condition: "service_healthy" | "service_started" | "service_completed_successfully" }
      > = {};
      for (const [depOrig, depCfg] of Object.entries(raw.depends_on)) {
        const mappedDep = serviceRenameMap[depOrig];
        if (!mappedDep || mappedDep === finalName) continue;
        let cond: "service_healthy" | "service_started" | "service_completed_successfully" = "service_started";
        const rawCond = (depCfg as any)?.condition;
        if (
          rawCond === "service_healthy" ||
          rawCond === "service_started" ||
          rawCond === "service_completed_successfully"
        ) {
          cond = rawCond;
        }
        if (cond === "service_healthy" && !servicesWithHealthcheck.has(mappedDep)) {
          cond = "service_started";
        }
        depMap[mappedDep] = { condition: cond };
      }
      if (Object.keys(depMap).length > 0) {
        svc.dependsOn = depMap;
      }
    }
    if (appId === "adventurelog" && origKey === "server") {
      svc.dependsOn = {
        "adventurelog-db": { condition: "service_healthy" },
      };
    }

    // Capabilities, security_opt, devices, extra_hosts, dns
    if (Array.isArray(raw.cap_add) && raw.cap_add.length > 0) {
      svc.capAdd = raw.cap_add.map((c: any) => String(c));
    }
    if (Array.isArray(raw.cap_drop) && raw.cap_drop.length > 0) {
      svc.capDrop = raw.cap_drop.map((c: any) => String(c));
    }
    if (Array.isArray(raw.security_opt) && raw.security_opt.length > 0) {
      svc.securityOpt = raw.security_opt.map((s: any) => String(s));
    }
    if (Array.isArray(raw.devices) && raw.devices.length > 0) {
      svc.devices = raw.devices.map((d: any) => transformString(String(d)));
    }
    if (Array.isArray(raw.extra_hosts) && raw.extra_hosts.length > 0) {
      const hostSet = new Set<string>();
      for (const h of raw.extra_hosts) {
        const transformed = transformString(String(h));
        if (transformed.includes("MACHINE_IP") || transformed.startsWith("${APP_DOMAIN}:")) {
          hostSet.add("host.docker.internal:host-gateway");
        } else {
          hostSet.add(transformed);
        }
      }
      svc.extraHosts = Array.from(hostSet);
    }
    if (typeof raw.dns === "string" && raw.dns.trim()) {
      svc.dns = raw.dns.trim();
    } else if (Array.isArray(raw.dns) && raw.dns.length > 0) {
      svc.dns = raw.dns.map((d: any) => String(d));
    }

    // Sysctls (must be numeric values in Runtipi schema)
    if (raw.sysctls && typeof raw.sysctls === "object" && !Array.isArray(raw.sysctls)) {
      const sysctlsObj: Record<string, number> = {};
      for (const [k, v] of Object.entries(raw.sysctls)) {
        const num = Number(v);
        if (Number.isFinite(num)) {
          sysctlsObj[k] = num;
        }
      }
      if (Object.keys(sysctlsObj).length > 0) {
        svc.sysctls = sysctlsObj;
      }
    } else if (Array.isArray(raw.sysctls)) {
      const sysctlsObj: Record<string, number> = {};
      for (const item of raw.sysctls) {
        const [k, v] = String(item).split("=");
        const num = Number(v);
        if (k && Number.isFinite(num)) {
          sysctlsObj[k.trim()] = num;
        }
      }
      if (Object.keys(sysctlsObj).length > 0) {
        svc.sysctls = sysctlsObj;
      }
    }

    // ulimits (e.g. nofile, nproc, core, memlock)
    if (raw.ulimits && typeof raw.ulimits === "object") {
      const ulimitsObj: Record<string, any> = {};
      for (const [k, v] of Object.entries(raw.ulimits)) {
        if (typeof v === "number") {
          ulimitsObj[k] = v;
        } else if (v && typeof v === "object") {
          const soft = Number((v as any).soft);
          const hard = Number((v as any).hard);
          if (Number.isFinite(soft) && Number.isFinite(hard)) {
            ulimitsObj[k] = { soft, hard };
          }
        }
      }
      if (Object.keys(ulimitsObj).length > 0) {
        svc.ulimits = ulimitsObj;
      }
    }

    const appOverride = APP_OVERRIDES[appId];
    if (appOverride?.modifyService) {
      appOverride.modifyService(finalName, svc, origKey);
    }

    transpiledServices.push(svc);
  }

  // Ensure main service is first in services list
  transpiledServices.sort((a, b) => (a.isMain ? -1 : b.isMain ? 1 : 0));

  // If a sidecar uses host networking while the main proxy service uses bridge networking,
  // rewrite 127.0.0.1:<port> loopback targets to host.docker.internal:<port> and expose host-gateway
  const hasHostNetworkSidecar = transpiledServices.some((s) => !s.isMain && s.networkMode === "host");
  if (hasHostNetworkSidecar) {
    for (const s of transpiledServices) {
      if (!s.isMain || s.networkMode === "host") continue;
      let rewroteLoopback = false;
      if (typeof s.command === "string") {
        const nextCmd = s.command.replace(/\b127\.0\.0\.1:(\d+)\b/g, "host.docker.internal:$1");
        if (nextCmd !== s.command) {
          s.command = nextCmd;
          rewroteLoopback = true;
        }
      } else if (Array.isArray(s.command)) {
        s.command = s.command.map((c: string) => {
          const next = c.replace(/\b127\.0\.0\.1:(\d+)\b/g, "host.docker.internal:$1");
          if (next !== c) rewroteLoopback = true;
          return next;
        });
      }
      if (Array.isArray(s.environment)) {
        for (const envEntry of s.environment) {
          if (typeof envEntry.value === "string") {
            const nextVal = envEntry.value.replace(/\b127\.0\.0\.1:(\d+)\b/g, "host.docker.internal:$1");
            if (nextVal !== envEntry.value) {
              envEntry.value = nextVal;
              rewroteLoopback = true;
            }
          }
        }
      }
      if (rewroteLoopback) {
        const hosts = Array.isArray(s.extraHosts) ? [...s.extraHosts] : [];
        if (!hosts.includes("host.docker.internal:host-gateway")) {
          hosts.push("host.docker.internal:host-gateway");
        }
        s.extraHosts = hosts;
      }
    }
  }

  // Deduplicate environment keys per service (last write / override wins, preserving insertion order)
  for (const s of transpiledServices) {
    if (!Array.isArray(s.environment) || s.environment.length <= 1) continue;
    const byKey = new Map<string, { key: string; value: any }>();
    for (const entry of s.environment) {
      if (entry?.key) {
        byKey.set(entry.key, entry);
      }
    }
    s.environment = Array.from(byKey.values());
  }

  // If usesExternalContract became true during string scanning, mark main service addToMainNetwork: true
  if (usesExternalContract && transpiledServices[0]) {
    transpiledServices[0].addToMainNetwork = true;
  }

  // Ensure non-root storage/database containers (e.g. pgsty/silo, timescale/timescaledb-ha, elasticsearch, baked-in UID 1000 apps) have 1000:1000 ownership on mounted directories
  const NON_ROOT_STORAGE_IMAGE_RE =
    /(?:^|\/)(?:pgsty\/silo|timescale\/timescaledb-ha|elasticsearch|elastic\/elasticsearch|elastic\/kibana|block\/buzz|endurain-project\/endurain|satsale\/satsale|cryptoadvance\/specter-desktop|vulpemventures\/oceand|tdex-network\/tdexd|ibz\/usocial|aivm23\/valorgrid)(?::|$)/i;
  const EXTENSIONLESS_CONFIG_NAMES = new Set(["torrc", "Caddyfile", "Dockerfile", "Procfile"]);
  const hasExistingInit = transpiledServices.some(
    (s) =>
      typeof s.name === "string" && (s.name.includes("init") || s.name.includes("certs-generator")) && s.user === "0:0",
  );
  if (!hasExistingInit) {
    const initHostPaths: Array<{ hostPath: string; targetPath: string; uidExpr: string }> = [];
    const hostPathIndex = new Map<string, number>();
    const targetServicesForInit: Array<Record<string, any>> = [];

    for (const svc of transpiledServices) {
      if (!Array.isArray(svc.volumes) || svc.volumes.length === 0) continue;

      const userStr = typeof svc.user === "string" ? svc.user.trim() : "";
      const isAppContainerUser = userStr === "${APP_CONTAINER_USER:-1000:1000}";
      const numericUserMatch = userStr.match(/^(\d+)(?::(\d+))?$/);
      const isNonZeroNumericUser = numericUserMatch !== null && Number.parseInt(numericUserMatch[1], 10) > 0;
      const isNonRootImage = NON_ROOT_STORAGE_IMAGE_RE.test(String(svc.image || ""));

      if (!isAppContainerUser && !isNonRootImage && !isNonZeroNumericUser) continue;

      const uidExpr = isAppContainerUser
        ? "${APP_CONTAINER_USER:-1000:1000}"
        : isNonZeroNumericUser
          ? userStr
          : "1000:1000";

      let matchedDirForSvc = false;
      for (const vol of svc.volumes) {
        if (!vol || vol.readOnly) continue;
        const hp = String(vol.hostPath || "").trim();
        if (hp !== "${APP_DATA_DIR}/data" && !hp.startsWith("${APP_DATA_DIR}/data/")) continue;
        const base = hp.split("/").pop() || "";
        if (
          !base ||
          base.startsWith(".") ||
          EXTENSIONLESS_CONFIG_NAMES.has(base) ||
          /\.(conf|cfg|ya?ml|json|toml|sh|txt|key|crt|pem|env|ini|sql|xml|properties|db|sqlite|sqlite3|lock|sock|pid|log|js|ts|css|html|csv|tsv|dat|bin)$/i.test(
            base,
          )
        ) {
          continue;
        }
        matchedDirForSvc = true;
        if (!hostPathIndex.has(hp)) {
          hostPathIndex.set(hp, initHostPaths.length);
          initHostPaths.push({ hostPath: hp, targetPath: `/target-${initHostPaths.length}`, uidExpr });
        }
      }
      if (matchedDirForSvc) {
        targetServicesForInit.push(svc);
      }
    }

    if (initHostPaths.length > 0) {
      const initName = `${appId}-init-permissions`;
      const chownCmds = initHostPaths.map(
        (m) =>
          `mkdir -p ${m.targetPath} && ([ "$$(stat -c '%u' ${m.targetPath} 2>/dev/null)" = "$$(echo ${m.uidExpr} | cut -d: -f1)" ] || chown -R ${m.uidExpr} ${m.targetPath})`,
      );
      transpiledServices.push({
        name: initName,
        image: "busybox:1.37",
        user: "0:0",
        entrypoint: ["/bin/sh", "-c"],
        command: [buildInitPermissionsCommand(chownCmds)],
        volumes: initHostPaths.map((m) => ({ hostPath: m.hostPath, containerPath: m.targetPath })),
        healthCheck: { ...INIT_PERMISSIONS_HEALTHCHECK },
      });
      for (const targetSvc of targetServicesForInit) {
        if (Array.isArray(targetSvc.dependsOn)) {
          const obj: Record<
            string,
            { condition: "service_healthy" | "service_started" | "service_completed_successfully" }
          > = {};
          for (const d of targetSvc.dependsOn) {
            obj[String(d)] = { condition: "service_started" };
          }
          obj[initName] = { condition: "service_healthy" };
          targetSvc.dependsOn = obj;
        } else if (targetSvc.dependsOn && typeof targetSvc.dependsOn === "object") {
          targetSvc.dependsOn[initName] = { condition: "service_healthy" };
        } else {
          targetSvc.dependsOn = { [initName]: { condition: "service_healthy" } };
        }
      }
    }
  }

  const appOverride = APP_OVERRIDES[appId];
  if (appOverride?.modifyServicesList) {
    appOverride.modifyServicesList(transpiledServices);
  }

  // Remap any form_field env_variable containing "UMBREL" (e.g. APP_CANARY_UMBREL_NTFY_URL -> APP_CANARY_RUNTIPI_NTFY_URL)
  // while leaving container-side env keys intact so upstream binaries keep reading their expected env vars.
  const renamedFormVars = new Map<string, string>();
  for (const field of formFields) {
    if (/umbrel/i.test(field.env_variable)) {
      const renamed = field.env_variable.replace(/umbrel/gi, (m) =>
        m === m.toUpperCase() ? "RUNTIPI" : m === m.toLowerCase() ? "runtipi" : "Runtipi",
      );
      if (renamed !== field.env_variable) {
        renamedFormVars.set(field.env_variable, renamed);
        field.env_variable = renamed;
      }
    }
  }
  if (renamedFormVars.size > 0) {
    const rewriteVarRefs = (str: string): string => {
      let next = str;
      for (const [oldVar, newVar] of renamedFormVars.entries()) {
        next = next.replace(new RegExp(`\\$\\{${oldVar}(?=[:}])`, "g"), `\${${newVar}`);
        next = next.replace(new RegExp(`(?<!\\$)\\$${oldVar}\\b`, "g"), `\${${newVar}}`);
      }
      return next;
    };
    for (const svc of transpiledServices) {
      if (typeof svc.command === "string") svc.command = rewriteVarRefs(svc.command);
      else if (Array.isArray(svc.command)) {
        svc.command = svc.command.map((c: any) => (typeof c === "string" ? rewriteVarRefs(c) : c));
      }
      if (typeof svc.entrypoint === "string") svc.entrypoint = rewriteVarRefs(svc.entrypoint);
      else if (Array.isArray(svc.entrypoint)) {
        svc.entrypoint = svc.entrypoint.map((e: any) => (typeof e === "string" ? rewriteVarRefs(e) : e));
      }
      if (Array.isArray(svc.environment)) {
        for (const entry of svc.environment) {
          if (typeof entry.value === "string") {
            entry.value = rewriteVarRefs(entry.value);
          }
        }
      }
      if (Array.isArray(svc.volumes)) {
        for (const vol of svc.volumes) {
          if (typeof vol.hostPath === "string") {
            vol.hostPath = rewriteVarRefs(vol.hostPath);
          }
        }
      }
    }
  }

  let finalFormFields = formFields;
  if (appOverride?.modifyFormFields) {
    finalFormFields = appOverride.modifyFormFields(finalFormFields);
  }

  const isLoginPasswordApp =
    !NON_LOGIN_APP_PASSWORD_APPS.has(appId) && finalFormFields.some((f) => f.env_variable === "APP_PASSWORD");
  if (isLoginPasswordApp) {
    const nextFields: FormFieldInput[] = [];
    for (const field of finalFormFields) {
      if (field.env_variable === "APP_PASSWORD") {
        nextFields.push({
          type: "password",
          label: `${appName} Admin Password`,
          hint: `Optional. Leave blank to use an automatically generated random password stored in ${APP_PASSWORD_AUTO_VAR} (in app.env / container environment).`,
          required: false,
          env_variable: "APP_PASSWORD",
        });
        if (!finalFormFields.some((f) => f.env_variable === APP_PASSWORD_AUTO_VAR)) {
          nextFields.push({
            type: "random",
            label: `${appName} Auto-Generated Password (fallback if blank)`,
            min: 32,
            env_variable: APP_PASSWORD_AUTO_VAR,
          });
        }
      } else if (field.env_variable === APP_PASSWORD_AUTO_VAR) {
        const cleanAuto: FormFieldInput = { ...field };
        Reflect.deleteProperty(cleanAuto, "required");
        nextFields.push(cleanAuto);
      } else {
        nextFields.push(field);
      }
    }
    finalFormFields = nextFields;
  }

  const configurableUserVars: string[] = [];
  const configurableEmailVars: string[] = [];
  finalFormFields = finalFormFields.map((field) => {
    if (CONFIGURABLE_USERNAME_ENV_VARS.has(field.env_variable)) {
      configurableUserVars.push(field.env_variable);
      return {
        ...field,
        required: false,
        default: DEFAULT_ADMIN_USERNAME,
        hint: `Optional. Leave blank to use default username "${DEFAULT_ADMIN_USERNAME}".`,
      };
    }
    if (ADMIN_EMAIL_ENV_VARS.has(field.env_variable)) {
      configurableEmailVars.push(field.env_variable);
      return {
        ...field,
        required: false,
        default: DEFAULT_ADMIN_EMAIL,
        hint: `Optional. Leave blank to use default email "${DEFAULT_ADMIN_EMAIL}".`,
      };
    }
    return field;
  });

  const rewriteCredentialRefs = (input: string): string => {
    let next = input;
    if (isLoginPasswordApp) {
      next = next.replace(
        /(?<!\$)(?<!:-)\$\{APP_PASSWORD\}|(?<!\$)\$APP_PASSWORD\b/g,
        `\${APP_PASSWORD:-\${${APP_PASSWORD_AUTO_VAR}}}`,
      );
    }
    for (const userVar of configurableUserVars) {
      next = next.replace(
        new RegExp(`(?<!\\$)(?<!:-)\\$\\{${userVar}\\}|(?<!\\$)\\$${userVar}\\b`, "g"),
        `\${${userVar}:-${DEFAULT_ADMIN_USERNAME}}`,
      );
    }
    for (const emailVar of configurableEmailVars) {
      next = next.replace(
        new RegExp(`(?<!\\$)(?<!:-)\\$\\{${emailVar}\\}|(?<!\\$)\\$${emailVar}\\b`, "g"),
        `\${${emailVar}:-${DEFAULT_ADMIN_EMAIL}}`,
      );
    }
    return next;
  };

  if (isLoginPasswordApp || configurableUserVars.length > 0 || configurableEmailVars.length > 0) {
    for (const svc of transpiledServices) {
      if (typeof svc.command === "string") svc.command = rewriteCredentialRefs(svc.command);
      else if (Array.isArray(svc.command)) {
        svc.command = svc.command.map((c: any) => (typeof c === "string" ? rewriteCredentialRefs(c) : c));
      }
      if (typeof svc.entrypoint === "string") svc.entrypoint = rewriteCredentialRefs(svc.entrypoint);
      else if (Array.isArray(svc.entrypoint)) {
        svc.entrypoint = svc.entrypoint.map((e: any) => (typeof e === "string" ? rewriteCredentialRefs(e) : e));
      }
      if (Array.isArray(svc.environment)) {
        for (const entry of svc.environment) {
          if (typeof entry.value === "string") {
            entry.value = rewriteCredentialRefs(entry.value);
          }
        }
      }
    }
  }

  const composeJson = {
    schemaVersion: 2,
    services: transpiledServices,
  };

  // Validate with @runtipi/common parseComposeJson and convert to YAML
  parseComposeJson(composeJson);
  const composeYamlObj = convertLegacyToYaml(composeJson) as Record<string, any>;
  composeYamlObj["x-runtipi"] = {
    ...(composeYamlObj["x-runtipi"] || {}),
    schema_version: 2,
  };

  if (appOverride?.postProcessCompose) {
    appOverride.postProcessCompose(composeYamlObj);
  }

  enforceOneShotRestartPolicies(composeYamlObj);

  // Final pass: guarantee no installer form field leaks "umbrel" in label, hint, default, placeholder, pattern_error, or options
  const replaceUmbrelInFieldText = (value: string): string =>
    value
      .replace(/\b(?:umbrel|admin)@umbrel\.local\b/gi, DEFAULT_ADMIN_EMAIL)
      .replace(/\b(?:umbrelOS|umbrel\s*os)\b/gi, "Runtipi")
      .replace(/(?<![A-Za-z0-9])umbrel('s)?(?![A-Za-z0-9])/gi, (match, suffix) => {
        const base = match.replace(/'s$/i, "");
        const replaced = base === base.toUpperCase() ? "RUNTIPI" : base === base.toLowerCase() ? "runtipi" : "Runtipi";
        return suffix ? `${replaced}${suffix}` : replaced;
      });

  finalFormFields = finalFormFields.map((field) => {
    const clean: FormFieldInput = { ...field };
    if (typeof clean.label === "string") clean.label = replaceUmbrelInFieldText(clean.label);
    if (typeof clean.hint === "string") clean.hint = replaceUmbrelInFieldText(clean.hint);
    if (typeof clean.placeholder === "string") clean.placeholder = replaceUmbrelInFieldText(clean.placeholder);
    if (typeof clean.pattern_error === "string") clean.pattern_error = replaceUmbrelInFieldText(clean.pattern_error);
    if (typeof clean.default === "string") clean.default = replaceUmbrelInFieldText(clean.default);
    if (Array.isArray(clean.options)) {
      clean.options = clean.options.map((opt) => ({
        ...opt,
        label: typeof opt.label === "string" ? replaceUmbrelInFieldText(opt.label) : opt.label,
        value: typeof opt.value === "string" ? replaceUmbrelInFieldText(opt.value) : opt.value,
      }));
    }
    return clean;
  });

  return {
    composeJson,
    composeYamlObj,
    formFields: finalFormFields,
    mainImageTag,
    serviceRenameMap,
    resolvedStaticExports,
    keepTor,
    referencedTemplates,
    containerNameMap,
    uid: detectedUid,
    gid: detectedGid,
  };
}
