import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_SCHEMA_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

const SCHEMA_ENDPOINTS = {
  appInfo: {
    url: "https://schemas.runtipi.io/app-info.json",
    cacheFile: "app-info.json",
  },
  dynamicCompose: {
    url: "https://schemas.runtipi.io/dynamic-compose.json",
    cacheFile: "dynamic-compose.json",
  },
};

function isCacheFresh(cachePath, ttlMs) {
  if (!fs.existsSync(cachePath)) return false;
  try {
    const stat = fs.statSync(cachePath);
    return Date.now() - stat.mtimeMs < ttlMs;
  } catch {
    return false;
  }
}

/**
 * Loads a JSON Schema from local cache (if fresh) or remote endpoint with retries,
 * falling back to an existing cached copy on transient network errors.
 */
async function loadJsonSchema(endpoint, options = {}) {
  const {
    cacheDir = path.join(REPO_ROOT, ".tmp", "schemas"),
    cacheTtlMs = DEFAULT_SCHEMA_CACHE_TTL_MS,
    refresh = false,
    maxAttempts = 3,
    timeoutMs = 15_000,
  } = options;

  const cachePath = path.join(cacheDir, endpoint.cacheFile);
  if (!refresh && isCacheFresh(cachePath, cacheTtlMs)) {
    try {
      return JSON.parse(fs.readFileSync(cachePath, "utf8"));
    } catch {
      // Fall through to remote fetch if cache file is unreadable/corrupted
    }
  }

  let lastFailure;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(endpoint.url, { signal: AbortSignal.timeout(timeoutMs) });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} (${res.statusText})`);
      }
      const schema = await res.json();
      try {
        fs.mkdirSync(cacheDir, { recursive: true });
        fs.writeFileSync(cachePath, `${JSON.stringify(schema, null, 2)}\n`, "utf8");
      } catch {
        // Non-fatal cache write failure
      }
      return schema;
    } catch (err) {
      lastFailure = err;
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
      }
    }
  }

  if (fs.existsSync(cachePath)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cachePath, "utf8"));
      console.warn(
        `Warning: Unable to refresh schema ${endpoint.url} (${lastFailure?.message}); using cached copy at ${cachePath}.`,
      );
      return cached;
    } catch {
      // Ignore corrupt fallback
    }
  }

  throw new Error(`Unable to download schema ${endpoint.url} after ${maxAttempts} attempt(s): ${lastFailure?.message}`);
}

/**
 * Lists all active app directory names under apps/ (excluding internal __tests__ / dot directories).
 */
export function discoverAppDirectories(appsRoot) {
  if (!fs.existsSync(appsRoot)) return [];
  return fs
    .readdirSync(appsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("__") && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

/**
 * Parses and validates a single JSON artifact against a compiled AJV validator.
 */
function verifyAppJsonArtifact(filePath, validator, relativeLabel) {
  if (!fs.existsSync(filePath)) {
    return { ok: false, message: `Missing required file: ${relativeLabel}` };
  }

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    return { ok: false, message: `Invalid JSON in ${relativeLabel}: ${err.message}` };
  }

  // Strip local IDE $schema pointer before AJV validation against remote schema
  const payload = { ...parsed };
  Reflect.deleteProperty(payload, "$schema");

  if (!validator(payload)) {
    return {
      ok: false,
      message: `Schema mismatch in ${relativeLabel}`,
      errors: validator.errors,
    };
  }

  return { ok: true };
}

export async function runStoreSchemaValidation(options = {}) {
  const {
    rootDir = REPO_ROOT,
    appIds: requestedApps,
    cacheDir = path.join(rootDir, ".tmp", "schemas"),
    refreshSchemas = false,
    reportJsonPath,
  } = options;

  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const [appInfoSchema, composeSchema] = await Promise.all([
    loadJsonSchema(SCHEMA_ENDPOINTS.appInfo, { cacheDir, refresh: refreshSchemas }),
    loadJsonSchema(SCHEMA_ENDPOINTS.dynamicCompose, { cacheDir, refresh: refreshSchemas }),
  ]);

  const checkAppInfo = ajv.compile(appInfoSchema);
  const checkCompose = ajv.compile(composeSchema);

  const appsRoot = path.join(rootDir, "apps");
  const allAppIds = discoverAppDirectories(appsRoot);
  const appIds =
    Array.isArray(requestedApps) && requestedApps.length > 0
      ? requestedApps.filter((id) => allAppIds.includes(id))
      : allAppIds;

  let validConfigs = 0;
  let validComposes = 0;
  const failures = [];

  for (const appId of appIds) {
    const appDir = path.join(appsRoot, appId);
    const appErrors = [];

    const configOutcome = verifyAppJsonArtifact(
      path.join(appDir, "config.json"),
      checkAppInfo,
      `apps/${appId}/config.json`,
    );
    if (configOutcome.ok) {
      validConfigs++;
    } else {
      console.error(configOutcome.message);
      if (configOutcome.errors) console.error(configOutcome.errors);
      appErrors.push(
        `${configOutcome.message}${configOutcome.errors ? `: ${JSON.stringify(configOutcome.errors)}` : ""}`,
      );
    }

    const composeOutcome = verifyAppJsonArtifact(
      path.join(appDir, "docker-compose.json"),
      checkCompose,
      `apps/${appId}/docker-compose.json`,
    );
    if (composeOutcome.ok) {
      validComposes++;
    } else {
      console.error(composeOutcome.message);
      if (composeOutcome.errors) console.error(composeOutcome.errors);
      appErrors.push(
        `${composeOutcome.message}${composeOutcome.errors ? `: ${JSON.stringify(composeOutcome.errors)}` : ""}`,
      );
    }

    if (appErrors.length > 0) {
      failures.push({
        appId,
        status: "schema-invalid",
        details: appErrors.join("\n"),
      });
    }
  }

  if (reportJsonPath) {
    fs.mkdirSync(path.dirname(reportJsonPath), { recursive: true });
    fs.writeFileSync(reportJsonPath, `${JSON.stringify({ validConfigs, validComposes, failures }, null, 2)}\n`, "utf8");
  }

  return { validConfigs, validComposes, failures };
}

function parseCliArgs(argv) {
  let appIds;
  let reportJsonPath;
  let refreshSchemas = false;

  for (const arg of argv) {
    if (arg.startsWith("--app=")) {
      appIds = arg
        .slice("--app=".length)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (arg.startsWith("--report-json=")) {
      reportJsonPath = arg.slice("--report-json=".length).trim();
    } else if (arg === "--refresh-schemas") {
      refreshSchemas = true;
    }
  }

  return { appIds, reportJsonPath, refreshSchemas };
}

const isEntrypoint = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  const cli = parseCliArgs(process.argv.slice(2));
  runStoreSchemaValidation(cli)
    .then((result) => {
      if (result.validConfigs === 0 && result.validComposes === 0 && result.failures.length === 0) {
        console.log("No matching app directories detected under apps/.");
        return;
      }
      if (result.failures.length > 0) {
        console.error(`Schema validation failed with ${result.failures.length} failing app(s).`);
        process.exit(1);
      }
      console.log(
        `JSON schema validation passed (${result.validConfigs} config.json, ${result.validComposes} docker-compose.json).`,
      );
    })
    .catch((err) => {
      console.error("Schema validation runner failed:", err);
      process.exit(1);
    });
}
