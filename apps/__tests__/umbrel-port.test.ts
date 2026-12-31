import fs from "node:fs";
import path from "node:path";
import jsyaml from "js-yaml";
import { describe, expect, test } from "vitest";
import {
  ADMIN_EMAIL_ENV_VARS,
  APP_PASSWORD_AUTO_VAR,
  CONFIGURABLE_USERNAME_ENV_VARS,
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_USERNAME,
  NON_LOGIN_APP_PASSWORD_APPS,
  PRESERVED_UPSTREAM_SERVICE_NAMES,
  isDatabaseImage,
} from "../../scripts/transpiler/compose.ts";

const blacklist = JSON.parse(fs.readFileSync("./blacklist.json", "utf8"));
const blacklistedUmbrelIds = new Set<string>(blacklist.blacklisted_umbrel_ids || []);
const officialRuntipiIds = new Set<string>((blacklist.runtipi_official_apps || []).map((r: any) => r.id));
const reservedRuntipiPorts = new Set<number>((blacklist.reserved_runtipi_ports || []).map((p: any) => p.port));

const RUNTIPI_BUILTINS = new Set([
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
  "APP_CONTAINER_USER",
]);

const FORBIDDEN_UMBREL_VARS = [
  "DEVICE_DOMAIN_NAME",
  "DEVICE_HOSTNAME",
  "APP_PROXY_PORT",
  "UMBREL_ROOT",
  "EXPORTS_APP_DATA_DIR",
  "EXPORTS_APP_DIR",
  "EXPORTS_DATA_ROOT",
  "EXPORTS_TOR_DATA_DIR",
  "APP_HIDDEN_SERVICE",
  "NETWORK_IP",
  "local_ips",
];

const RFC1123_HOST_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i;

interface PortedAppData {
  id: string;
  appDir: string;
  configJson: Record<string, any>;
  composeYmlRaw: string;
  composeJsonRaw: string;
  composeYml: Record<string, any>;
  composeJson: Record<string, any>;
  descMd: string;
}

let cachedPortedApps: PortedAppData[] | null = null;

function loadPortedApps(): PortedAppData[] {
  if (cachedPortedApps) return cachedPortedApps;
  if (!fs.existsSync("./apps")) {
    cachedPortedApps = [];
    return [];
  }

  const dirs = fs
    .readdirSync("./apps", { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("__") && fs.existsSync(`./apps/${d.name}/config.json`))
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));

  cachedPortedApps = dirs.map((id) => {
    const appDir = path.join("./apps", id);
    const composeYmlRaw = fs.readFileSync(path.join(appDir, "docker-compose.yml"), "utf8");
    const composeJsonRaw = fs.readFileSync(path.join(appDir, "docker-compose.json"), "utf8");
    const configJson = JSON.parse(fs.readFileSync(path.join(appDir, "config.json"), "utf8"));
    const descMdPath = path.join(appDir, "metadata", "description.md");
    return {
      id,
      appDir,
      configJson,
      composeYmlRaw,
      composeJsonRaw,
      composeYml: jsyaml.load(composeYmlRaw) as Record<string, any>,
      composeJson: JSON.parse(composeJsonRaw),
      descMd: fs.existsSync(descMdPath) ? fs.readFileSync(descMdPath, "utf8") : "",
    };
  });

  return cachedPortedApps;
}

function collectFilesRecursive(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function findUnboundEnvVars(content: string, declaredFormVars: Set<string>): string[] {
  const unbound = new Set<string>();
  let i = 0;

  while (i < content.length) {
    if (content[i] !== "$") {
      i++;
      continue;
    }
    if (content[i + 1] === "$") {
      i += 2;
      continue;
    }
    if (content[i + 1] === "{") {
      let depth = 1;
      let j = i + 2;
      while (j < content.length && depth > 0) {
        if (content[j] === "{") depth++;
        else if (content[j] === "}") depth--;
        j++;
      }
      if (depth === 0) {
        const inner = content.slice(i + 2, j - 1);
        const m = inner.match(/^([A-Za-z_][A-Za-z0-9_]*)(?::-([\s\S]*))?$/);
        if (m) {
          const [, varName, fallback] = m;
          if (fallback === undefined && !RUNTIPI_BUILTINS.has(varName) && !declaredFormVars.has(varName)) {
            unbound.add(varName);
          }
          i = j;
          continue;
        }
      }
    }
    i++;
  }

  return Array.from(unbound);
}

function findUnbracedBuiltins(content: string): string[] {
  const matches = new Set<string>();
  for (const builtin of RUNTIPI_BUILTINS) {
    const regex = new RegExp(`(?<!\\$)\\$${builtin}\\b`, "g");
    if (regex.test(content)) {
      matches.add(builtin);
    }
  }
  return Array.from(matches);
}

describe("Umbrel -> Runtipi Port Integrity & Security Suite", () => {
  const apps = loadPortedApps();
  const appIds = apps.map((a) => a.id);

  test("No blacklisted or duplicate Runtipi app is present in apps/", () => {
    for (const id of appIds) {
      expect(blacklistedUmbrelIds.has(id), `App ${id} is in blacklisted_umbrel_ids`).toBe(false);
      expect(officialRuntipiIds.has(id), `App ${id} collides with an official Runtipi app id`).toBe(false);
    }
  });

  test("No ported app port collides with official Runtipi reserved ports", () => {
    for (const { id, configJson } of apps) {
      expect(
        reservedRuntipiPorts.has(configJson.port),
        `App ${id} uses port ${configJson.port} which is reserved by runtipi-appstore`,
      ).toBe(false);
    }
  });

  test("state/sync-state.json is strictly synchronized with apps/", () => {
    const syncState = JSON.parse(fs.readFileSync("./state/sync-state.json", "utf8"));
    const stateIds = Object.keys(syncState.apps || {}).sort((a, b) => a.localeCompare(b));
    expect(stateIds).toEqual(appIds);

    for (const { id, configJson } of apps) {
      const stateEntry = syncState.apps[id];
      expect(stateEntry.version, `${id} sync-state version mismatch`).toBe(configJson.version);
      expect(stateEntry.port, `${id} sync-state port mismatch`).toBe(configJson.port);
      expect(stateEntry.tipi_version, `${id} sync-state tipi_version mismatch`).toBe(configJson.tipi_version);
    }
  });

  test("README.md catalog matches ported apps count and entries", () => {
    const readme = fs.readFileSync("./README.md", "utf8");
    expect(readme).toContain(`Ported Active Apps**: **${appIds.length}**`);
    for (const id of appIds) {
      expect(readme).toContain(`\`${id}\``);
    }
  });

  describe("Per-app zero-leak, digest removal, DNS rewrite, and JPEG magic header validation", () => {
    for (const { id, appDir, configJson, composeYmlRaw, composeJsonRaw, composeYml, composeJson, descMd } of apps) {
      test(id, () => {
        // 1. No app_proxy or @sha256 digest
        expect(composeYml.services.app_proxy).toBeUndefined();
        expect(composeYmlRaw).not.toContain("@sha256:");
        expect(composeJsonRaw).not.toContain("@sha256:");

        // 2. No leaked Umbrel-exclusive platform variable references (${VAR} or $VAR) or broken default braces
        expect(composeYmlRaw).not.toContain("}:-");
        expect(composeJsonRaw).not.toContain("}:-");
        for (const forbidden of FORBIDDEN_UMBREL_VARS) {
          const varRefRegex = new RegExp(`\\$\\{?${forbidden}\\b`);
          expect(varRefRegex.test(composeYmlRaw), `Leaked $${forbidden} in ${id}/docker-compose.yml`).toBe(false);
          expect(varRefRegex.test(composeJsonRaw), `Leaked $${forbidden} in ${id}/docker-compose.json`).toBe(false);
        }

        // 2b. No unbound ${VAR} references without fallback and no unbraced Runtipi builtins ($APP_DATA_DIR, etc.)
        const declaredFormVars = new Set<string>(
          (configJson.form_fields || []).map((f: any) => String(f.env_variable || "")).filter(Boolean),
        );
        expect(
          findUnboundEnvVars(composeYmlRaw, declaredFormVars),
          `Unbound variable(s) in ${id}/docker-compose.yml`,
        ).toEqual([]);
        expect(
          findUnboundEnvVars(composeJsonRaw, declaredFormVars),
          `Unbound variable(s) in ${id}/docker-compose.json`,
        ).toEqual([]);
        expect(findUnbracedBuiltins(composeYmlRaw), `Unbraced Runtipi builtin(s) in ${id}/docker-compose.yml`).toEqual(
          [],
        );
        expect(
          findUnbracedBuiltins(composeJsonRaw),
          `Unbraced Runtipi builtin(s) in ${id}/docker-compose.json`,
        ).toEqual([]);

        // 3. No residual Umbrel container DNS pattern <appId>_<service>_1
        const residualDnsRegex = new RegExp(`\\b${id.replace(/-/g, "\\-")}_[a-zA-Z0-9_-]+_1\\b`);
        expect(residualDnsRegex.test(composeYmlRaw)).toBe(false);
        expect(residualDnsRegex.test(composeJsonRaw)).toBe(false);

        // 4. No unmapped upstream container_name references in URLs or host variables
        const knownUpstreamCustomContainers: Record<string, string[]> = {
          adventurelog: ["adventurelogserver1"],
          seafile: ["seafile-mysql"],
          plane: ["plane-minio-1"],
        };

        const upstreamDirs = [path.join(".tmp", "umbrel-apps", id), path.join(".tmp", "umbrel-apps-gallery", id)];
        const unmappedNames = new Set<string>(knownUpstreamCustomContainers[id] || []);
        for (const uDir of upstreamDirs) {
          const uCompose = path.join(uDir, "docker-compose.yml");
          if (fs.existsSync(uCompose)) {
            try {
              const uDoc = jsyaml.load(fs.readFileSync(uCompose, "utf8")) as Record<string, any>;
              if (uDoc?.services) {
                for (const svc of Object.values(uDoc.services)) {
                  if (typeof (svc as any)?.container_name === "string") {
                    const cName = (svc as any).container_name.trim();
                    if (!composeYml.services[cName]) {
                      unmappedNames.add(cName);
                    }
                  }
                }
              }
            } catch {
              // ignore
            }
          }
        }

        for (const unmapped of unmappedNames) {
          const unmappedUrlRegex = new RegExp(`://[^:/\\s"']+@?${unmapped}(?::\\d+)?(?:/|["'\\s]|$)`);
          expect(
            unmappedUrlRegex.test(composeYmlRaw),
            `Found unmapped upstream container_name "${unmapped}" in ${id}/docker-compose.yml`,
          ).toBe(false);
          expect(
            unmappedUrlRegex.test(composeJsonRaw),
            `Found unmapped upstream container_name "${unmapped}" in ${id}/docker-compose.json`,
          ).toBe(false);

          const unmappedHostRegex = new RegExp(`(?:HOST|.*_(?:HOST|IP))=['"]?${unmapped}['"]?`, "i");
          expect(
            unmappedHostRegex.test(composeYmlRaw),
            `Found unmapped upstream container_name "${unmapped}" in host env in ${id}/docker-compose.yml`,
          ).toBe(false);
          expect(
            unmappedHostRegex.test(composeJsonRaw),
            `Found unmapped upstream container_name "${unmapped}" in host env in ${id}/docker-compose.json`,
          ).toBe(false);
        }

        // 5. Verify logo.jpg has genuine JPEG magic bytes (FF D8 FF)
        const logoPath = path.join(appDir, "metadata", "logo.jpg");
        const stat = fs.statSync(logoPath);
        expect(stat.size).toBeGreaterThan(100);
        const buf = Buffer.alloc(3);
        const fd = fs.openSync(logoPath, "r");
        fs.readSync(fd, buf, 0, 3, 0);
        fs.closeSync(fd);
        expect(buf[0]).toBe(0xff);
        expect(buf[1]).toBe(0xd8);
        expect(buf[2]).toBe(0xff);

        // 6. Verify database services do NOT have user specified (avoids permission crash on first install)
        for (const [svcName, svc] of Object.entries(composeYml.services || {})) {
          const img = (svc as any)?.image || "";
          if (isDatabaseImage(img)) {
            expect(
              (svc as any).user,
              `Database service "${svcName}" with image "${img}" in ${id}/docker-compose.yml must not specify "user:"`,
            ).toBeUndefined();
          }
        }
        for (const svc of composeJson.services || []) {
          if (isDatabaseImage(svc.image)) {
            expect(
              svc.user,
              `Database service "${svc.name}" with image "${svc.image}" in ${id}/docker-compose.json must not specify "user"`,
            ).toBeUndefined();
          }
        }

        // 7. Verify no hardcoded networks: block in docker-compose.yml
        expect(
          composeYml.networks,
          `App ${id}/docker-compose.yml must not specify hardcoded "networks:" (Runtipi manages dynamic network isolation)`,
        ).toBeUndefined();

        // 7b. Structural integrity: single isMain === id, yml/json service parity, depends_on & healthcheck validity, RFC1123 hostnames
        const jsonServices = (composeJson.services || []) as Array<Record<string, any>>;
        const ymlServices = (composeYml.services || {}) as Record<string, any>;
        const mainJsonSvcs = jsonServices.filter((s) => s.isMain === true);
        expect(mainJsonSvcs.length, `${id} must have exactly 1 isMain service`).toBe(1);
        expect(mainJsonSvcs[0]?.name, `${id} main service name must match app id`).toBe(id);

        const jsonServiceMap = new Map(jsonServices.map((s) => [s.name, s]));
        expect(Object.keys(ymlServices).sort()).toEqual(Array.from(jsonServiceMap.keys()).sort());

        for (const svc of jsonServices) {
          const ySvc = ymlServices[svc.name];
          expect(ySvc?.image).toBe(svc.image);
          const resolveHostVars = (h: string) => h.replace(/\$\{(?:APP_DOMAIN|LOCAL_DOMAIN)\}/g, "app.tipi.local");
          if (svc.hostname !== undefined) {
            expect(resolveHostVars(svc.hostname), `Invalid hostname "${svc.hostname}" in ${id}`).toMatch(
              RFC1123_HOST_REGEX,
            );
          }
          if (ySvc?.hostname !== undefined) {
            expect(resolveHostVars(ySvc.hostname), `Invalid YML hostname "${ySvc.hostname}" in ${id}`).toMatch(
              RFC1123_HOST_REGEX,
            );
          }

          // Validate dependsOn references exist and service_healthy targets have healthCheck
          if (Array.isArray(svc.dependsOn)) {
            for (const dep of svc.dependsOn) {
              expect(jsonServiceMap.has(dep), `${id}/${svc.name} dependsOn missing service "${dep}"`).toBe(true);
            }
          } else if (svc.dependsOn && typeof svc.dependsOn === "object") {
            for (const [dep, cfg] of Object.entries(svc.dependsOn)) {
              const targetSvc = jsonServiceMap.get(dep);
              expect(targetSvc, `${id}/${svc.name} dependsOn missing service "${dep}"`).toBeDefined();
              if ((cfg as any)?.condition === "service_healthy") {
                expect(
                  targetSvc?.healthCheck,
                  `${id}/${svc.name} waits for service_healthy on "${dep}", which lacks healthCheck`,
                ).toBeDefined();
              }
              if ((cfg as any)?.condition === "service_completed_successfully") {
                const targetYml = ymlServices[dep];
                expect(
                  typeof targetYml?.restart === "string" && ["no", "on-failure"].includes(targetYml.restart),
                  `${id}/${svc.name} waits for service_completed_successfully on "${dep}", whose docker-compose.yml must set restart: 'no' (or 'on-failure') because Runtipi injects restart: unless-stopped otherwise (got ${JSON.stringify(targetYml?.restart)})`,
                ).toBe(true);
              }
            }
          }
          // Also check docker-compose.yml directly in case postProcessCompose added service_completed_successfully
          const ymlDeps = ySvc?.depends_on;
          if (ymlDeps && typeof ymlDeps === "object" && !Array.isArray(ymlDeps)) {
            for (const [dep, cfg] of Object.entries(ymlDeps)) {
              if ((cfg as any)?.condition === "service_completed_successfully") {
                const targetYml = ymlServices[dep];
                expect(
                  targetYml,
                  `${id}/${svc.name} depends_on missing service "${dep}" in docker-compose.yml`,
                ).toBeDefined();
                expect(
                  typeof targetYml?.restart === "string" && ["no", "on-failure"].includes(targetYml.restart),
                  `${id}/${svc.name} waits for service_completed_successfully on "${dep}", whose docker-compose.yml must set restart: 'no' (or 'on-failure') because Runtipi injects restart: unless-stopped otherwise (got ${JSON.stringify(targetYml?.restart)})`,
                ).toBe(true);
              }
            }
          }
        }

        // 7c. Validate form_fields have unique env_variable names, valid regex patterns, and ZERO "umbrel" branding leaks
        if (Array.isArray(configJson.form_fields)) {
          const seenFieldVars = new Set<string>();
          for (const field of configJson.form_fields) {
            expect(seenFieldVars.has(field.env_variable), `Duplicate form_field ${field.env_variable} in ${id}`).toBe(
              false,
            );
            seenFieldVars.add(field.env_variable);
            if (field.regex) {
              expect(() => new RegExp(field.regex)).not.toThrow();
            }
            expect(
              field.default,
              `App ${id} has unhandled form field ${field.env_variable} with default: "default"`,
            ).not.toBe("default");

            // Anti-regression: no installer form_field property may display or default to "umbrel"
            expect(
              String(field.env_variable || ""),
              `App ${id} form_field env_variable leaks "umbrel": ${field.env_variable}`,
            ).not.toMatch(/umbrel/i);
            expect(
              String(field.label || ""),
              `App ${id} form_field "${field.env_variable}" label leaks "umbrel": ${field.label}`,
            ).not.toMatch(/umbrel/i);
            expect(
              String(field.hint || ""),
              `App ${id} form_field "${field.env_variable}" hint leaks "umbrel": ${field.hint}`,
            ).not.toMatch(/umbrel/i);
            expect(
              String(field.placeholder || ""),
              `App ${id} form_field "${field.env_variable}" placeholder leaks "umbrel": ${field.placeholder}`,
            ).not.toMatch(/umbrel/i);
            expect(
              String(field.pattern_error || ""),
              `App ${id} form_field "${field.env_variable}" pattern_error leaks "umbrel": ${field.pattern_error}`,
            ).not.toMatch(/umbrel/i);
            expect(
              String(field.default ?? ""),
              `App ${id} form_field "${field.env_variable}" default leaks "umbrel": ${field.default}`,
            ).not.toMatch(/umbrel/i);
            if (Array.isArray(field.options)) {
              for (const opt of field.options) {
                expect(
                  String(opt.label || ""),
                  `App ${id} form_field "${field.env_variable}" option label leaks "umbrel": ${opt.label}`,
                ).not.toMatch(/umbrel/i);
                expect(
                  String(opt.value || ""),
                  `App ${id} form_field "${field.env_variable}" option value leaks "umbrel": ${opt.value}`,
                ).not.toMatch(/umbrel/i);
              }
            }
          }
        }

        // 7d. Verify no Umbrel platform variables, residual <id>_<svc>_1, or user-facing Umbrel branding leak inside apps/<id>/data/
        const dataFiles = collectFilesRecursive(path.join(appDir, "data"));
        for (const file of dataFiles) {
          if (
            !/\.(conf|cfg|ya?ml|json|toml|sh|txt|ini|env|properties|template|js|ts|py|xml|html?|php|example)$/i.test(
              file,
            )
          ) {
            continue;
          }
          const relInData = path.relative(path.join(appDir, "data"), file).replace(/\\/g, "/");
          const fileRaw = fs.readFileSync(file, "utf8");
          for (const forbidden of FORBIDDEN_UMBREL_VARS) {
            expect(new RegExp(`\\$\\{?${forbidden}\\b`).test(fileRaw), `Leaked $${forbidden} inside ${file}`).toBe(
              false,
            );
          }
          expect(residualDnsRegex.test(fileRaw), `Residual Umbrel DNS name inside ${file}`).toBe(false);

          if (!(id === "akaunting" && relInData === "umbrel-bootstrap")) {
            const withoutUrls = fileRaw.replace(/https?:\/\/[^\s"'<>)\]]+/g, "");
            expect(withoutUrls, `User-facing "umbrelOS" branding leaked inside ${file}`).not.toMatch(
              /\b(?:umbrelOS|umbrel\s*os)\b/i,
            );
            expect(withoutUrls, `User-facing "Umbrel" branding leaked inside ${file}`).not.toMatch(
              /(?<![A-Za-z0-9])Umbrel(?![A-Za-z0-9])/,
            );
            expect(withoutUrls, `Default "umbrel" credential leaked inside ${file}`).not.toMatch(
              /("admin_password"\s*:\s*"umbrel"|^[ \t]*admin:\s*umbrel\b|"umbrel-pocketbase")/m,
            );
          }
        }

        // 8. Verify descriptions do NOT leak umbrelOS, Umbrel prose, placeholder http://umbrel URLs, or "umbrel" credentials
        const stripProtected = (str: string) =>
          str
            .replace(/https?:\/\/[^\s)\]]+/g, "")
            .replace(/```[\s\S]*?```/g, "")
            .replace(/`[^`]+`/g, "");

        const descProse = stripProtected(descMd);
        const configDescProse = stripProtected(`${configJson.description || ""} ${configJson.short_desc || ""}`);

        expect(descProse, `App ${id}/metadata/description.md leaks "umbrelOS" or "Umbrel" in prose`).not.toMatch(
          /\b(?:umbrelOS|umbrel\s*os)\b/i,
        );
        expect(descProse, `App ${id}/metadata/description.md leaks "Umbrel" platform reference in prose`).not.toMatch(
          /\bUmbrel\b/,
        );
        expect(descProse, `App ${id}/metadata/description.md has grammar typo "an Runtipi"`).not.toMatch(
          /\ban\s+Runtipi\b/i,
        );
        expect(descMd, `App ${id}/metadata/description.md leaks @umbrel.local email`).not.toMatch(/@umbrel\.local\b/i);
        expect(descMd, `App ${id}/metadata/description.md leaks placeholder Umbrel URL or local path`).not.toMatch(
          /<your-umbrel-host>|https?:\/\/umbrel(?::\d+)?(?=[/\s,;)\]]|\.(?!\w)|$)|\/umbrel-mcp\.php\b/i,
        );
        const defaultCredsSection = descMd.match(/## Default Credentials[\s\S]*?(?=\n## |\s*$)/)?.[0] || "";
        expect(
          defaultCredsSection,
          `App ${id}/metadata/description.md leaks "umbrel" in Default Credentials section`,
        ).not.toMatch(/umbrel/i);
        expect(
          configDescProse,
          `App ${id}/config.json leaks "umbrelOS" or "Umbrel" in description/short_desc`,
        ).not.toMatch(/\b(?:umbrelOS|umbrel\s*os)\b/i);
        expect(
          configDescProse,
          `App ${id}/config.json leaks "Umbrel" platform reference in description/short_desc`,
        ).not.toMatch(/\bUmbrel\b/);

        // 8b. Verify docker-compose does not leak user-facing Umbrel branding, @umbrel.local emails, or rpcuser=umbrel
        for (const svc of composeJson.services || []) {
          for (const entry of svc.environment || []) {
            if (typeof entry.value !== "string") continue;
            const valNoUrls = entry.value.replace(/https?:\/\/[^\s"'<>)\]]+/g, "");
            expect(
              valNoUrls,
              `${id}/${svc.name} env "${entry.key}" leaks @umbrel.local email: ${entry.value}`,
            ).not.toMatch(/@umbrel\.local\b/i);
            expect(
              valNoUrls,
              `${id}/${svc.name} env "${entry.key}" leaks capitalized "Umbrel" branding: ${entry.value}`,
            ).not.toMatch(/(?<![A-Za-z0-9])Umbrel(?![A-Za-z0-9])/);
            if (/^(?:RPC_USER|.*_RPC_USER)$/i.test(String(entry.key || ""))) {
              expect(
                entry.value.trim().toLowerCase(),
                `${id}/${svc.name} RPC user env "${entry.key}" must not default to "umbrel"`,
              ).not.toBe("umbrel");
            }
          }
          const cmdItems = [
            ...(typeof svc.command === "string" ? [svc.command] : Array.isArray(svc.command) ? svc.command : []),
            ...(typeof svc.entrypoint === "string"
              ? [svc.entrypoint]
              : Array.isArray(svc.entrypoint)
                ? svc.entrypoint
                : []),
          ];
          for (const item of cmdItems) {
            if (typeof item !== "string") continue;
            const noUrls = item.replace(/https?:\/\/[^\s"'<>)\]]+/g, "");
            expect(noUrls, `${id}/${svc.name} command/entrypoint leaks capitalized "Umbrel" branding`).not.toMatch(
              /(?<![A-Za-z0-9])Umbrel(?![A-Za-z0-9])/,
            );
            expect(noUrls, `${id}/${svc.name} command/entrypoint passes hardcoded -rpcuser=umbrel`).not.toMatch(
              /-rpcuser=umbrel\b/i,
            );
            expect(noUrls, `${id}/${svc.name} command/entrypoint creates hardcoded username "umbrel"`).not.toMatch(
              /"username"\s*:\s*"umbrel"/i,
            );
          }
        }

        // 10. Credentials integrity & Configurable Install Credentials rule
        if (descMd.includes("Generated automatically via the `APP_PASSWORD` field")) {
          expect(
            configJson.form_fields?.some((f: any) => f.env_variable === "APP_PASSWORD"),
            `App ${id} promises generated APP_PASSWORD in description.md but has no APP_PASSWORD form_field in config.json`,
          ).toBe(true);
          expect(
            composeYmlRaw.includes("APP_PASSWORD"),
            `App ${id} promises generated APP_PASSWORD in description.md but does not use APP_PASSWORD in docker-compose.yml`,
          ).toBe(true);
        }

        const appFields: Array<Record<string, any>> = Array.isArray(configJson.form_fields)
          ? configJson.form_fields
          : [];
        const appPasswordField = appFields.find((f) => f.env_variable === "APP_PASSWORD");
        if (appPasswordField && !NON_LOGIN_APP_PASSWORD_APPS.has(id)) {
          expect(appPasswordField.type, `App ${id} must expose APP_PASSWORD as configurable type "password"`).toBe(
            "password",
          );
          expect(
            Boolean(appPasswordField.required),
            `App ${id} APP_PASSWORD must be optional (required: false) with random fallback`,
          ).toBe(false);
          const autoField = appFields.find((f) => f.env_variable === APP_PASSWORD_AUTO_VAR);
          expect(autoField?.type, `App ${id} must define ${APP_PASSWORD_AUTO_VAR} as type "random"`).toBe("random");
          expect(Boolean(autoField?.required), `App ${id} ${APP_PASSWORD_AUTO_VAR} must not be required`).toBe(false);
          expect(
            composeYmlRaw.includes(`\${APP_PASSWORD:-\${${APP_PASSWORD_AUTO_VAR}}}`),
            `App ${id} docker-compose.yml must interpolate \${APP_PASSWORD:-\${${APP_PASSWORD_AUTO_VAR}}}`,
          ).toBe(true);
          expect(
            defaultCredsSection,
            `App ${id}/metadata/description.md must document APP_PASSWORD and ${APP_PASSWORD_AUTO_VAR}`,
          ).toContain("`APP_PASSWORD`");
          expect(
            defaultCredsSection,
            `App ${id}/metadata/description.md must document ${APP_PASSWORD_AUTO_VAR} fallback`,
          ).toContain(`\`${APP_PASSWORD_AUTO_VAR}\``);
        }
        for (const field of appFields) {
          if (CONFIGURABLE_USERNAME_ENV_VARS.has(field.env_variable)) {
            expect(Boolean(field.required), `App ${id} username field ${field.env_variable} must be optional`).toBe(
              false,
            );
            expect(field.default, `App ${id} username field ${field.env_variable} must default to "tipi"`).toBe(
              DEFAULT_ADMIN_USERNAME,
            );
            expect(
              defaultCredsSection,
              `App ${id}/metadata/description.md must document default username "${DEFAULT_ADMIN_USERNAME}"`,
            ).toContain(`\`${DEFAULT_ADMIN_USERNAME}\``);
          }
          if (ADMIN_EMAIL_ENV_VARS.has(field.env_variable)) {
            expect(Boolean(field.required), `App ${id} email field ${field.env_variable} must be optional`).toBe(false);
            expect(field.default, `App ${id} email field ${field.env_variable} must default to "tipi@tipi.local"`).toBe(
              DEFAULT_ADMIN_EMAIL,
            );
            expect(
              defaultCredsSection,
              `App ${id}/metadata/description.md must document default email "${DEFAULT_ADMIN_EMAIL}"`,
            ).toContain(`\`${DEFAULT_ADMIN_EMAIL}\``);
          }
        }

        // 11. No broken /curl healthcheck binaries in docker-compose.yml
        expect(composeYmlRaw, `App ${id} docker-compose.yml contains broken /curl healthcheck binary`).not.toMatch(
          /\b\/curl\b/,
        );

        // 12. Volume container paths must never contain ${APP_DATA_DIR}
        for (const svc of composeJson.services || []) {
          for (const vol of svc.volumes || []) {
            expect(
              vol.containerPath,
              `App ${id} service ${svc.name} has host variable in containerPath: ${vol.containerPath}`,
            ).not.toContain("${APP_DATA_DIR}");

            // Referenced .template mounts under data/ must exist on disk
            const m = String(vol.hostPath || "").match(/^\$\{APP_DATA_DIR\}\/data\/(.+\.template)$/);
            if (m) {
              expect(
                fs.existsSync(path.join(appDir, "data", m[1])),
                `App ${id} mounts ${vol.hostPath}, but apps/${id}/data/${m[1]} is missing`,
              ).toBe(true);
            }
          }
        }

        // 13. No duplicate environment keys, no duplicate CSV origin tokens, and no non-secret type: "random" fields
        for (const svc of composeJson.services || []) {
          const seenKeys = new Set<string>();
          for (const entry of svc.environment || []) {
            expect(seenKeys.has(entry.key), `Duplicate env key "${entry.key}" in ${id}/${svc.name}`).toBe(false);
            seenKeys.add(entry.key);

            if (
              typeof entry.value === "string" &&
              entry.value.includes(",") &&
              /(?:ORIGIN|ORIGINS|ALLOWED_HOSTS|TRUSTED_HOSTS|TRUSTED_DOMAINS|LOCAL_URLS)/i.test(entry.key) &&
              !entry.value.includes("'") &&
              !entry.value.startsWith("[") &&
              !entry.value.startsWith("{")
            ) {
              const tokens = entry.value
                .split(",")
                .map((x: string) => x.trim())
                .filter(Boolean);
              expect(
                new Set(tokens).size,
                `Duplicate CSV tokens in ${id}/${svc.name} env "${entry.key}": ${entry.value}`,
              ).toBe(tokens.length);
            }
          }
        }

        if (Array.isArray(configJson.form_fields)) {
          for (const field of configJson.form_fields) {
            if (field.type === "random") {
              expect(
                field.env_variable,
                `Non-secret field "${field.env_variable}" in ${id} must not use type "random"`,
              ).toMatch(
                /(PASSWORD|PASS|SECRET|KEY|TOKEN|SALT|HASH|SEED|COOKIE|AUTH|MNEMONIC|API|SIGN|PIN|PRIVATE|RPC|MACAROON|HEX)/i,
              );
            }
          }
        }

        // 14. Check host-network sidecars do not leave 127.0.0.1:<port> loopback calls on main bridge services
        const hasHostSidecar = (composeJson.services || []).some((s: any) => !s.isMain && s.networkMode === "host");
        if (hasHostSidecar) {
          for (const svc of composeJson.services || []) {
            if (svc.isMain && svc.networkMode !== "host") {
              const targetText = JSON.stringify({ cmd: svc.command, env: svc.environment });
              expect(
                targetText,
                `App ${id}/${svc.name} still targets 127.0.0.1 alongside a host-network sidecar`,
              ).not.toMatch(/\b127\.0\.0\.1:\d+\b/);
            }
          }
        }

        // 15. Verify data/ files do not leak NGINX_DOLLAR, unrendered APP_*_IP, or DNS SocksPolicy accept in torrc
        for (const file of dataFiles) {
          if (/\.(png|jpg|jpeg|gif|webp|ico|woff2?|ttf|wasm|bin|db|sqlite)$/i.test(file)) continue;
          const fileRaw = fs.readFileSync(file, "utf8");
          expect(fileRaw, `Unrendered NGINX_DOLLAR placeholder in ${file}`).not.toMatch(
            /\$\{?APP_[A-Z0-9_]+_NGINX_DOLLAR\}?/,
          );
          if (!file.endsWith(".template")) {
            expect(fileRaw, `Unrendered APP_*_IP placeholder in ${file}`).not.toMatch(/\$\{?APP_[A-Z0-9_]+_IP\}?/);
          }
          const baseName = path.basename(file);
          if (baseName === "torrc" || baseName === "torrc.template") {
            for (const line of fileRaw.split(/\r?\n/)) {
              const m = line.match(/^\s*SocksPolicy\s+accept\s+([^\s#]+)/i);
              if (m) {
                const target = m[1];
                expect(
                  target === "*" || /^\d+\.\d+\.\d+\.\d+(?:\/\d+)?$/.test(target),
                  `Invalid non-CIDR SocksPolicy target "${target}" in ${file}`,
                ).toBe(true);
              }
            }
          }
        }
      });
    }
  });

  test("All PRESERVED_UPSTREAM_SERVICE_NAMES entries and known internal DNS contracts stay intact", () => {
    const appById = new Map(apps.map((a) => [a.id, a]));

    // Every preserved upstream service name must keep its exact unprefixed name in both JSON and YAML
    for (const [id, preservedNames] of Object.entries(PRESERVED_UPSTREAM_SERVICE_NAMES)) {
      const app = appById.get(id);
      if (!app) continue;
      const jsonNames = new Set((app.composeJson.services || []).map((s: any) => String(s.name)));
      const ymlNames = new Set(Object.keys(app.composeYml.services || {}));
      for (const svcName of preservedNames) {
        expect(
          jsonNames.has(svcName),
          `${id}/docker-compose.json must preserve upstream service name "${svcName}"`,
        ).toBe(true);
        expect(ymlNames.has(svcName), `${id}/docker-compose.yml must preserve upstream service name "${svcName}"`).toBe(
          true,
        );
      }
    }

    // Specific internal DNS contracts whose images hardcode or default to sibling hostnames
    const miner = appById.get("miner-sentinel");
    expect(miner?.composeYml.services?.backend).toBeDefined();
    expect(miner?.composeYml.services?.["data-service"]).toBeDefined();
    expect(miner?.composeYml.services?.["miner-sentinel-data-service"]).toBeUndefined();

    const auralog = appById.get("auralog");
    expect(auralog?.composeYml.services?.proxy).toBeDefined();
    expect(auralog?.composeYml.services?.["auralog-proxy"]).toBeUndefined();

    const saifa = appById.get("saifa");
    const saifaMain = saifa?.composeJson.services?.find((s: any) => s.name === "saifa");
    expect(JSON.stringify(saifaMain?.command || "")).toContain("http://saifa-backend:80");
    expect(saifa?.composeYml.services?.backend).toBeUndefined();

    const reitti = appById.get("reitti");
    const reittiEnv = reitti?.composeJson.services?.find((s: any) => s.name === "reitti")?.environment || [];
    expect(reittiEnv.find((e: any) => e.key === "POSTGIS_HOST")?.value).toBe("reitti-postgis");
    expect(reittiEnv.find((e: any) => e.key === "REDIS_HOST")?.value).toBe("reitti-redis");
    expect(reittiEnv.find((e: any) => e.key === "TILES_CACHE")?.value).toBe("http://reitti-tile-cache");

    const wavelog = appById.get("wavelog");
    expect(wavelog?.composeYml.services?.["wavelog-db"]).toBeDefined();
    expect(wavelog?.composeYml.services?.["wavelog-wavelog-db"]).toBeUndefined();
  });

  test("No multi-service app leaves unrewritten URLs pointing to renamed sibling services", () => {
    for (const { id, composeJson } of apps) {
      const svcs = (composeJson.services || []) as Array<Record<string, any>>;
      if (svcs.length < 2) continue;
      const svcNames = new Set(svcs.map((s) => String(s.name)));
      const renamed = svcs
        .filter(
          (s) => !s.isMain && !String(s.name).endsWith("-init-permissions") && String(s.name).startsWith(`${id}-`),
        )
        .map((s) => {
          const full = String(s.name);
          const orig = full.slice(id.length + 1);
          return orig === `${id}-sidecar` ? { orig: id, full } : { orig, full };
        })
        .filter((r) => r.orig && !svcNames.has(r.orig));

      for (const svc of svcs) {
        for (const r of renamed) {
          const esc = r.orig.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          // Skip matching database/service username before @ in DSNs like postgresql://postgres:pass@app-postgres:5432/db
          const urlRe = new RegExp(
            `(?:https?|postgres|postgresql|mysql|mariadb|redis|mongodb|amqp|grpc|wss?|tcp|udp):\\/\\/(?:[^@\\/\\s"'{}]+@)?${esc}(?::\\d+)?(?=[\\/:"'\\s,;]|$)`,
            "i",
          );
          for (const entry of svc.environment || []) {
            const val = String(entry.value ?? "");
            // Ignore DSNs where `orig` is the userinfo (preceded by // and followed by :pass@, allowing ${...} in pass)
            const withoutUserInfo = val.replace(/:\/\/[^@/\s"']+@/g, "://");
            expect(
              urlRe.test(withoutUserInfo),
              `${id}/${svc.name} env "${entry.key}" references renamed service "${r.orig}" instead of "${r.full}": ${val}`,
            ).toBe(false);
            if (/^(?:HOST|PGHOST|.*_(?:HOST|ADDR|SERVER))$/i.test(String(entry.key || ""))) {
              expect(
                val.trim(),
                `${id}/${svc.name} host env "${entry.key}" references renamed service "${r.orig}" instead of "${r.full}"`,
              ).not.toBe(r.orig);
            }
          }
        }
      }
    }
  });
});
