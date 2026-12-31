import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import jsyaml from "js-yaml";
import { describe, expect, it } from "vitest";
import { areRenderedAppsSemanticallyEqual, generateReadme, normalizeConfigForDiff } from "../sync-umbrel.ts";
import {
  enforceOneShotRestartPolicies,
  isDatabaseImage,
  loadEnvFileTemplateEntries,
  shouldKeepTorSidecar,
  transpileCompose,
} from "../transpiler/compose.ts";
import { buildUpstreamContractCatalog, resolveContractsForApp } from "../transpiler/contract-catalog.ts";
import { UMBREL_EXTERNAL_CONTRACT_VARS, createFormFieldFromContract } from "../transpiler/contracts.ts";
import { copyAndPrepareAppDataFiles, parseUmbrelExports, splitShellStatements } from "../transpiler/exports-hooks.ts";
import {
  buildRuntipiConfigAndDescription,
  formatUrlSuffix,
  mapUmbrelCategory,
  replaceUmbrelProse,
  sanitizeUmbrelDescriptionText,
} from "../transpiler/manifest.ts";
import { PortAllocator } from "../transpiler/ports.ts";

describe("Transpiler Unit Tests", () => {
  it("PortAllocator avoids reserved Runtipi ports and maintains deterministic allocation", () => {
    const allocator = new PortAllocator([
      { port: 8015, runtipi_id: "archivebox" },
      { port: 3000, runtipi_id: "other" },
    ]);

    const port1 = allocator.allocatePort("adventurelog", 8015);
    expect(port1).not.toBe(8015);
    expect(port1).toBeGreaterThanOrEqual(18100);

    // Non-colliding port is preserved
    const port2 = allocator.allocatePort("agent-zero", 8910);
    expect(port2).toBe(8910);

    // Calling again for adventurelog returns the same allocated port
    expect(allocator.allocatePort("adventurelog", 8015)).toBe(port1);
  });

  it("parseUmbrelExports converts derive_entropy to random form_fields without required=true", () => {
    const exportsSh = `
export APP_SECRET_KEY=$(derive_entropy "\${app_entropy_identifier}-SECRET" | head -c32)
export STATIC_PORT="8080"
export DATA_SUBDIR="\${EXPORTS_APP_DATA_DIR}/storage"
`;
    const res = parseUmbrelExports(exportsSh, "SampleApp");
    expect(res.formFields).toHaveLength(1);
    expect(res.formFields[0]).toEqual({
      type: "random",
      label: "SampleApp secret key",
      min: 32,
      encoding: "hex",
      env_variable: "APP_SECRET_KEY",
    });
    expect((res.formFields[0] as any).required).toBeUndefined();
    expect(res.staticExports.STATIC_PORT).toBe("8080");
    expect(res.staticExports.DATA_SUBDIR).toBe("${APP_DATA_DIR}/data/storage");
  });

  it("mapUmbrelCategory maps all 10 Umbrel categories to valid Runtipi APP_CATEGORIES", () => {
    expect(mapUmbrelCategory("bitcoin")).toEqual(["finance"]);
    expect(mapUmbrelCategory("developer")).toEqual(["development"]);
    expect(mapUmbrelCategory("networking", "VPN service")).toEqual(["network", "security"]);
    expect(mapUmbrelCategory("files", "Ebook reader")).toEqual(["books", "utilities", "data"]);
  });

  it("transpileCompose removes app_proxy, strips @sha256, renames main service to appId, and rewrites DNS", () => {
    const umbrelCompose = {
      version: "3.7",
      services: {
        app_proxy: {
          environment: {
            APP_HOST: "my-app_web_1",
            APP_PORT: 3000,
          },
        },
        web: {
          user: "1000:1000",
          image: "ghcr.io/org/my-app:1.2.3@sha256:abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789",
          environment: {
            DB_HOST: "my-app_db_1",
            BACKEND_HOST: "postgres",
            DATABASE_URL: "postgres://user:pass@db:5432/mydb",
            POSTGRES_USER: "postgres",
            DB_TYPE: "postgres",
            PUBLIC_URL: "http://${DEVICE_DOMAIN_NAME}:8123",
            SECRET: "${APP_PASSWORD}",
            BITCOIN_HOST: "${APP_BITCOIN_NODE_IP}",
            CUSTOM_SERVER_URL: "http://mycustombackend:8000",
          },
          volumes: ["${APP_DATA_DIR}/data/app:/data", "${APP_DATA_DIR}/config.yml:/app/config.yml:ro"],
          depends_on: {
            db: { condition: "service_healthy" },
          },
        },
        postgres: {
          container_name: "mycustombackend",
          image: "postgres:16.2@sha256:2222222222222222222222222222222222222222222222222222222222222222",
        },
        db: {
          image: "postgres:16.2@sha256:1111111111111111111111111111111111111111111111111111111111111111",
          environment: ["POSTGRES_PASSWORD=secret"],
          healthcheck: {
            test: ["CMD-SHELL", "pg_isready -U postgres"],
            interval: "5s",
            timeout: "5s",
            retries: 5,
          },
        },
      },
    };

    const res = transpileCompose({
      appId: "my-app",
      appName: "My App",
      manifestPort: 8123,
      allocatedPort: 8123,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: true,
    });

    expect(res.mainImageTag).toBe("1.2.3");
    expect(res.uid).toBe(1000);
    expect(res.gid).toBe(1000);
    expect(res.composeYamlObj.services.app_proxy).toBeUndefined();
    expect(res.composeYamlObj.services["my-app"]).toBeDefined();
    expect(res.composeYamlObj.services["my-app"].image).toBe("ghcr.io/org/my-app:1.2.3");
    expect(res.composeYamlObj.services["my-app"].user).toBe("${APP_CONTAINER_USER:-1000:1000}");
    expect(res.composeYamlObj.services["my-app"]["x-runtipi"]).toEqual({
      internal_port: 3000,
      is_main: true,
      add_to_main_network: true,
    });
    expect(res.composeYamlObj.services["my-app"].environment).toContain("DB_HOST=my-app-db");
    expect(res.composeYamlObj.services["my-app"].environment).toContain("BACKEND_HOST=my-app-postgres");
    expect(res.composeYamlObj.services["my-app"].environment).toContain(
      "DATABASE_URL=postgres://user:pass@my-app-db:5432/mydb",
    );
    expect(res.composeYamlObj.services["my-app"].environment).toContain("POSTGRES_USER=postgres");
    expect(res.composeYamlObj.services["my-app"].environment).toContain("DB_TYPE=postgres");
    expect(res.composeYamlObj.services["my-app"].environment).toContain(
      "PUBLIC_URL=${APP_PROTOCOL:-http}://${APP_DOMAIN}",
    );
    expect(res.composeYamlObj.services["my-app"].environment).toContain(
      "CUSTOM_SERVER_URL=http://my-app-postgres:8000",
    );
    expect(res.composeYamlObj.services["my-app"].volumes).toContain(
      "${APP_DATA_DIR}/data/config.yml:/app/config.yml:ro",
    );
    expect(res.formFields.map((f) => f.env_variable)).toContain("APP_PASSWORD");
    expect(res.formFields.map((f) => f.env_variable)).toContain("APP_BITCOIN_NODE_IP");
    expect(res.formFields.map((f) => f.env_variable)).toContain("APP_CONTAINER_USER");
  });

  it("buildRuntipiConfigAndDescription generates valid Runtipi config.json", () => {
    const contractField = createFormFieldFromContract("APP_BITCOIN_NODE_IP")!;
    const { config, descriptionMd } = buildRuntipiConfigAndDescription({
      appId: "my-app",
      umbrelManifest: {
        id: "my-app",
        name: "My App",
        version: "1.2.3",
        tagline: "Awesome self-hosted tool",
        description:
          "First paragraph available at umbrel.local:8877/web/ and API docs at http://umbrel.local:8877/docs.\n\nSecond paragraph.",
        category: "developer",
        port: 8877,
        developer: 42,
        website: "https://example.com",
        repo: "",
        defaultUsername: "umbrel@umbrel.local",
        defaultPassword: "changeme",
      },
      allocatedPort: 18877,
      mainImageTag: "v1.2.3",
      formFields: [contractField],
      tipiVersion: 1,
      createdAt: 1700000000000,
      updatedAt: 1700000005000,
      uid: 1000,
      gid: 1000,
    });

    expect(config.id).toBe("my-app");
    expect(config.version).toBe("1.2.3");
    expect(config.author).toBe("42");
    expect(config.source).toBe("https://example.com");
    expect(config.categories).toEqual(["development"]);
    expect(config.description).toContain("<IP-DO-SERVIDOR>:18877/web/");
    expect(config.description).toContain("http://<IP-DO-SERVIDOR>:18877/docs");
    expect(descriptionMd).toContain("Default Credentials");
    expect(descriptionMd).toContain("admin@tipi.local");
  });

  it("resolves custom container_name in URLs and host environment variables", () => {
    const umbrelCompose = {
      version: "3.7",
      services: {
        web: {
          image: "ghcr.io/org/frontend:1.0.0",
          environment: {
            PUBLIC_SERVER_URL: "http://custombackendserver1:8000",
            BACKEND_API: "https://custombackendserver1:8000/api/v1",
            DB_HOST: "custom-postgres-db",
          },
          depends_on: ["server", "db"],
        },
        server: {
          image: "ghcr.io/org/backend:1.0.0",
          container_name: "custombackendserver1",
          environment: {
            PGHOST: "custom-postgres-db",
            DATABASE_URL: "postgres://user:pass@custom-postgres-db:5432/app",
          },
          depends_on: ["db"],
        },
        db: {
          image: "postgres:16",
          container_name: "custom-postgres-db",
        },
      },
    };

    const res = transpileCompose({
      appId: "my-travel-app",
      appName: "My Travel App",
      manifestPort: 8080,
      allocatedPort: 18080,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const webEnv = res.composeYamlObj.services["my-travel-app"].environment;
    expect(webEnv).toContain("PUBLIC_SERVER_URL=http://my-travel-app-server:8000");
    expect(webEnv).toContain("BACKEND_API=https://my-travel-app-server:8000/api/v1");
    expect(webEnv).toContain("DB_HOST=my-travel-app-db");

    const serverEnv = res.composeYamlObj.services["my-travel-app-server"].environment;
    expect(serverEnv).toContain("PGHOST=my-travel-app-db");
    expect(serverEnv).toContain("DATABASE_URL=postgres://user:pass@my-travel-app-db:5432/app");

    // Make sure container_name is not present on services in compose output
    expect(res.composeYamlObj.services["my-travel-app-server"].container_name).toBeUndefined();
    expect(res.composeYamlObj.services["my-travel-app-db"].container_name).toBeUndefined();

    // Verify composeJson as well
    const webJson = res.composeJson.services.find((s: any) => s.name === "my-travel-app");
    expect(webJson.environment).toContainEqual({
      key: "PUBLIC_SERVER_URL",
      value: "http://my-travel-app-server:8000",
    });
    expect(webJson.environment).toContainEqual({
      key: "DB_HOST",
      value: "my-travel-app-db",
    });
  });

  it("isDatabaseImage correctly identifies database images and excludes application images", () => {
    expect(isDatabaseImage("postgres:18.3-alpine")).toBe(true);
    expect(isDatabaseImage("ghcr.io/baosystems/postgis:15-3.5")).toBe(true);
    expect(isDatabaseImage("mariadb:11.8.2")).toBe(true);
    expect(isDatabaseImage("mysql:8.0")).toBe(true);
    expect(isDatabaseImage("mongo:4.4.6-bionic")).toBe(true);
    expect(isDatabaseImage("redis:8.0.3-alpine")).toBe(true);
    expect(isDatabaseImage("valkey/valkey:9")).toBe(true);

    expect(isDatabaseImage("johly/airtrail:v3.13.0")).toBe(false);
    expect(isDatabaseImage("node:18-alpine")).toBe(false);
    expect(isDatabaseImage("nginx:latest")).toBe(false);
  });

  it("transpileCompose strips user from database containers while preserving it on app containers", () => {
    const umbrelCompose = {
      version: "3.7",
      services: {
        app_proxy: {
          environment: {
            APP_HOST: "my-app_web_1",
            APP_PORT: "3000",
          },
        },
        web: {
          image: "custom/web-app:v1.0.0",
          user: "1000:1000",
        },
        db: {
          image: "postgres:18.3-alpine",
          user: "1000:1000",
        },
      },
    };

    const res = transpileCompose({
      appId: "sample-user-app",
      appName: "Sample User App",
      manifestPort: 3000,
      allocatedPort: 3256,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    // Web service keeps user parametrized as APP_CONTAINER_USER
    expect(res.composeYamlObj.services["sample-user-app"].user).toBe("${APP_CONTAINER_USER:-1000:1000}");
    const webJson = res.composeJson.services.find((s: any) => s.name === "sample-user-app");
    expect(webJson.user).toBe("${APP_CONTAINER_USER:-1000:1000}");

    // Database service MUST NOT have user
    expect(res.composeYamlObj.services["sample-user-app-db"].user).toBeUndefined();
    const dbJson = res.composeJson.services.find((s: any) => s.name === "sample-user-app-db");
    expect(dbJson.user).toBeUndefined();

    // Form field for container user is present because web service uses it
    expect(res.formFields.some((f) => f.env_variable === "APP_CONTAINER_USER")).toBe(true);
  });

  it("transpileCompose completely strips user and container user form field for airtrail", () => {
    const umbrelCompose = {
      version: "3.7",
      services: {
        web: {
          image: "johly/airtrail:v3.13.0",
          user: "1000:1000",
        },
      },
    };

    const res = transpileCompose({
      appId: "airtrail",
      appName: "AirTrail",
      manifestPort: 3000,
      allocatedPort: 3256,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    expect(res.composeYamlObj.services.airtrail.user).toBeUndefined();
    expect(res.composeJson.services[0].user).toBeUndefined();
    expect(res.formFields.some((f) => f.env_variable === "APP_CONTAINER_USER")).toBe(false);
    expect(res.uid).toBeUndefined();
    expect(res.gid).toBeUndefined();
  });

  it("replaceUmbrelProse and sanitizeUmbrelDescriptionText replace umbrelOS and Umbrel with Runtipi while preserving URLs and code blocks", () => {
    const raw = `
⚠️ Watch out for port conflicts between your custom Docker containers and your umbrelOS apps.
Arcane on Umbrel is designed for advanced users who want complete control over their containers.
Be mindful of port conflicts between your containers, Umbrel's system services, and other installed apps.
- **Username**: \`umbrel\`
- **Website**: https://docs.bffless.app/deployment/umbrel/
Access at umbrel.local:8080.
`;
    const sanitized = sanitizeUmbrelDescriptionText(raw, 8080, 18080);
    expect(sanitized).toContain("your custom Docker containers and your Runtipi apps.");
    expect(sanitized).toContain("Arcane on Runtipi is designed for advanced users");
    expect(sanitized).toContain("between your containers, Runtipi's system services");
    expect(sanitized).toContain("- **Username**: `umbrel`");
    expect(sanitized).toContain("https://docs.bffless.app/deployment/umbrel/");
    expect(sanitized).toContain("Access at <IP-DO-SERVIDOR>:18080");
    expect(sanitized).not.toMatch(/\bumbrelOS\b/i);
    expect(sanitized).not.toMatch(/\bUmbrel\b/);
  });

  it("buildRuntipiConfigAndDescription respects explicit defaultPassword even when APP_PASSWORD exists", () => {
    const umbrelManifest = {
      id: "arcane",
      name: "Arcane",
      version: "2.17.0",
      description: "An easy and modern Docker management platform",
      defaultUsername: "arcane",
      defaultPassword: "arcane-admin",
    };

    const formFieldsWithPassword: any[] = [
      {
        type: "random",
        label: "Arcane password",
        min: 32,
        env_variable: "APP_PASSWORD",
      },
    ];

    const res = buildRuntipiConfigAndDescription({
      appId: "arcane",
      umbrelManifest,
      allocatedPort: 3552,
      mainImageTag: "2.17.0",
      formFields: formFieldsWithPassword,
      tipiVersion: 1,
      createdAt: 1700000000000,
      updatedAt: 1700000005000,
    });

    expect(res.descriptionMd).toContain("- **Username**: `arcane`");
    expect(res.descriptionMd).toContain("- **Password**: `arcane-admin`");
    expect(res.descriptionMd).not.toContain("Generated automatically via the `APP_PASSWORD` field");
  });

  it("transpileCompose maps ENCRYPTION_KEY, SECRET_KEY and JWT_SECRET to dedicated random fields without creating APP_PASSWORD", () => {
    const umbrelCompose = {
      version: "3.7",
      services: {
        app: {
          image: "ghcr.io/sample/app:latest",
          environment: {
            ENCRYPTION_KEY: "${APP_PASSWORD}",
            SECRET_KEY: "${APP_PASSWORD}",
            JWT_SECRET_KEY: "${APP_PASSWORD}",
          },
        },
      },
    };

    const res = transpileCompose({
      appId: "sample",
      appName: "SampleApp",
      manifestPort: 8080,
      allocatedPort: 8080,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    expect(res.formFields.some((f) => f.env_variable === "APP_PASSWORD")).toBe(false);
    expect(
      res.formFields.some((f) => f.env_variable === "APP_ENCRYPTION_KEY" && f.label === "SampleApp encryption key"),
    ).toBe(true);
    expect(res.formFields.some((f) => f.env_variable === "APP_SECRET_KEY" && f.label === "SampleApp secret key")).toBe(
      true,
    );
    expect(res.formFields.some((f) => f.env_variable === "APP_JWT_SECRET" && f.label === "SampleApp JWT secret")).toBe(
      true,
    );

    const appSvc = res.composeJson.services.find((s: any) => s.name === "sample");
    const encEntry = appSvc.environment.find((e: any) => e.key === "ENCRYPTION_KEY");
    const secEntry = appSvc.environment.find((e: any) => e.key === "SECRET_KEY");
    const jwtEntry = appSvc.environment.find((e: any) => e.key === "JWT_SECRET_KEY");

    expect(encEntry.value).toBe("${APP_ENCRYPTION_KEY:-${APP_PASSWORD}}");
    expect(secEntry.value).toBe("${APP_SECRET_KEY:-${APP_PASSWORD}}");
    expect(jwtEntry.value).toBe("${APP_JWT_SECRET:-${APP_PASSWORD}}");
  });

  it("transpileCompose preserves upstream service names configured in PRESERVED_UPSTREAM_SERVICE_NAMES", () => {
    const umbrelCompose = {
      version: "3.7",
      services: {
        app_proxy: {
          environment: {
            APP_HOST: "bffless_nginx_1",
            APP_PORT: 5537,
          },
        },
        nginx: {
          image: "ghcr.io/bffless/ce-nginx:umbrel",
          depends_on: ["backend", "frontend"],
        },
        backend: {
          image: "ghcr.io/bffless/ce-backend:umbrel",
          environment: {
            BACKEND_HOST: "backend",
          },
        },
        frontend: {
          image: "ghcr.io/bffless/ce-frontend:umbrel",
          depends_on: ["backend"],
        },
      },
    };

    const res = transpileCompose({
      appId: "bffless",
      appName: "BFFless",
      manifestPort: 5537,
      allocatedPort: 5537,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    expect(res.composeYamlObj.services.backend).toBeDefined();
    expect(res.composeYamlObj.services.frontend).toBeDefined();
    expect(res.composeYamlObj.services["bffless-backend"]).toBeUndefined();
    expect(res.composeYamlObj.services.bffless.depends_on).toContain("backend");
    expect(res.composeYamlObj.services.bffless.depends_on).toContain("frontend");

    const minerRes = transpileCompose({
      appId: "miner-sentinel",
      appName: "MinerSentinel",
      manifestPort: 3082,
      allocatedPort: 3082,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "miner-sentinel_web_1", APP_PORT: 80 } },
          web: { image: "dcbert/minersentinel-frontend:v1.2.0", depends_on: ["backend"] },
          db: { image: "postgres:17.7" },
          backend: { image: "dcbert/minersentinel-backend:v1.2.0", depends_on: ["db"] },
          "data-service": { image: "dcbert/minersentinel-data-service:v1.2.0", depends_on: ["db", "backend"] },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(minerRes.composeYamlObj.services.backend).toBeDefined();
    expect(minerRes.composeYamlObj.services["data-service"]).toBeDefined();
    expect(minerRes.composeYamlObj.services["miner-sentinel-data-service"]).toBeUndefined();
    expect(minerRes.composeYamlObj.services["data-service"].depends_on["miner-sentinel-db"]).toEqual({
      condition: "service_healthy",
    });

    const auralogRes = transpileCompose({
      appId: "auralog",
      appName: "AuraLog",
      manifestPort: 3850,
      allocatedPort: 3850,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "auralog_web_1", APP_PORT: 80 } },
          web: { image: "ghcr.io/nillawafa/auralog:1.1.3", depends_on: ["proxy"] },
          proxy: { image: "ghcr.io/nillawafa/auralog-proxy:1.1.3" },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(auralogRes.composeYamlObj.services.proxy).toBeDefined();
    expect(auralogRes.composeYamlObj.services["auralog-proxy"]).toBeUndefined();
    expect(auralogRes.composeYamlObj.services.auralog.depends_on).toContain("proxy");

    const wavelogRes = transpileCompose({
      appId: "wavelog",
      appName: "Wavelog",
      manifestPort: 22784,
      allocatedPort: 22784,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "wavelog_web_1", APP_PORT: 80 } },
          web: { image: "ghcr.io/wavelog/wavelog:3.2.6", depends_on: ["wavelog-db"] },
          "wavelog-db": { image: "mariadb:11.4" },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(wavelogRes.composeYamlObj.services["wavelog-db"]).toBeDefined();
    expect(wavelogRes.composeYamlObj.services["wavelog-wavelog-db"]).toBeUndefined();

    const saifaRes = transpileCompose({
      appId: "saifa",
      appName: "Saifa",
      manifestPort: 9989,
      allocatedPort: 9989,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "saifa_fe_1", APP_PORT: 80 } },
          fe: { image: "patranakamo/saifa-fe:v1.3.2", depends_on: ["backend"] },
          backend: { image: "patranakamo/saifa-be:v1.3.3", depends_on: ["redis"] },
          redis: { image: "redis:7.2.4" },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(saifaRes.composeJson.services.find((s: any) => s.name === "saifa")?.command?.[0]).toContain(
      "http://saifa-backend:80",
    );
    expect(saifaRes.composeYamlObj.services.backend).toBeUndefined();

    const reittiRes = transpileCompose({
      appId: "reitti",
      appName: "Reitti",
      manifestPort: 20684,
      allocatedPort: 20684,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "reitti_reitti_1", APP_PORT: 8080 } },
          reitti: {
            image: "dedicatedcode/reitti:5.13.4",
            environment: { POSTGIS_HOST: "reitti_postgis_1" },
          },
          postgis: { image: "imresamu/postgis:17-3.5-alpine" },
          redis: { image: "redis:7.4.9-alpine" },
          "tile-cache": { image: "dedicatedcode/reitti-tile-cache:5.13.4" },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const reittiEnv = reittiRes.composeJson.services.find((s: any) => s.name === "reitti")?.environment || [];
    expect(reittiEnv.find((e: any) => e.key === "REDIS_HOST")?.value).toBe("reitti-redis");
    expect(reittiEnv.find((e: any) => e.key === "TILES_CACHE")?.value).toBe("http://reitti-tile-cache");
  });

  it("transpileCompose specializes FRIGATE_RTSP_PASSWORD into APP_RTSP_PASSWORD form_field", () => {
    const umbrelCompose = {
      version: "3.7",
      services: {
        frigate: {
          image: "ghcr.io/blakeblackshear/frigate:0.18.2",
          environment: {
            FRIGATE_RTSP_PASSWORD: "${APP_PASSWORD}",
          },
        },
      },
    };

    const res = transpileCompose({
      appId: "frigate",
      appName: "Frigate",
      manifestPort: 8971,
      allocatedPort: 5004,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    expect(res.formFields.some((f) => f.env_variable === "APP_PASSWORD")).toBe(false);
    expect(
      res.formFields.some((f) => f.env_variable === "APP_RTSP_PASSWORD" && f.label === "Frigate RTSP password"),
    ).toBe(true);
    const frigateSvc = res.composeJson.services.find((s: any) => s.name === "frigate");
    const rtspEnv = frigateSvc.environment.find((e: any) => e.key === "FRIGATE_RTSP_PASSWORD");
    expect(rtspEnv.value).toBe("${APP_RTSP_PASSWORD:-${APP_PASSWORD}}");
  });

  it("buildRuntipiConfigAndDescription documents console/logs credentials for frigate and avoids phantom APP_PASSWORD", () => {
    const { descriptionMd: frigateDesc } = buildRuntipiConfigAndDescription({
      appId: "frigate",
      umbrelManifest: {
        id: "frigate",
        name: "Frigate",
        version: "0.18.2",
        category: "automation",
        port: 8971,
        developer: "Blake Blackshear",
        deterministicPassword: true,
      },
      allocatedPort: 5004,
      mainImageTag: "0.18.2",
      formFields: [
        {
          type: "random",
          label: "Frigate RTSP password",
          env_variable: "APP_RTSP_PASSWORD",
        },
      ],
      tipiVersion: 1,
      createdAt: 1700000000000,
      updatedAt: 1700000005000,
    });

    expect(frigateDesc).toContain("console/logs");
    expect(frigateDesc).toContain("APP_RTSP_PASSWORD");
    expect(frigateDesc).not.toContain("Generated automatically via the `APP_PASSWORD` field");

    // An app with deterministicPassword: true but NO APP_PASSWORD field must NOT claim APP_PASSWORD
    const { descriptionMd: genericDesc } = buildRuntipiConfigAndDescription({
      appId: "sample-no-app-pass",
      umbrelManifest: {
        id: "sample-no-app-pass",
        name: "Sample App",
        version: "1.0.0",
        category: "utilities",
        port: 8080,
        developer: "Dev",
        deterministicPassword: true,
      },
      allocatedPort: 8080,
      mainImageTag: "1.0.0",
      formFields: [],
      tipiVersion: 1,
      createdAt: 1700000000000,
      updatedAt: 1700000005000,
    });

    expect(genericDesc).not.toContain("Generated automatically via the `APP_PASSWORD` field");
  });

  it("transpileCompose maps host-checking environment variables to configurable form field with default variables", () => {
    const umbrelCompose = {
      version: "3.7",
      services: {
        web: {
          image: "ghcr.io/cyclotruc/gitingest:v0.3.1",
          environment: {
            ALLOWED_HOSTS: "${DEVICE_DOMAIN_NAME},${DEVICE_HOSTNAME},${APP_GITINGEST_LOCAL_IPS}",
          },
        },
      },
    };

    const res = transpileCompose({
      appId: "gitingest",
      appName: "Gitingest",
      manifestPort: 8000,
      allocatedPort: 8895,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    expect(res.formFields.some((f) => f.env_variable === "local_ips")).toBe(false);
    expect(res.formFields.some((f) => f.env_variable === "APP_GITINGEST_LOCAL_IPS")).toBe(false);
    const hostField = res.formFields.find((f) => f.env_variable === "APP_ALLOWED_HOSTS");
    expect(hostField).toBeDefined();
    expect(hostField?.hint).toBe("Allowed hosts. Enter * to allow all.");
    expect(hostField?.default).toContain("${APP_DOMAIN}");
    expect(hostField?.default).toContain("${LOCAL_DOMAIN}");
    expect(hostField?.default).toContain("${INTERNAL_IP}");
    expect(hostField?.default).toContain("${APP_PORT}");

    const webSvc = res.composeJson.services.find((s: any) => s.name === "gitingest");
    const allowedHosts = webSvc.environment.find((e: any) => e.key === "ALLOWED_HOSTS");
    expect(allowedHosts.value).toContain("${APP_ALLOWED_HOSTS:-");
    expect(allowedHosts.value).toContain("${APP_DOMAIN}");
    expect(res.composeYamlObj.services.gitingest.environment[0]).toContain("ALLOWED_HOSTS=${APP_ALLOWED_HOSTS:-");
  });

  it("sanitizes hostname containing ports to RFC 1123 and transpile ulimits correctly", () => {
    const umbrelCompose = {
      version: "3.7",
      services: {
        web: {
          image: "gitlab/gitlab-ce:19.5.1-ce.0",
          hostname: "${DEVICE_DOMAIN_NAME}:8929",
          ulimits: {
            nofile: {
              soft: 4096,
              hard: 8192,
            },
          },
          environment: {
            GITLAB_OMNIBUS_CONFIG: "external_url 'http://${DEVICE_DOMAIN_NAME}:8929'",
          },
        },
      },
    };

    const res = transpileCompose({
      appId: "gitlab",
      appName: "GitLab",
      manifestPort: 8929,
      allocatedPort: 8929,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const gitlabSvc = res.composeJson.services.find((s: any) => s.name === "gitlab");
    expect(gitlabSvc).toBeDefined();
    expect(gitlabSvc.hostname).not.toContain(":");
    expect(gitlabSvc.hostname).toBe("gitlab");
    expect(gitlabSvc.ulimits).toEqual({
      nofile: {
        soft: 4096,
        hard: 8192,
      },
    });

    expect(res.composeYamlObj.services.gitlab.hostname).toBe("gitlab");
    expect(res.composeYamlObj.services.gitlab.ulimits).toEqual({
      nofile: {
        soft: 4096,
        hard: 8192,
      },
    });
    expect(res.composeYamlObj.services.gitlab.environment).toContain(
      "GITLAB_OMNIBUS_CONFIG=external_url '${APP_PROTOCOL:-http}://${APP_DOMAIN}'\ngitlab_rails['initial_root_password'] = '${APP_PASSWORD}'\ngitlab_rails['gitlab_shell_ssh_port'] = 2424\ngitlab_rails['nginx']['listen_port'] = 8929\ngitlab_rails['nginx']['listen_https'] = false",
    );
  });

  it("formatUrlSuffix formats path to always start with a slash or question mark", () => {
    expect(formatUrlSuffix("/chat")).toBe("/chat");
    expect(formatUrlSuffix("chat")).toBe("/chat");
    expect(formatUrlSuffix("/admin/")).toBe("/admin/");
    expect(formatUrlSuffix("admin/")).toBe("/admin/");
    expect(formatUrlSuffix("?offline=1")).toBe("?offline=1");
    expect(formatUrlSuffix("/")).toBeUndefined();
    expect(formatUrlSuffix("")).toBeUndefined();
    expect(formatUrlSuffix(undefined)).toBeUndefined();

    // Verify buildRuntipiConfigAndDescription includes formatted url_suffix
    const { config } = buildRuntipiConfigAndDescription({
      appId: "hermes-agent",
      umbrelManifest: {
        name: "Hermes Agent",
        version: "0.22.4",
        path: "/chat",
        category: "ai",
      },
      allocatedPort: 18790,
      mainImageTag: "0.22.4",
      createdAt: 1000,
      updatedAt: 2000,
      tipiVersion: 2,
      formFields: [],
    });
    expect(config.url_suffix).toBe("/chat");
  });
  it("parseUmbrelExports ignores IP/host shell commands and does not create random fields", () => {
    const exportsSh = `
export APP_HAFUSION_MACHINE_IP=$(hostname -I | awk '{print $1}')
export APP_SECRET=$(derive_entropy "key" | head -c32)
`;
    const res = parseUmbrelExports(exportsSh, "HA-Fusion");
    expect(res.formFields.some((f) => f.env_variable === "APP_HAFUSION_MACHINE_IP")).toBe(false);
    expect(res.staticExports.APP_HAFUSION_MACHINE_IP).toBe("host.docker.internal");
    expect(res.formFields.some((f) => f.env_variable === "APP_SECRET")).toBe(true);
  });

  it("transpileCompose normalizes extra_hosts with machine IP or APP_DOMAIN to host.docker.internal:host-gateway and configures HASS_URL", () => {
    const umbrelCompose = {
      version: "3.7",
      services: {
        fusion: {
          image: "ghcr.io/matt8707/ha-fusion:2024.10.1",
          ports: ["5023:5050"],
          environment: {
            HASS_URL: "http://${DEVICE_DOMAIN_NAME}:8123",
          },
          extra_hosts: ["${DEVICE_DOMAIN_NAME}:${APP_HAFUSION_MACHINE_IP}"],
        },
      },
    };

    const res = transpileCompose({
      appId: "home-assistant-fusion-ui",
      appName: "HA-Fusion",
      manifestPort: 5023,
      allocatedPort: 5023,
      umbrelCompose,
      staticExports: {
        APP_HAFUSION_MACHINE_IP: "host.docker.internal",
      },
      initialFormFields: [],
      hasDependencies: false,
    });

    const svc = res.composeJson.services.find((s: any) => s.name === "home-assistant-fusion-ui");
    expect(svc).toBeDefined();
    expect(svc.extraHosts).toEqual(["host.docker.internal:host-gateway"]);
    expect(res.composeYamlObj.services["home-assistant-fusion-ui"].extra_hosts).toEqual([
      "host.docker.internal:host-gateway",
    ]);

    const hassUrlEnv = svc.environment.find((e: any) => e.key === "HASS_URL");
    expect(hassUrlEnv.value).toBe("${HASS_URL:-http://homeassistant-1:8123}");

    const hassField = res.formFields.find((f) => f.env_variable === "HASS_URL");
    expect(hassField).toBeDefined();
    expect(hassField?.default).toBe("http://homeassistant-1:8123");
    expect(svc.internalPort).toBe(5050);
  });

  it("extracts :-fallback properly and assigns it as formField default instead of 'default'", () => {
    const umbrelCompose = {
      services: {
        app_proxy: {
          environment: { APP_HOST: "my-app_web_1", APP_PORT: 8080 },
        },
        web: {
          image: "example/app:1.0",
          environment: {
            BACKEND_TYPE: "${APP_BACKEND_TYPE:-LDK}",
            OPTIONAL_PORT: "${APP_CUSTOM_PORT:-8080}",
            EMPTY_FALLBACK: "${APP_OPTIONAL_FLAG:-}",
          },
        },
      },
    };

    const res = transpileCompose({
      appId: "my-app",
      appName: "My App",
      manifestPort: 8080,
      allocatedPort: 8080,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const backendField = res.formFields.find((f) => f.env_variable === "APP_BACKEND_TYPE");
    expect(backendField).toBeDefined();
    expect(backendField?.default).toBe("LDK");

    const portField = res.formFields.find((f) => f.env_variable === "APP_CUSTOM_PORT");
    expect(portField).toBeDefined();
    expect(portField?.default).toBe("8080");

    const emptyField = res.formFields.find((f) => f.env_variable === "APP_OPTIONAL_FLAG");
    expect(emptyField).toBeDefined();
    expect(emptyField?.default).toBe("");
  });

  it("sanitizes broken /curl healthchecks and downgrades depends_on condition to service_started", () => {
    const umbrelCompose = {
      services: {
        app_proxy: {
          environment: { APP_HOST: "wanderer_web_1", APP_PORT: 3000 },
        },
        web: {
          image: "example/web:1.0",
          depends_on: {
            db: { condition: "service_healthy" },
          },
        },
        db: {
          image: "example/db:1.0",
          healthcheck: {
            test: ["CMD", "/curl", "--fail", "http://localhost:8090/health"],
            interval: "15s",
          },
        },
      },
    };

    const res = transpileCompose({
      appId: "wanderer",
      appName: "Wanderer",
      manifestPort: 3000,
      allocatedPort: 3000,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const dbSvc = res.composeJson.services.find((s: any) => s.name === "wanderer-db");
    expect(dbSvc?.healthCheck).toBeUndefined();

    const webSvc = res.composeJson.services.find((s: any) => s.name === "wanderer");
    expect(webSvc?.dependsOn).toEqual({
      "wanderer-db": { condition: "service_started" },
    });
  });

  it("resolves multi-pass chained staticExports and URL-encoded hostnames", () => {
    const umbrelCompose = {
      services: {
        app_proxy: {
          environment: { APP_HOST: "pool_web_1", APP_PORT: 3000 },
        },
        web: {
          image: "example/pool-web:1.0",
          environment: {
            DATABASE_URL: "${APP_DATABASE_URL}",
          },
        },
        db: {
          image: "postgres:16",
        },
      },
    };

    const res = transpileCompose({
      appId: "pool",
      appName: "Pool",
      manifestPort: 3000,
      allocatedPort: 3000,
      umbrelCompose,
      staticExports: {
        APP_DB_USER: "myuser",
        APP_DB_PASS: "mypassword",
        APP_DB_HOST: "pool%5Fdb%5F1",
        APP_DATABASE_URL: "postgres://${APP_DB_USER}:${APP_DB_PASS}@${APP_DB_HOST}:5432/mydb",
      },
      initialFormFields: [],
      hasDependencies: false,
    });

    const webSvc = res.composeJson.services.find((s: any) => s.name === "pool");
    const dbUrl = webSvc?.environment.find((e: any) => e.key === "DATABASE_URL");
    expect(dbUrl?.value).toBe("postgres://myuser:mypassword@pool-db:5432/mydb");
    expect(res.formFields.some((f) => f.env_variable === "APP_DB_USER")).toBe(false);
  });

  it("parseUmbrelExports assigns semantic types to subshell variables based on naming convention", () => {
    const exportsSh = `
export ELEMENTS_DATA_DIR="$(readlink -f /path)/elements/data"
export APP_TAILSCALE_URL="http://$(hostname 2>/dev/null)"
export APP_SVC_PORT="$(echo 8080)"
export APP_ADMIN_USER="$(whoami)"
export APP_SECRET_KEY="$(openssl rand -hex 16)"
`;
    const res = parseUmbrelExports(exportsSh, "TestApp");
    const dirField = res.formFields.find((f) => f.env_variable === "ELEMENTS_DATA_DIR");
    expect(dirField?.type).toBe("text");
    expect(dirField?.default).toBe("/data/elements");

    const urlField = res.formFields.find((f) => f.env_variable === "APP_TAILSCALE_URL");
    expect(urlField?.type).toBe("text");
    expect(urlField?.default).toBe("");

    const portField = res.formFields.find((f) => f.env_variable === "APP_SVC_PORT");
    expect(portField?.type).toBe("text");
    expect(portField?.default).toBe("8080");

    const userField = res.formFields.find((f) => f.env_variable === "APP_ADMIN_USER");
    expect(userField?.type).toBe("text");
    expect(userField?.default).toBe("tipi");

    const secretField = res.formFields.find((f) => f.env_variable === "APP_SECRET_KEY");
    expect(secretField?.type).toBe("random");
  });

  it("handles nested balanced ${VAR:-${INNER}} fallbacks and normalizes unbraced $BUILTIN variables", () => {
    const umbrelCompose = {
      services: {
        app_proxy: {
          environment: { APP_HOST: "myapp_web_1", APP_PORT: 8080 },
        },
        web: {
          image: "example/myapp:1.0.0",
          volumes: ["$APP_DATA_DIR/data:/data"],
          environment: {
            PUBLIC_URL: "${CUSTOM_BASE_URL:-http://${APP_DOMAIN:-localhost}:${INNER_PORT:-9090}}",
            RAW_DOMAIN: "$APP_DOMAIN",
            ESCAPED_VAL: "$$DO_NOT_TOUCH",
          },
        },
      },
    };

    const res = transpileCompose({
      appId: "myapp",
      appName: "MyApp",
      manifestPort: 8080,
      allocatedPort: 8080,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const svc = res.composeJson.services.find((s: any) => s.name === "myapp");
    expect(svc?.volumes[0]?.hostPath).toBe("${APP_DATA_DIR}/data");

    const publicUrlEnv = svc?.environment.find((e: any) => e.key === "PUBLIC_URL");
    expect(publicUrlEnv?.value).toBe("${CUSTOM_BASE_URL}");
    const rawDomainEnv = svc?.environment.find((e: any) => e.key === "RAW_DOMAIN");
    expect(rawDomainEnv?.value).toBe("${APP_DOMAIN}");
    const escapedEnv = svc?.environment.find((e: any) => e.key === "ESCAPED_VAL");
    expect(escapedEnv?.value).toBe("$$DO_NOT_TOUCH");

    const customField = res.formFields.find((f) => f.env_variable === "CUSTOM_BASE_URL");
    expect(customField?.default).toBe("http://${APP_DOMAIN:-localhost}:${INNER_PORT}");
    const innerPortField = res.formFields.find((f) => f.env_variable === "INNER_PORT");
    expect(innerPortField?.default).toBe("9090");
  });

  it("preserves both UDP and TCP addPorts when UDP appears before TCP on the same hostPort", () => {
    const umbrelCompose = {
      services: {
        app_proxy: {
          environment: { APP_HOST: "frigate_frigate_1", APP_PORT: 8971 },
        },
        frigate: {
          image: "ghcr.io/blakeblackshear/frigate:0.18.2",
          ports: ["8555:8555/udp", "8555:8555/tcp", "8554:8554/tcp"],
          environment: {
            FRIGATE_RTSP_PASSWORD: "${APP_PASSWORD}",
          },
        },
      },
    };

    const res = transpileCompose({
      appId: "frigate",
      appName: "Frigate",
      manifestPort: 8971,
      allocatedPort: 8971,
      umbrelCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const svc = res.composeJson.services.find((s: any) => s.name === "frigate");
    expect(svc?.shmSize).toBe("256mb");
    expect(svc?.addPorts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ hostPort: 8555, containerPort: 8555, udp: true, tcp: false }),
        expect.objectContaining({ hostPort: 8555, containerPort: 8555, tcp: true }),
        expect.objectContaining({ hostPort: 8554, containerPort: 8554, tcp: true }),
      ]),
    );
    expect(svc?.addPorts).toHaveLength(3);
  });

  it("copyAndPrepareAppDataFiles rewrites upstream service hostnames inside nginx/config files", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-data-test-"));
    try {
      const srcDir = path.join(tmpDir, "src");
      const destDir = path.join(tmpDir, "dest");
      fs.mkdirSync(path.join(srcDir, "config"), { recursive: true });
      fs.writeFileSync(
        path.join(srcDir, "config", "nginx.conf"),
        "upstream wger { server wger_web_1:8000; }\nupstream ps { server wger_powersync_1:8080; }\n",
        "utf8",
      );

      copyAndPrepareAppDataFiles(srcDir, destDir, "wger", {
        web: "wger-web",
        powersync: "wger-powersync",
      });

      const copied = fs.readFileSync(path.join(destDir, "data", "config", "nginx.conf"), "utf8");
      expect(copied).toContain("server wger-web:8000;");
      expect(copied).toContain("server wger-powersync:8080;");
      expect(copied).not.toContain("wger_web_1");
      expect(copied).not.toContain("wger_powersync_1");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("splitShellStatements handles nested quotes inside subshells, case/esac in subshells, and conditional depths", () => {
    const script = `
export APP_OPENREADER_PLAYBACK_SECRET="$(derive_entropy "\${app_entropy_identifier}-tts-playback")"
export APP_OPENREADER_NGINX_DOLLAR='$'
ips_with_port=$(for ip in $local_ips; do
  if [[ "$ip" == *:* ]]; then
    echo -n "http://[$ip]:$APP_OPENREADER_PORT,"
  fi
done | sed 's/,$//')
export APP_LNDG_CSRF_TRUSTED_ORIGINS="$(
  for host in "\${DEVICE_DOMAIN_NAME}"; do
    case "$host" in
      ""|*[!a-zA-Z0-9.:-]*) continue ;;
    esac
    case "$host" in
      *:*) host="[$host]" ;;
    esac
    printf 'https://%s' "$host"
  done
)"
if [ "$cond" = "1" ]; then
  export CONDITIONAL_VAR="should_skip"
elif [ "$cond" = "2" ]; then
  export CONDITIONAL_VAR_2="also_skip"
else
  {
    export BLOCK_VAR="nested_skip"
  } || true
fi
export AFTER_IF="top_level_keyword if then fi"
`;

    const stmts = splitShellStatements(script);
    const playback = stmts.find((s) => s.text.includes("APP_OPENREADER_PLAYBACK_SECRET"));
    const dollar = stmts.find((s) => s.text.includes("APP_OPENREADER_NGINX_DOLLAR"));
    const lndg = stmts.find((s) => s.text.includes("APP_LNDG_CSRF_TRUSTED_ORIGINS"));
    const cond1 = stmts.find((s) => s.text.includes("CONDITIONAL_VAR="));
    const cond2 = stmts.find((s) => s.text.includes("CONDITIONAL_VAR_2="));
    const blockVar = stmts.find((s) => s.text.includes("BLOCK_VAR="));
    const afterIf = stmts.find((s) => s.text.includes("AFTER_IF="));

    expect(playback?.conditionalDepth).toBe(0);
    expect(dollar?.conditionalDepth).toBe(0);
    expect(lndg?.conditionalDepth).toBe(0);
    expect(cond1?.conditionalDepth).toBeGreaterThan(0);
    expect(cond2?.conditionalDepth).toBeGreaterThan(0);
    expect(blockVar?.conditionalDepth).toBeGreaterThan(0);
    expect(afterIf?.conditionalDepth).toBe(0);

    const parsed = parseUmbrelExports(script, "Sample");
    expect(parsed.staticExports.APP_OPENREADER_NGINX_DOLLAR).toBe("$");
    expect(parsed.staticExports.AFTER_IF).toBe("top_level_keyword if then fi");
    expect(parsed.staticExports.CONDITIONAL_VAR).toBeUndefined();
    expect(parsed.staticExports.CONDITIONAL_VAR_2).toBeUndefined();
    expect(parsed.staticExports.BLOCK_VAR).toBeUndefined();

    const csrfField = parsed.formFields.find((f) => f.env_variable === "APP_LNDG_CSRF_TRUSTED_ORIGINS");
    expect(csrfField?.type).toBe("text");
    expect(csrfField?.default).toBe("");
  });

  it("copyAndPrepareAppDataFiles selectively strips unreferenced .template files, preserves referenced templates, rewrites torrc SocksPolicy, and keeps +x permissions", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-tpl-test-"));
    try {
      const srcDir = path.join(tmpDir, "src");
      const destDir = path.join(tmpDir, "dest");
      fs.mkdirSync(path.join(srcDir, "nginx"), { recursive: true });

      fs.writeFileSync(
        path.join(srcDir, "nginx.conf.template"),
        "map ${APP_NGINX_DOLLAR}host { proxy_pass http://myapp_web_1:3000; }",
        "utf8",
      );
      fs.writeFileSync(
        path.join(srcDir, "nginx", "preserved.conf.template"),
        "upstream u { server myapp_api_1:8080; }",
        "utf8",
      );
      fs.writeFileSync(
        path.join(srcDir, "torrc.template"),
        "SocksPort 0.0.0.0:9050\nSocksPolicy accept $APP_MYAPP_WEB_IP\nHiddenServicePort 5223 $APP_MYAPP_WEB_IP:5223\n",
        "utf8",
      );
      const scriptPath = path.join(srcDir, "entrypoint.sh");
      fs.writeFileSync(scriptPath, "#!/bin/sh\necho ok\n", "utf8");
      fs.chmodSync(scriptPath, 0o755);

      copyAndPrepareAppDataFiles(
        srcDir,
        destDir,
        "myapp",
        { web: "myapp", api: "myapp-api" },
        {
          resolvedStaticExports: {
            APP_NGINX_DOLLAR: "$",
            APP_MYAPP_WEB_IP: "myapp",
          },
          keepTor: true,
          referencedTemplates: new Set(["preserved.conf.template"]),
        },
      );

      // Unreferenced nginx.conf.template -> stripped to data/nginx.conf and interpolated
      const strippedNginx = path.join(destDir, "data", "nginx.conf");
      expect(fs.existsSync(strippedNginx)).toBe(true);
      expect(fs.existsSync(path.join(destDir, "data", "nginx.conf.template"))).toBe(false);
      expect(fs.readFileSync(strippedNginx, "utf8")).toBe("map $host { proxy_pass http://myapp:3000; }");

      // Referenced preserved.conf.template -> keeps .template filename
      const keptTpl = path.join(destDir, "data", "nginx", "preserved.conf.template");
      expect(fs.existsSync(keptTpl)).toBe(true);
      expect(fs.readFileSync(keptTpl, "utf8")).toBe("upstream u { server myapp-api:8080; }");

      // torrc.template -> stripped to data/torrc and SocksPolicy converted to RFC1918 CIDRs
      const torrcOut = fs.readFileSync(path.join(destDir, "data", "torrc"), "utf8");
      expect(torrcOut).toContain("SocksPolicy accept 10.0.0.0/8");
      expect(torrcOut).toContain("SocksPolicy accept 172.16.0.0/12");
      expect(torrcOut).toContain("SocksPolicy accept 192.168.0.0/16");
      expect(torrcOut).toContain("HiddenServicePort 5223 myapp:5223");

      // Executable permission bit preserved (NTFS on win32 does not track POSIX +x bits)
      const destEntryPath = path.join(destDir, "data", "entrypoint.sh");
      expect(fs.existsSync(destEntryPath)).toBe(true);
      if (process.platform !== "win32") {
        const destEntryStat = fs.statSync(destEntryPath);
        expect(destEntryStat.mode & 0o111).toBeGreaterThan(0);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("shouldKeepTorSidecar distinguishes self-contained tor sidecars from shared Umbrel tor containers", () => {
    expect(
      shouldKeepTorSidecar({
        tor: {
          image: "ghcr.io/getumbrel/tor:0.4.9",
          volumes: ["${APP_DATA_DIR}/torrc:/etc/tor/torrc:ro", "${APP_DATA_DIR}/data/tor:/data"],
        },
        smp: {
          image: "simplexchat/smp-server:v7",
          depends_on: ["tor"],
          volumes: ["${APP_DATA_DIR}/data/tor:/tor:ro"],
        },
      }),
    ).toBe(true);

    expect(
      shouldKeepTorSidecar({
        tor: {
          image: "ghcr.io/getumbrel/tor:0.4.9",
          volumes: ["${TOR_DATA_DIR}:/data"],
        },
        web: {
          image: "example/web:1.0",
          depends_on: ["tor"],
        },
      }),
    ).toBe(false);
  });

  it("transpileCompose rewrites host-networked sidecar loopback targets, deduplicates CSV origins & env keys, and applies app overrides", () => {
    const omadaCompose = {
      services: {
        server: {
          image: "mbentley/omada-controller:6.3.0.111",
          network_mode: "host",
        },
        web: {
          image: "caddy:2.11.9-alpine",
          network_mode: "host",
          command: ["sh", "-c", "reverse_proxy https://127.0.0.1:8043"],
          environment: {
            ORIGINS:
              "http://${DEVICE_DOMAIN_NAME}:8074,https://${DEVICE_DOMAIN_NAME}:8074,http://${DEVICE_HOSTNAME}:8074",
          },
        },
      },
    };

    const omadaRes = transpileCompose({
      appId: "omada-controller",
      appName: "Omada Controller",
      manifestPort: 8074,
      allocatedPort: 8074,
      umbrelCompose: omadaCompose,
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const omadaMain = omadaRes.composeJson.services.find((s: any) => s.isMain);
    const omadaServer = omadaRes.composeJson.services.find((s: any) => s.name === "omada-controller-server");
    expect(omadaMain?.extraHosts).toContain("host.docker.internal:host-gateway");
    expect(omadaMain?.command?.[2]).toContain("https://host.docker.internal:8043");
    expect(omadaServer?.networkMode).toBe("host");
    const originsEnv = omadaMain?.environment?.find((e: any) => e.key === "ORIGINS")?.value;
    expect(originsEnv).toBe("${APP_PROTOCOL:-http}://${APP_DOMAIN},http://${LOCAL_DOMAIN}:${APP_PORT}");

    const hermitRes = transpileCompose({
      appId: "hermitstash",
      appName: "HermitStash",
      manifestPort: 3081,
      allocatedPort: 3081,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "hermitstash_web_1", APP_PORT: 3000 } },
          web: {
            image: "ghcr.io/dotcoocoo/hermitstash:1.15.13",
            environment: {
              TRUST_PROXY: "10.21.0.0/16",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const hermitEnv = hermitRes.composeJson.services[0].environment.find((e: any) => e.key === "TRUST_PROXY");
    expect(hermitEnv?.value).toBe("172.16.0.0/12");
  });

  it("areRenderedAppsSemanticallyEqual ignores tipi_version/timestamps but detects file mode, compose, and data diffs", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-sem-diff-"));
    try {
      const appA = path.join(tmpDir, "a");
      const appB = path.join(tmpDir, "b");
      for (const dir of [appA, appB]) {
        fs.mkdirSync(path.join(dir, "metadata"), { recursive: true });
        fs.mkdirSync(path.join(dir, "data"), { recursive: true });
        fs.writeFileSync(path.join(dir, "docker-compose.json"), '{"schemaVersion":2,"services":[]}\n');
        fs.writeFileSync(path.join(dir, "docker-compose.yml"), "services: {}\n");
        fs.writeFileSync(path.join(dir, "metadata", "description.md"), "desc\n");
        fs.writeFileSync(path.join(dir, "data", "run.sh"), "#!/bin/sh\n");
        fs.chmodSync(path.join(dir, "data", "run.sh"), 0o755);
      }

      const baseCfg = { id: "demo", version: "1.0.0", port: 8080 };
      fs.writeFileSync(
        path.join(appA, "config.json"),
        JSON.stringify({ ...baseCfg, tipi_version: 1, created_at: 1000, updated_at: 2000 }),
      );
      fs.writeFileSync(
        path.join(appB, "config.json"),
        JSON.stringify({ ...baseCfg, tipi_version: 9, created_at: 1000, updated_at: 9999 }),
      );

      expect(normalizeConfigForDiff({ ...baseCfg, tipi_version: 5, created_at: 1, updated_at: 2 })).toEqual(baseCfg);
      expect(areRenderedAppsSemanticallyEqual(appA, appB)).toBe(true);

      // Flipping executable bit should break semantic equality on POSIX filesystems
      if (process.platform !== "win32") {
        fs.chmodSync(path.join(appB, "data", "run.sh"), 0o644);
        expect(areRenderedAppsSemanticallyEqual(appA, appB)).toBe(false);
        fs.chmodSync(path.join(appB, "data", "run.sh"), 0o755);
      }

      // Data and compose diffs should break semantic equality on all platforms
      fs.writeFileSync(path.join(appB, "data", "run.sh"), "#!/bin/sh\necho changed\n");
      expect(areRenderedAppsSemanticallyEqual(appA, appB)).toBe(false);
      fs.writeFileSync(path.join(appB, "data", "run.sh"), "#!/bin/sh\n");
      if (process.platform !== "win32") {
        fs.chmodSync(path.join(appB, "data", "run.sh"), 0o755);
      }
      expect(areRenderedAppsSemanticallyEqual(appA, appB)).toBe(true);

      fs.writeFileSync(path.join(appB, "docker-compose.yml"), "services:\n  demo: {}\n");
      expect(areRenderedAppsSemanticallyEqual(appA, appB)).toBe(false);

      // Also verify generateReadme returns string cleanly without spurious rewrite
      fs.writeFileSync(path.join(tmpDir, "README.md"), "initial");
      const r1 = generateReadme({ rootDir: tmpDir, entries: [], skippedBlacklistCount: 0 });
      const r2 = generateReadme({ rootDir: tmpDir, entries: [], skippedBlacklistCount: 0 });
      expect(r1).toBe(r2);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("strips @sha256 digests from IMAGE env variables and inline commands (appwrite)", () => {
    const res = transpileCompose({
      appId: "appwrite",
      appName: "Appwrite",
      manifestPort: 8197,
      allocatedPort: 8197,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "appwrite_web_1", APP_PORT: 80 } },
          web: { image: "nginx:1.30.8-alpine@sha256:8eb04fe3b385090e9aa02961f77398ad09b6bf33ab07f6669a5bb7acce22c0d3" },
          "openruntimes-executor": {
            image: "docker:29.10.1-cli@sha256:4e60c31615e83523afbb59773b25d055c0da9edcd5f80a4c6a6eebad49de1a25",
            environment: {
              IMAGE:
                "openruntimes/executor:1.3.7@sha256:510073849d19c783a83c64b57799c52ae0c2dfc4a348249c917628b48d4e16fd",
              UNTAGGED_IMAGE: "alpine@sha256:4bcff63911fcb4448bd4fdacec207030997caf25e9bea4045fa6c8c44de311d1",
              EXTRA_IMAGES:
                "ghcr.io/a/b:1.0@sha256:1111111111111111111111111111111111111111111111111111111111111111,ghcr.io/a/c:2.0",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const execSvc = res.composeJson.services.find((s: any) => s.name === "appwrite-openruntimes-executor");
    expect(execSvc?.environment.find((e: any) => e.key === "IMAGE")?.value).toBe("openruntimes/executor:1.3.7");
    expect(execSvc?.environment.find((e: any) => e.key === "UNTAGGED_IMAGE")?.value).toBe("alpine:latest");
    expect(execSvc?.environment.find((e: any) => e.key === "EXTRA_IMAGES")?.value).toBe(
      "ghcr.io/a/b:1.0,ghcr.io/a/c:2.0",
    );
    expect(JSON.stringify(res.composeJson)).not.toContain("@sha256:");
    expect(JSON.stringify(res.composeYamlObj)).not.toContain("@sha256:");
  });

  it("infers Bitcoin Cash Node, Fulcrum (BCH), and Namecoin external contracts from upstream exports and compose", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-contracts-"));
    try {
      // Provider 1: bitcoin-cash-node
      fs.mkdirSync(path.join(tmpDir, "bitcoin-cash-node"), { recursive: true });
      fs.writeFileSync(
        path.join(tmpDir, "bitcoin-cash-node", "umbrel-app.yml"),
        "id: bitcoin-cash-node\nname: Bitcoin Cash Node\nport: 8332\n",
      );
      fs.writeFileSync(
        path.join(tmpDir, "bitcoin-cash-node", "exports.sh"),
        [
          'export APP_BITCOIN_CASH_NODE_NODE_IP="10.21.22.2"',
          'export APP_BITCOIN_CASH_NODE_RPC_PORT="8332"',
          'export APP_BITCOIN_CASH_NODE_RPC_USER="umbrel"',
          'BCH_PASS="$(derive_entropy "${app_entropy_identifier}-rpc-pass")"',
          'export APP_BITCOIN_CASH_NODE_RPC_PASS="${BCH_PASS}"',
        ].join("\n"),
      );
      fs.writeFileSync(
        path.join(tmpDir, "bitcoin-cash-node", "docker-compose.yml"),
        [
          "services:",
          "  app_proxy:",
          "    environment:",
          "      APP_HOST: bitcoin-cash-node_web_1",
          "      APP_PORT: 8332",
          "  web:",
          "    image: getumbrel/bch-ui:1.0",
          "  bitcoind:",
          "    image: zquestz/bitcoin-cash-node:28.0.1",
          "    networks:",
          "      default:",
          '        ipv4_address: "${APP_BITCOIN_CASH_NODE_NODE_IP}"',
        ].join("\n"),
      );

      // Provider 2: fulcrum-bch
      fs.mkdirSync(path.join(tmpDir, "fulcrum-bch"), { recursive: true });
      fs.writeFileSync(
        path.join(tmpDir, "fulcrum-bch", "umbrel-app.yml"),
        "id: fulcrum-bch\nname: Fulcrum (BCH)\nport: 50021\n",
      );
      fs.writeFileSync(
        path.join(tmpDir, "fulcrum-bch", "exports.sh"),
        ['export APP_FULCRUM_BCH_NODE_IP="10.21.22.5"', 'export APP_FULCRUM_BCH_NODE_PORT="50021"'].join("\n"),
      );
      fs.writeFileSync(
        path.join(tmpDir, "fulcrum-bch", "docker-compose.yml"),
        [
          "services:",
          "  app_proxy:",
          "    environment:",
          "      APP_HOST: fulcrum-bch_web_1",
          "      APP_PORT: 50021",
          "  web:",
          "    image: getumbrel/fulcrum-ui:1.0",
          "  fulcrum:",
          "    image: cculianu/fulcrum:1.11.0",
          "    networks:",
          "      default:",
          "        ipv4_address: $APP_FULCRUM_BCH_NODE_IP",
        ].join("\n"),
      );

      // Provider 3: namecoin
      fs.mkdirSync(path.join(tmpDir, "namecoin"), { recursive: true });
      fs.writeFileSync(path.join(tmpDir, "namecoin", "umbrel-app.yml"), "id: namecoin\nname: Namecoin\nport: 8336\n");
      fs.writeFileSync(
        path.join(tmpDir, "namecoin", "exports.sh"),
        [
          'export APP_NAMECOIN_NODE_IP="10.21.21.9"',
          'export APP_NAMECOIN_RPC_PORT="8336"',
          'export APP_NAMECOIN_RPC_USER="umbrel"',
          'NMC_PASS="$(derive_entropy "${app_entropy_identifier}-rpc-pass")"',
          'export APP_NAMECOIN_RPC_PASS="${NMC_PASS}"',
        ].join("\n"),
      );
      fs.writeFileSync(
        path.join(tmpDir, "namecoin", "docker-compose.yml"),
        [
          "services:",
          "  namecoind:",
          "    image: mstrofnone/namecoin:27.0",
          "    networks:",
          "      default:",
          "        ipv4_address: $APP_NAMECOIN_NODE_IP",
        ].join("\n"),
      );

      const catalog = buildUpstreamContractCatalog(tmpDir);

      // Consumer 1: bch-explorer with explicit dependencies
      const bchRes = transpileCompose({
        appId: "bch-explorer",
        appName: "BCH Explorer",
        manifestPort: 3019,
        allocatedPort: 3019,
        umbrelCompose: {
          services: {
            app_proxy: { environment: { APP_HOST: "bch-explorer_web_1", APP_PORT: 8080 } },
            web: { image: "ghcr.io/danhaus93-ops/bch-explorer-frontend:1.0.0" },
            api: {
              image: "ghcr.io/danhaus93-ops/bch-explorer-backend:1.0.0",
              environment: {
                CORE_RPC_HOST: "${APP_BITCOIN_CASH_NODE_NODE_IP}",
                CORE_RPC_PORT: "${APP_BITCOIN_CASH_NODE_RPC_PORT}",
                CORE_RPC_USERNAME: "${APP_BITCOIN_CASH_NODE_RPC_USER}",
                CORE_RPC_PASSWORD: "${APP_BITCOIN_CASH_NODE_RPC_PASS}",
                ELECTRUM_HOST: "${APP_FULCRUM_BCH_NODE_IP}",
                ELECTRUM_PORT: "${APP_FULCRUM_BCH_NODE_PORT}",
              },
            },
          },
        },
        staticExports: {},
        initialFormFields: [],
        hasDependencies: true,
        dependencyContracts: resolveContractsForApp(catalog, "bch-explorer", ["bitcoin-cash-node", "fulcrum-bch"]),
      });

      expect(bchRes.formFields.some((f) => f.default === "default")).toBe(false);
      expect(bchRes.formFields.find((f) => f.env_variable === "APP_BITCOIN_CASH_NODE_NODE_IP")?.default).toBe(
        "bitcoin-cash-node-bitcoind",
      );
      expect(bchRes.formFields.find((f) => f.env_variable === "APP_BITCOIN_CASH_NODE_RPC_PORT")?.default).toBe(8332);
      expect(bchRes.formFields.find((f) => f.env_variable === "APP_FULCRUM_BCH_NODE_IP")?.default).toBe(
        "fulcrum-bch-fulcrum",
      );
      expect(bchRes.formFields.find((f) => f.env_variable === "APP_FULCRUM_BCH_NODE_PORT")?.default).toBe(50021);
      expect(bchRes.composeJson.services.find((s: any) => s.isMain)?.addToMainNetwork).toBe(true);

      // Consumer 2: namecoin-electrumx even if dependencies list is empty (uses global APP_* contract fallback)
      const nmcRes = transpileCompose({
        appId: "namecoin-electrumx",
        appName: "Namecoin ElectrumX",
        manifestPort: 18084,
        allocatedPort: 18084,
        umbrelCompose: {
          services: {
            app_proxy: { environment: { APP_HOST: "namecoin-electrumx_web_1", APP_PORT: 18081 } },
            web: { image: "ghcr.io/mstrofnone/namecoin-electrumx-umbrel-web:1.16.0" },
            electrumx: {
              image: "ghcr.io/mstrofnone/namecoin-electrumx:1.16.0",
              environment: {
                DAEMON_URL:
                  "http://${APP_NAMECOIN_RPC_USER}:${APP_NAMECOIN_RPC_PASS}@${APP_NAMECOIN_NODE_IP}:${APP_NAMECOIN_RPC_PORT}/",
              },
            },
          },
        },
        staticExports: {},
        initialFormFields: [],
        hasDependencies: false,
        dependencyContracts: resolveContractsForApp(catalog, "namecoin-electrumx"),
      });

      expect(nmcRes.formFields.some((f) => f.default === "default")).toBe(false);
      expect(nmcRes.formFields.find((f) => f.env_variable === "APP_NAMECOIN_NODE_IP")?.default).toBe("namecoin");
      expect(nmcRes.formFields.find((f) => f.env_variable === "APP_NAMECOIN_RPC_PORT")?.default).toBe(8336);
      expect(nmcRes.formFields.find((f) => f.env_variable === "APP_NAMECOIN_RPC_USER")?.default).toBe("runtipi");
      expect(nmcRes.formFields.find((f) => f.env_variable === "APP_NAMECOIN_RPC_PASS")?.type).toBe("password");
      expect(nmcRes.composeJson.services.find((s: any) => s.isMain)?.addToMainNetwork).toBe(true);

      // Provider itself (namecoin) must keep its own `random` RPC password field & NOT mark addToMainNetwork
      const nmcExports = parseUmbrelExports(
        fs.readFileSync(path.join(tmpDir, "namecoin", "exports.sh"), "utf8"),
        "Namecoin",
      );
      const nmcProviderRes = transpileCompose({
        appId: "namecoin",
        appName: "Namecoin",
        manifestPort: 8336,
        allocatedPort: 8336,
        umbrelCompose: {
          services: {
            app_proxy: { environment: { APP_HOST: "namecoin_web_1", APP_PORT: 8336 } },
            web: { image: "mstrofnone/namecoin-ui:1.0" },
            namecoind: {
              image: "mstrofnone/namecoin:27.0",
              environment: { RPC_PASSWORD: "${APP_NAMECOIN_RPC_PASS}" },
            },
          },
        },
        staticExports: nmcExports.staticExports,
        initialFormFields: nmcExports.formFields,
        hasDependencies: false,
        dependencyContracts: resolveContractsForApp(catalog, "namecoin"),
      });
      expect(nmcProviderRes.formFields.find((f) => f.env_variable === "APP_NAMECOIN_RPC_PASS")?.type).toBe("random");
      expect(nmcProviderRes.composeJson.services.find((s: any) => s.isMain)?.addToMainNetwork).toBeUndefined();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("populates Dojo conditional export fields via override defaults without 'default' placeholders", () => {
    const res = transpileCompose({
      appId: "dojo",
      appName: "Dojo",
      manifestPort: 3027,
      allocatedPort: 3027,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "dojo_nginx_1", APP_PORT: 8081 } },
          node: {
            image: "ghcr.io/dojo-open-source-project/dojo-nodejs:1.29.3-umbrel19",
            environment: {
              COMMON_BTC_NETWORK: "${APP_DOJO_BTC_NETWORK}",
              INDEXER_BATCH_SUPPORT: "${APP_DOJO_INDEXER_BATCH_SUPPORT}",
            },
          },
          nginx: {
            image: "ghcr.io/dojo-open-source-project/dojo-nginx:1.29.3-umbrel19",
            environment: {
              COMMON_BTC_NETWORK: "${APP_DOJO_BTC_NETWORK}",
              DOJO_CHAIN: "${APP_DOJO_CHAIN}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: true,
    });

    expect(res.formFields.some((f) => f.default === "default")).toBe(false);
    expect(res.formFields.find((f) => f.env_variable === "APP_DOJO_BTC_NETWORK")?.default).toBe("mainnet");
    expect(res.formFields.find((f) => f.env_variable === "APP_DOJO_CHAIN")?.default).toBe("mainnet");
    expect(res.formFields.find((f) => f.env_variable === "APP_DOJO_INDEXER_BATCH_SUPPORT")?.default).toBe("inactive");
  });

  it("documents Endurain v0.21+ setup_token onboarding when defaultPassword is removed", () => {
    const { descriptionMd } = buildRuntipiConfigAndDescription({
      appId: "endurain",
      umbrelManifest: {
        id: "endurain",
        name: "Endurain",
        version: "0.21.2",
        category: "social",
        port: 8865,
        developer: "João Vitória Silva",
        defaultUsername: "admin",
        deterministicPassword: true,
      },
      allocatedPort: 8865,
      mainImageTag: "v0.21.2",
      formFields: [
        {
          type: "random",
          label: "Endurain secret key",
          min: 32,
          env_variable: "APP_SECRET_KEY",
        },
      ],
      tipiVersion: 4,
      createdAt: 1700000000000,
      updatedAt: 1700000005000,
    });

    expect(descriptionMd).toContain("setup_token");
    expect(descriptionMd).toContain("APP_SECRET_KEY");
    expect(descriptionMd).not.toContain("Generated automatically via the `APP_PASSWORD` field");
  });

  it("handles :? required-variable modifiers in exports and volumes without splitting inside ${...}", () => {
    const parsed = parseUmbrelExports(
      'export BOLT12_PAY_LND_MOUNT="${EXPORTS_APP_DIR:?}/data/lnd-unavailable"\n',
      "BOLT12 Pay",
    );
    expect(parsed.staticExports.BOLT12_PAY_LND_MOUNT).toBe("${APP_DATA_DIR}/data/data/lnd-unavailable");

    const res = transpileCompose({
      appId: "bolt12-pay",
      appName: "BOLT12 Pay",
      manifestPort: 8367,
      allocatedPort: 8367,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "bolt12-pay_web_1", APP_PORT: 8081 } },
          web: {
            image: "alex71btc/bolt12-pay:0.4.2",
            environment: {
              BOLT12_PAY_INITIAL_PASSWORD: "${APP_PASSWORD:?Umbrel APP_PASSWORD is required}",
            },
            volumes: ["${BOLT12_PAY_LND_MOUNT:?Missing exports.sh}:/lnd:ro"],
          },
        },
      },
      staticExports: parsed.staticExports,
      initialFormFields: parsed.formFields,
      hasDependencies: true,
    });

    const svc = res.composeJson.services.find((s: any) => s.name === "bolt12-pay");
    expect(svc?.volumes).toEqual([
      {
        hostPath: "${APP_DATA_DIR}/data/data/lnd-unavailable",
        containerPath: "/lnd",
        readOnly: true,
      },
    ]);
    expect(res.formFields.some((f) => f.env_variable === "APP_PASSWORD")).toBe(true);
    expect(res.formFields.some((f) => f.env_variable === "APP_PASSWORD_AUTO" && f.type === "random")).toBe(true);
    expect(svc?.environment.find((e: any) => e.key === "BOLT12_PAY_INITIAL_PASSWORD")?.value).toBe(
      "${APP_PASSWORD:-${APP_PASSWORD_AUTO}}",
    );
  });

  it("converts local entropy variables with bash substring slices into random fields without leaking slice syntax (wazuh)", () => {
    const parsed = parseUmbrelExports(
      [
        'wazuh_api_secret="$(derive_entropy "${app_entropy_identifier}-api-password")"',
        'export APP_WAZUH_API_PASSWORD="Umbrel.${wazuh_api_secret:0:32}"',
      ].join("\n"),
      "Wazuh",
    );

    expect(parsed.staticExports.APP_WAZUH_API_PASSWORD).toBeUndefined();
    expect(parsed.formFields).toEqual([
      {
        type: "random",
        label: "Wazuh api password",
        min: 32,
        encoding: "hex",
        env_variable: "APP_WAZUH_API_PASSWORD",
      },
    ]);

    const res = transpileCompose({
      appId: "wazuh",
      appName: "Wazuh",
      manifestPort: 5601,
      allocatedPort: 5601,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "wazuh_wazuh.dashboard_1", APP_PORT: 5601 } },
          "wazuh.dashboard": {
            image: "wazuh/wazuh-dashboard:4.14.11",
            environment: {
              API_PASSWORD: "${APP_WAZUH_API_PASSWORD}",
            },
          },
        },
      },
      staticExports: parsed.staticExports,
      initialFormFields: parsed.formFields,
      hasDependencies: false,
    });

    const dashSvc = res.composeJson.services.find((s: any) => s.name === "wazuh");
    expect(dashSvc?.environment.find((e: any) => e.key === "API_PASSWORD")?.value).toBe(
      "Tipi.${APP_WAZUH_API_PASSWORD}",
    );
  });

  it("handles preserved service env (bffless), frigate runtime flags/ports, and gitlab PUID/PGID stripping", () => {
    const bfflessRes = transpileCompose({
      appId: "bffless",
      appName: "BFFless",
      manifestPort: 5537,
      allocatedPort: 5537,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "bffless_nginx_1", APP_PORT: 80 } },
          nginx: { image: "ghcr.io/bffless/ce-nginx:umbrel", depends_on: ["backend"] },
          backend: { image: "ghcr.io/bffless/ce-backend:umbrel", environment: { BACKEND_HOST: "backend" } },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const backendSvc = bfflessRes.composeJson.services.find((s: any) => s.name === "backend");
    expect(backendSvc?.environment.find((e: any) => e.key === "BACKEND_HOST")?.value).toBe("backend");

    const frigateRes = transpileCompose({
      appId: "frigate",
      appName: "Frigate",
      manifestPort: 8971,
      allocatedPort: 8971,
      umbrelCompose: {
        services: {
          app_proxy: {
            environment: { APP_HOST: "frigate_frigate_1", APP_PORT: 8971 },
          },
          frigate: {
            image: "ghcr.io/blakeblackshear/frigate:0.18.2",
            privileged: true,
            ports: ["8555:8555/tcp", "8555:8555/udp"],
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const frigateSvc = frigateRes.composeJson.services.find((s: any) => s.name === "frigate");
    expect(frigateSvc?.shmSize).toBe("256mb");
    expect(frigateSvc?.privileged).toBe(true);
    expect(frigateSvc?.addPorts?.some((p: any) => p.hostPort === 8555 && p.tcp)).toBe(true);
    expect(frigateSvc?.addPorts?.some((p: any) => p.hostPort === 8555 && p.udp)).toBe(true);

    const gitlabRes = transpileCompose({
      appId: "gitlab",
      appName: "GitLab",
      manifestPort: 8929,
      allocatedPort: 8929,
      umbrelCompose: {
        services: {
          web: {
            image: "gitlab/gitlab-ce:19.5.1-ce.0",
            environment: {
              PUID: "1000",
              PGID: "1000",
              GITLAB_OMNIBUS_CONFIG: "external_url 'http://${DEVICE_DOMAIN_NAME}:8929'",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const gitlabEnv = gitlabRes.composeJson.services.find((s: any) => s.name === "gitlab")?.environment || [];
    expect(gitlabEnv.some((e: any) => e.key === "PUID" || e.key === "PGID")).toBe(false);
  });

  it("maps paperclip and solidtime host-checking env vars without leaking local_ips", () => {
    const paperclipRes = transpileCompose({
      appId: "paperclip",
      appName: "Paperclip",
      manifestPort: 3100,
      allocatedPort: 3100,
      umbrelCompose: {
        services: {
          web: {
            image: "ghcr.io/paperclipai/paperclip:1.0.0",
            environment: {
              PAPERCLIP_ALLOWED_HOSTNAMES: "${DEVICE_DOMAIN_NAME},${DEVICE_HOSTNAME},${APP_PAPERCLIP_LOCAL_IPS}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(paperclipRes.formFields.some((f) => f.env_variable === "local_ips")).toBe(false);
    const paperclipField = paperclipRes.formFields.find((f) => f.env_variable === "APP_ALLOWED_HOSTNAMES");
    expect(paperclipField?.hint).toBe("Allowed hosts. Enter * to allow all.");
    expect(paperclipField?.default).toContain("${APP_DOMAIN}");
    const paperclipEnv = paperclipRes.composeJson.services[0].environment.find(
      (e: any) => e.key === "PAPERCLIP_ALLOWED_HOSTNAMES",
    );
    expect(paperclipEnv?.value).toContain("${APP_ALLOWED_HOSTNAMES:-");

    const solidtimeRes = transpileCompose({
      appId: "solidtime",
      appName: "Solidtime",
      manifestPort: 8000,
      allocatedPort: 8000,
      umbrelCompose: {
        services: {
          web: {
            image: "solidtime/solidtime:1.0.0",
            environment: {
              TRUSTED_HOSTS: "${DEVICE_DOMAIN_NAME},${DEVICE_HOSTNAME}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const solidtimeField = solidtimeRes.formFields.find((f) => f.env_variable === "APP_TRUSTED_HOSTS");
    expect(solidtimeField?.hint).toBe("Allowed hosts. Enter * to allow all.");
    expect(solidtimeField?.default).toContain("${APP_DOMAIN}");
    const solidtimeEnv = solidtimeRes.composeJson.services[0].environment.find((e: any) => e.key === "TRUSTED_HOSTS");
    expect(solidtimeEnv?.value).toContain("${APP_TRUSTED_HOSTS:-");
  });

  it("applies wger multi-service overrides, CSRF origins, celery env/volume normalization, and strips ips_with_port", () => {
    const res = transpileCompose({
      appId: "wger",
      appName: "wger",
      manifestPort: 8080,
      allocatedPort: 8080,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "wger_nginx_1", APP_PORT: 80 } },
          nginx: {
            image: "nginx:1.27-alpine",
            depends_on: ["web", "powersync"],
          },
          web: {
            image: "wger/server:2.4",
            environment: {
              CSRF_TRUSTED_ORIGINS: "http://${DEVICE_DOMAIN_NAME}:8080",
              EXTRA_HOSTS: "${ips_with_port}",
            },
          },
          powersync: { image: "journeyapps/powersync-service:latest" },
          db: { image: "postgres:16-alpine" },
          cache: { image: "redis:7-alpine" },
          celery_worker: {
            image: "wger/server:2.4",
            healthcheck: { test: ["CMD", "curl", "-f", "http://localhost"] },
          },
          celery_beat: {
            image: "wger/server:2.4",
            depends_on: { celery_worker: { condition: "service_healthy" } },
            volumes: ["${APP_DATA_DIR}/beat:/beat/"],
            healthcheck: { test: ["CMD", "curl", "-f", "http://localhost"] },
          },
        },
      },
      staticExports: {},
      initialFormFields: [{ type: "text", label: "IPs", required: false, env_variable: "ips_with_port" }],
      hasDependencies: false,
    });

    expect(res.formFields.some((f) => f.env_variable === "ips_with_port")).toBe(false);
    const wgerSvc = res.composeJson.services.find((s: any) => s.name === "wger");
    expect(wgerSvc?.image).toContain("nginx");
    expect(wgerSvc?.dependsOn).toContain("wger-web");
    expect(wgerSvc?.dependsOn).toContain("wger-powersync");

    const webSvc = res.composeJson.services.find((s: any) => s.name === "wger-web");
    const csrfEnv = webSvc?.environment?.find((e: any) => e.key === "CSRF_TRUSTED_ORIGINS");
    expect(csrfEnv?.value).toContain("${APP_PROTOCOL:-http}://${APP_DOMAIN}");

    const beatSvc = res.composeJson.services.find((s: any) => s.name === "wger-celery_beat");
    expect(beatSvc?.healthCheck).toBeUndefined();
    expect(beatSvc?.dependsOn?.["wger-celery_worker"]).toEqual({ condition: "service_started" });
    expect(beatSvc?.volumes?.[0]?.containerPath).toBe("/beat");
    expect(beatSvc?.environment?.some((e: any) => e.key === "DJANGO_DB_HOST" && e.value === "wger-db")).toBe(true);
    expect(
      beatSvc?.environment?.some((e: any) => e.key === "CELERY_BROKER" && e.value === "redis://wger-cache:6379/2"),
    ).toBe(true);
  });

  it("rewrites manifest port with LOCAL_DOMAIN and resolves openreader nginx template cleanly", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-openreader-test-"));
    try {
      const srcDir = path.join(tmpDir, "src");
      const destDir = path.join(tmpDir, "dest");
      fs.mkdirSync(srcDir, { recursive: true });
      fs.writeFileSync(
        path.join(srcDir, "nginx.conf.template"),
        "location / { proxy_pass http://openreader_web_1:3003; proxy_set_header Host ${APP_OPENREADER_NGINX_DOLLAR}http_host; }\n",
        "utf8",
      );

      const res = transpileCompose({
        appId: "openreader",
        appName: "OpenReader",
        manifestPort: 3391,
        allocatedPort: 8391,
        umbrelCompose: {
          services: {
            app_proxy: { environment: { APP_HOST: "openreader_nginx_1", APP_PORT: 80 } },
            nginx: { image: "nginx:alpine", depends_on: ["web"] },
            web: {
              image: "ghcr.io/openreader/web:1.0",
              environment: {
                PUBLIC_URL: "http://${DEVICE_HOSTNAME}:3391",
              },
            },
          },
        },
        staticExports: { APP_OPENREADER_NGINX_DOLLAR: "$" },
        initialFormFields: [],
        hasDependencies: false,
      });

      const webSvc = res.composeJson.services.find((s: any) => s.name === "openreader-web");
      const publicUrl = webSvc?.environment?.find((e: any) => e.key === "PUBLIC_URL")?.value;
      expect(publicUrl).toBe("http://${LOCAL_DOMAIN}:${APP_PORT}");
      expect(publicUrl).not.toContain(":3391");

      copyAndPrepareAppDataFiles(srcDir, destDir, "openreader", res.serviceRenameMap, {
        resolvedStaticExports: { APP_OPENREADER_NGINX_DOLLAR: "$" },
        referencedTemplates: res.referencedTemplates,
      });

      const nginxConfPath = path.join(destDir, "data", "nginx.conf");
      expect(fs.existsSync(nginxConfPath)).toBe(true);
      expect(fs.existsSync(path.join(destDir, "data", "nginx.conf.template"))).toBe(false);
      const nginxConf = fs.readFileSync(nginxConfPath, "utf8");
      expect(nginxConf).toContain("proxy_pass http://openreader-web:3003;");
      expect(nginxConf).toContain("Host $http_host;");
      expect(nginxConf).not.toContain("APP_OPENREADER_NGINX_DOLLAR");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("applies albyhub, lightning, and lndg overrides and preserves portainer-business host dind sidecar & +x files", () => {
    const albyRes = transpileCompose({
      appId: "albyhub",
      appName: "Alby Hub",
      manifestPort: 8080,
      allocatedPort: 8080,
      umbrelCompose: {
        services: {
          web: {
            image: "ghcr.io/getalby/hub:1.0",
            environment: {
              LND_ADDRESS: "${APP_ALBYHUB_LND_ADDRESS}",
              LND_CERT_FILE: "${APP_ALBYHUB_LND_CERT_FILE}",
              LND_MACAROON_FILE: "${APP_ALBYHUB_LND_MACAROON_FILE}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [
        { type: "text", label: "LND address", required: false, env_variable: "APP_ALBYHUB_LND_ADDRESS" },
        { type: "text", label: "LND cert", required: false, env_variable: "APP_ALBYHUB_LND_CERT_FILE" },
        { type: "text", label: "LND macaroon", required: false, env_variable: "APP_ALBYHUB_LND_MACAROON_FILE" },
      ],
      hasDependencies: false,
    });
    expect(albyRes.formFields.find((f) => f.env_variable === "APP_ALBYHUB_LND_ADDRESS")?.default).toBe("");
    expect(albyRes.formFields.find((f) => f.env_variable === "APP_ALBYHUB_LND_ADDRESS")?.hint).toContain(
      "lightning:10009",
    );
    expect(albyRes.formFields.find((f) => f.env_variable === "APP_ALBYHUB_LND_CERT_FILE")?.default).toBe("");
    expect(albyRes.formFields.find((f) => f.env_variable === "APP_ALBYHUB_LND_MACAROON_FILE")?.default).toBe("");

    const lightningRes = transpileCompose({
      appId: "lightning",
      appName: "Lightning Node",
      manifestPort: 3004,
      allocatedPort: 3004,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "lightning_web_1", APP_PORT: 3004 } },
          web: { image: "getumbrel/umbrel-lightning:1.0" },
          lnd: {
            image: "lightninglabs/lnd:v0.18.0-beta",
            command: "${APP_LIGHTNING_COMMAND}",
            environment: { LND_INITIALIZE_WITH_TOR_ONLY: "${LND_INITIALIZE_WITH_TOR_ONLY}" },
          },
        },
      },
      staticExports: {},
      initialFormFields: [
        { type: "text", label: "Cmd", required: false, env_variable: "APP_LIGHTNING_COMMAND" },
        { type: "text", label: "Tor init", required: false, env_variable: "LND_INITIALIZE_WITH_TOR_ONLY" },
      ],
      hasDependencies: true,
    });
    expect(lightningRes.formFields.some((f) => f.env_variable === "APP_LIGHTNING_COMMAND")).toBe(false);
    expect(lightningRes.formFields.find((f) => f.env_variable === "LND_INITIALIZE_WITH_TOR_ONLY")?.type).toBe("text");
    const lndSvc = lightningRes.composeJson.services.find((s: any) => s.name === "lightning-lnd");
    expect(String(lndSvc?.command || "")).toContain("--configfile=/data/.lnd/umbrel-lnd.conf");

    const lndgRes = transpileCompose({
      appId: "lndg",
      appName: "LNDg",
      manifestPort: 8889,
      allocatedPort: 8889,
      umbrelCompose: {
        services: {
          web: {
            image: "cryptosharks131/lndg:latest",
            environment: {
              LNDG_CSRF_TRUSTED_ORIGINS: "${APP_LNDG_CSRF_TRUSTED_ORIGINS}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [
        { type: "text", label: "LNDg CSRF", required: false, env_variable: "APP_LNDG_CSRF_TRUSTED_ORIGINS" },
      ],
      hasDependencies: false,
    });
    const lndgField = lndgRes.formFields.find((f) => f.env_variable === "APP_LNDG_CSRF_TRUSTED_ORIGINS");
    expect(lndgField?.type).toBe("text");
    expect(lndgField?.default).toBe("");
    const lndgCsrfEnv = lndgRes.composeJson.services[0].environment.find(
      (e: any) => e.key === "LNDG_CSRF_TRUSTED_ORIGINS",
    );
    expect(lndgCsrfEnv?.value).toContain("${APP_LNDG_CSRF_TRUSTED_ORIGINS:-");

    const portainerRes = transpileCompose({
      appId: "portainer-business",
      appName: "Portainer Business",
      manifestPort: 9000,
      allocatedPort: 9000,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "portainer-business_web_1", APP_PORT: 9000 } },
          web: { image: "portainer/portainer-ee:latest" },
          docker: {
            image: "docker:dind",
            network_mode: "host",
            privileged: true,
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const dindSvc = portainerRes.composeJson.services.find((s: any) => s.name === "portainer-business-docker");
    expect(dindSvc?.networkMode).toBe("host");
    expect(dindSvc?.privileged).toBe(true);
  });

  it("remaps stripped shared tor ipv4_address vars to TOR_PROXY_IP and sets based-pool-dashboard gateway default", () => {
    const nmcRes = transpileCompose({
      appId: "namecoin",
      appName: "Namecoin",
      manifestPort: 18082,
      allocatedPort: 18082,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "namecoin_web_1", APP_PORT: 18080 } },
          web: { image: "ghcr.io/mstrofnone/namecoin-core-umbrel-web:32.1" },
          namecoind: {
            image: "ghcr.io/mstrofnone/namecoin-core-umbrel:32.1",
            environment: { NAMECOIND_IP: "${APP_NAMECOIN_NODE_IP}", TOR_HOST: "${APP_NAMECOIN_TOR_PROXY_IP}" },
            networks: { default: { ipv4_address: "${APP_NAMECOIN_NODE_IP}" } },
          },
          tor: {
            image: "ghcr.io/getumbrel/tor:0.4.9.11",
            volumes: ["${APP_DATA_DIR}/torrc:/etc/tor/torrc:ro", "${TOR_DATA_DIR}:/data"],
            networks: { default: { ipv4_address: "${APP_NAMECOIN_TOR_PROXY_IP}" } },
          },
        },
      },
      staticExports: { APP_NAMECOIN_NODE_IP: "10.21.22.29", APP_NAMECOIN_TOR_PROXY_IP: "10.21.22.30" },
      initialFormFields: [],
      hasDependencies: false,
    });

    const nmcdService = nmcRes.composeJson.services.find((s: any) => s.name === "namecoin-namecoind");
    const nmcdEnv = nmcdService?.environment.find((e: any) => e.key === "TOR_HOST");
    const nmcdIpEnv = nmcdService?.environment.find((e: any) => e.key === "NAMECOIND_IP");
    expect(nmcdEnv?.value).toBe("${TOR_PROXY_IP}");
    expect(nmcdIpEnv?.value).toBe("0.0.0.0");
    expect(nmcRes.formFields.find((f) => f.env_variable === "TOR_PROXY_IP")?.default).toBe("127.0.0.1");

    const knotsRes = transpileCompose({
      appId: "bitcoin-knots",
      appName: "Bitcoin Knots",
      manifestPort: 2105,
      allocatedPort: 2105,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "bitcoin-knots_app_1", APP_PORT: 3000 } },
          app: {
            image: "ghcr.io/retropex/umbrel-bitcoin-knots:1.2.13",
            environment: {
              BITCOIND_EXTRA_ARGS: "-deprecatedrpc=create_bdb",
              BITCOIND_IP: "${APP_BITCOIN_KNOTS_NODE_IP}",
              TOR_HOST: "${APP_BITCOIN_KNOTS_TOR_PROXY_IP}",
            },
            networks: { default: { ipv4_address: "${APP_BITCOIN_KNOTS_NODE_IP}" } },
          },
          tor: {
            image: "ghcr.io/getumbrel/tor:0.4.9.11",
            volumes: ["${APP_DATA_DIR}/torrc:/etc/tor/torrc:ro", "${TOR_DATA_DIR}:/data"],
            networks: { default: { ipv4_address: "${APP_BITCOIN_KNOTS_TOR_PROXY_IP}" } },
          },
        },
      },
      staticExports: { APP_BITCOIN_KNOTS_NODE_IP: "10.21.21.9", APP_BITCOIN_KNOTS_TOR_PROXY_IP: "10.21.22.12" },
      initialFormFields: [],
      hasDependencies: false,
    });
    const knotsMain = knotsRes.composeJson.services.find((s: any) => s.name === "bitcoin-knots");
    expect(knotsMain?.environment.find((e: any) => e.key === "BITCOIND_IP")?.value).toBe("127.0.0.1");
    expect(knotsMain?.environment.find((e: any) => e.key === "BITCOIND_EXTRA_ARGS")?.value).toBe(
      "-deprecatedrpc=create_bdb,-rpcbind=0.0.0.0",
    );
    expect(knotsMain?.environment.find((e: any) => e.key === "TOR_HOST")?.value).toBe("${TOR_PROXY_IP}");

    const poolRes = transpileCompose({
      appId: "based-pool-dashboard",
      appName: "BASED Pool Dashboard",
      manifestPort: 6780,
      allocatedPort: 6780,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "based-pool-dashboard_web_1", APP_PORT: 8080 } },
          web: { image: "basedminingco/pool-dashboard:1.2.1", environment: { SCANNER_HOST: "${GATEWAY_IP}" } },
          scanner: {
            image: "basedminingco/pool-dashboard:1.2.1",
            network_mode: "host",
            environment: { SCANNER_BIND_ADDRESS: "${GATEWAY_IP}" },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(poolRes.formFields.find((f) => f.env_variable === "GATEWAY_IP")?.default).toBe("172.17.0.1");
  });

  it("preserves sibling ../ relative volume mounts (tunnelsats) and rewrites cross-app container DNS in data files (lazylibrarian)", () => {
    const tunnelRes = transpileCompose({
      appId: "tunnelsats",
      appName: "TunnelSats",
      manifestPort: 9739,
      allocatedPort: 9739,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "tunnelsats_tunnelsats-web_1", APP_PORT: 9740 } },
          "tunnelsats-web": {
            image: "tunnelsats/ts-umbrel-app:3.6.4",
            environment: { MANAGEMENT_TRUSTED_PROXY_HOST: "app_proxy" },
            volumes: ["${APP_DATA_DIR}/data:/data", "${APP_DATA_DIR}/runtime:/run/tunnelsats"],
          },
          "tunnelsats-daemon": {
            image: "tunnelsats/ts-umbrel-app:3.6.4",
            network_mode: "host",
            volumes: [
              "${APP_DATA_DIR}/../lightning/data/lnd:/lightning-data/lnd:ro",
              "${APP_DATA_DIR}/runtime:/run/tunnelsats",
            ],
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const webSvc = tunnelRes.composeJson.services.find((s: any) => s.name === "tunnelsats");
    expect(webSvc?.environment.find((e: any) => e.key === "MANAGEMENT_TRUSTED_PROXY_HOST")?.value).toBe(
      "runtipi-reverse-proxy",
    );
    const daemonSvc = tunnelRes.composeJson.services.find((s: any) => s.name === "tunnelsats-tunnelsats-daemon");
    expect(daemonSvc?.volumes).toEqual([
      { hostPath: "${APP_DATA_DIR}/../lightning/data/lnd", containerPath: "/lightning-data/lnd", readOnly: true },
      { hostPath: "${APP_DATA_DIR}/data/runtime", containerPath: "/run/tunnelsats" },
    ]);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-cross-dns-"));
    try {
      const srcDir = path.join(tmpDir, "src");
      const destDir = path.join(tmpDir, "dest");
      fs.mkdirSync(path.join(srcDir, "data", "config"), { recursive: true });
      fs.writeFileSync(
        path.join(srcDir, "data", "config", "config.ini"),
        "transmission_host = transmission_server_1\nqbittorrent_host = qbittorrent_server_1\nsab_host = sabnzbd_web_1\n",
      );
      copyAndPrepareAppDataFiles(
        srcDir,
        destDir,
        "lazylibrarian",
        { server: "lazylibrarian" },
        { knownExternalAppIds: new Set(["transmission", "qbittorrent", "sabnzbd"]) },
      );
      const renderedIni = fs.readFileSync(path.join(destDir, "data", "config", "config.ini"), "utf8");
      expect(renderedIni).toContain("transmission_host = transmission");
      expect(renderedIni).toContain("qbittorrent_host = qbittorrent");
      expect(renderedIni).toContain("sab_host = sabnzbd");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("injects init-permissions sidecar for non-root storage/DB images (buzz, ziit) and fixes wazuh certs/DNS", () => {
    const buzzRes = transpileCompose({
      appId: "buzz",
      appName: "Buzz",
      manifestPort: 8080,
      allocatedPort: 8080,
      umbrelCompose: {
        services: {
          gateway: { image: "caddy:2.10-alpine" },
          silo: {
            image: "pgsty/silo:RELEASE.2026-09-16T00-00-00Z",
            user: "1000:1000",
            volumes: ["${APP_DATA_DIR}/data/silo:/data"],
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const buzzInit = buzzRes.composeJson.services.find((s: any) => s.name === "buzz-init-permissions");
    expect(buzzInit?.image).toBe("busybox:1.37");
    expect(buzzInit?.user).toBe("0:0");
    expect(buzzInit?.command?.[0]).toContain("chown -R ${APP_CONTAINER_USER:-1000:1000} /target-0");
    expect(buzzInit?.command?.[0]).toContain("touch /tmp/.init-done || exit 1");
    expect(buzzInit?.healthCheck?.test).toBe("test -f /tmp/.init-done");
    const buzzSilo = buzzRes.composeJson.services.find((s: any) => s.name === "buzz-silo");
    expect(buzzSilo?.dependsOn?.["buzz-init-permissions"]).toEqual({ condition: "service_healthy" });

    const ziitRes = transpileCompose({
      appId: "ziit",
      appName: "Ziit",
      manifestPort: 3000,
      allocatedPort: 3000,
      umbrelCompose: {
        services: {
          app: {
            image: "ghcr.io/0pandadev/ziit:v1.3.4",
            depends_on: { postgres: { condition: "service_healthy" } },
          },
          postgres: {
            image: "timescale/timescaledb-ha:pg17.11-ts2.32.0",
            volumes: ["${APP_DATA_DIR}/data/postgres:/var/lib/postgresql/data"],
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const ziitInit = ziitRes.composeJson.services.find((s: any) => s.name === "ziit-init-permissions");
    expect(ziitInit?.user).toBe("0:0");
    expect(ziitInit?.command?.[0]).toContain("chown -R 1000:1000 /target-0");
    expect(ziitInit?.healthCheck?.test).toBe("test -f /tmp/.init-done");
    const ziitPg = ziitRes.composeJson.services.find((s: any) => s.name === "ziit-postgres");
    expect(ziitPg?.dependsOn?.["ziit-init-permissions"]).toEqual({ condition: "service_healthy" });

    const wazuhRes = transpileCompose({
      appId: "wazuh",
      appName: "Wazuh",
      manifestPort: 5601,
      allocatedPort: 5601,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "wazuh_wazuh.dashboard_1", APP_PORT: 5601 } },
          "wazuh.certs-generator": {
            image: "wazuh/wazuh-certs-generator:0.0.5",
            entrypoint: 'sh -c "[ -f /certificates/root-ca.pem ] || /entrypoint.sh"',
            volumes: ["${APP_DATA_DIR}/data/certs:/certificates"],
          },
          "wazuh.indexer": {
            image: "wazuh/wazuh-indexer:4.14.11",
            depends_on: { "wazuh.certs-generator": { condition: "service_completed_successfully" } },
            volumes: ["${APP_DATA_DIR}/data/indexer:/var/lib/wazuh-indexer"],
          },
          "wazuh.indexer-users": {
            image: "wazuh/wazuh-indexer:4.14.11",
            environment: {
              ADMIN_PASSWORD: "${APP_PASSWORD}",
              DASHBOARD_PASSWORD: "${APP_WAZUH_DASHBOARD_PASSWORD}",
            },
          },
          "wazuh.manager": {
            image: "wazuh/wazuh-manager:4.14.11",
            environment: {
              INDEXER_PASSWORD: "${APP_PASSWORD}",
              API_PASSWORD: "${APP_WAZUH_API_PASSWORD}",
            },
          },
          "wazuh.dashboard": {
            image: "wazuh/wazuh-dashboard:4.14.11",
            environment: {
              DASHBOARD_PASSWORD: "${APP_WAZUH_DASHBOARD_PASSWORD}",
              API_PASSWORD: "${APP_WAZUH_API_PASSWORD}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const certsSvc = wazuhRes.composeJson.services.find((s: any) => s.name === "wazuh-wazuh.certs-generator");
    expect(certsSvc?.user).toBe("0:0");
    expect(certsSvc?.entrypoint).toEqual(["/bin/sh", "-c"]);
    expect(certsSvc?.command?.[0]).toContain(
      "chown -R 1000:1000 /certificates /indexer-data /dashboard-data && chmod -R a+rX /certificates",
    );
    expect(certsSvc?.volumes?.some((v: any) => v.containerPath === "/indexer-data")).toBe(true);
    expect(certsSvc?.volumes?.some((v: any) => v.containerPath === "/dashboard-data")).toBe(true);
    expect(wazuhRes.composeJson.services.some((s: any) => s.name === "wazuh-init-permissions")).toBe(false);
    const usersSvc = wazuhRes.composeJson.services.find((s: any) => s.name === "wazuh-wazuh.indexer-users");
    expect(usersSvc?.environment?.find((e: any) => e.key === "ADMIN_PASSWORD")?.value).toBe(
      "Tipi.${APP_PASSWORD:-${APP_PASSWORD_AUTO}}",
    );
    expect(usersSvc?.environment?.find((e: any) => e.key === "DASHBOARD_PASSWORD")?.value).toBe(
      "Tipi.${APP_WAZUH_DASHBOARD_PASSWORD}",
    );
    expect(usersSvc?.entrypoint?.[2]).toContain("for i in 1 2 3");
    const mgrSvc = wazuhRes.composeJson.services.find((s: any) => s.name === "wazuh.manager");
    expect(mgrSvc?.environment?.find((e: any) => e.key === "INDEXER_PASSWORD")?.value).toBe(
      "Tipi.${APP_PASSWORD:-${APP_PASSWORD_AUTO}}",
    );
    expect(mgrSvc?.environment?.find((e: any) => e.key === "API_PASSWORD")?.value).toBe(
      "Tipi.${APP_WAZUH_API_PASSWORD}",
    );

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-wazuh-files-"));
    try {
      const srcDir = path.join(tmpDir, "src");
      const destDir = path.join(tmpDir, "dest");
      fs.mkdirSync(srcDir, { recursive: true });
      fs.writeFileSync(
        path.join(srcDir, "certs.yml.template"),
        "nodes:\n  indexer:\n    - name: wazuh.indexer\n      ip: wazuh.indexer\n  server:\n    - name: wazuh.manager\n      ip: wazuh.manager\n  dashboard:\n    - name: wazuh.dashboard\n      ip: wazuh.dashboard\n",
      );
      fs.writeFileSync(
        path.join(srcDir, "opensearch_dashboards.yml.template"),
        "opensearch.hosts: https://wazuh.indexer:9200\n",
      );
      fs.writeFileSync(
        path.join(srcDir, "ossec.conf"),
        "<indexer><hosts><host>https://wazuh.indexer:9200</host></hosts></indexer>\n",
      );
      copyAndPrepareAppDataFiles(srcDir, destDir, "wazuh", wazuhRes.serviceRenameMap);
      const renderedCerts = fs.readFileSync(path.join(destDir, "data", "certs.yml"), "utf8");
      expect(renderedCerts).toContain("name: wazuh.indexer");
      expect(renderedCerts).toContain("ip: wazuh.indexer");
      expect(renderedCerts).toContain("ip: wazuh.manager");
      expect(renderedCerts).toContain("ip: wazuh.dashboard");
      const renderedDash = fs.readFileSync(path.join(destDir, "data", "opensearch_dashboards.yml"), "utf8");
      expect(renderedDash).toContain("https://wazuh.indexer:9200");
      const renderedOssec = fs.readFileSync(path.join(destDir, "data", "ossec.conf"), "utf8");
      expect(renderedOssec).toContain("<host>https://wazuh.indexer:9200</host>");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("injects init-permissions for APP_CONTAINER_USER apps with writable data directories while skipping config files", () => {
    const res = transpileCompose({
      appId: "namecoin-electrumx",
      appName: "Namecoin ElectrumX",
      manifestPort: 18081,
      allocatedPort: 18081,
      umbrelCompose: {
        services: {
          web: { image: "ghcr.io/mstrofnone/namecoin-electrumx-umbrel-web:1.16.0", user: "1000:1000" },
          electrumx: {
            image: "ghcr.io/mstrofnone/namecoin-electrumx:1.16.0",
            user: "1000:1000",
            volumes: [
              "${APP_DATA_DIR}/data/electrumx-db:/data/electrumx-db",
              "${APP_DATA_DIR}/data/torrc:/etc/tor/torrc",
              "${APP_DATA_DIR}/data/ssl:/data/ssl",
            ],
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const initSvc = res.composeJson.services.find((s: any) => s.name === "namecoin-electrumx-init-permissions");
    expect(initSvc).toBeDefined();
    expect(initSvc?.volumes).toEqual([
      { hostPath: "${APP_DATA_DIR}/data/electrumx-db", containerPath: "/target-0" },
      { hostPath: "${APP_DATA_DIR}/data/ssl", containerPath: "/target-1" },
    ]);
    expect(initSvc?.command?.[0]).toContain("chown -R ${APP_CONTAINER_USER:-1000:1000} /target-0");
    expect(initSvc?.command?.[0]).toContain("chown -R ${APP_CONTAINER_USER:-1000:1000} /target-1");
    const electrumSvc = res.composeJson.services.find((s: any) => s.name === "namecoin-electrumx-electrumx");
    expect(electrumSvc?.dependsOn?.["namecoin-electrumx-init-permissions"]).toEqual({
      condition: "service_healthy",
    });
  });

  it("applies executor trusted origins fallback and am-i-exposed dynamic nginx resolver overrides", () => {
    const execExports = parseUmbrelExports(
      `export APP_EXECUTOR_TRUSTED_ORIGINS="$(
  local_ips=$(hostname --all-ip-addresses 2>/dev/null) || local_ips=""
  for host in "\${DEVICE_DOMAIN_NAME}" "\${DEVICE_HOSTNAME}" $local_ips; do
    case "$host" in
      ""|*[!a-zA-Z0-9.:-]*) continue ;;
      *:*) host="[$host]" ;;
    esac
    printf 'http://%s:4788,https://%s:4788,' "$host" "$host"
  done | sed 's/,$//'
)"`,
      "Executor",
    );
    const execRes = transpileCompose({
      appId: "executor",
      appName: "Executor",
      manifestPort: 4788,
      allocatedPort: 4788,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "executor_web_1", APP_PORT: 4788 } },
          web: {
            image: "ghcr.io/usefulsoftwareco/executor-selfhost:v1.6.11",
            user: "1000:1000",
            environment: {
              EXECUTOR_WEB_BASE_URL: "http://${DEVICE_DOMAIN_NAME}:${APP_PROXY_PORT}",
              EXECUTOR_TRUSTED_ORIGINS: "${APP_EXECUTOR_TRUSTED_ORIGINS}",
            },
            volumes: ["${APP_DATA_DIR}/data:/data"],
          },
        },
      },
      staticExports: execExports.staticExports,
      initialFormFields: execExports.formFields,
      hasDependencies: false,
    });
    const execMain = execRes.composeJson.services.find((s: any) => s.name === "executor");
    const trustedEnv = execMain?.environment?.find((e: any) => e.key === "EXECUTOR_TRUSTED_ORIGINS");
    expect(trustedEnv?.value).toBe(
      "${APP_EXECUTOR_TRUSTED_ORIGINS:-https://${APP_DOMAIN},http://${APP_DOMAIN},http://${LOCAL_DOMAIN}:${APP_PORT},https://${LOCAL_DOMAIN}:${APP_PORT},http://${INTERNAL_IP}:${APP_PORT}}",
    );
    const trustedField = execRes.formFields.find((f) => f.env_variable === "APP_EXECUTOR_TRUSTED_ORIGINS");
    expect(trustedField?.default).toBe("");
    expect(trustedField?.required).toBe(false);

    const exposedRes = transpileCompose({
      appId: "am-i-exposed",
      appName: "am-i.exposed",
      manifestPort: 4080,
      allocatedPort: 4080,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "am-i-exposed_web_1", APP_PORT: 8080 } },
          web: {
            image: "ghcr.io/copexit/am-i-exposed-umbrel:v0.44.0",
            user: "101:101",
            environment: {
              APP_MEMPOOL_IP: "${APP_MEMPOOL_IP}",
              APP_MEMPOOL_PORT: "${APP_MEMPOOL_PORT}",
              APP_MEMPOOL_HIDDEN_SERVICE: "${APP_MEMPOOL_HIDDEN_SERVICE}",
              APP_TOR_PROXY_IP: "tor-proxy",
              APP_TOR_PROXY_PORT: "3001",
            },
            depends_on: ["tor-proxy"],
          },
          "tor-proxy": {
            image: "ghcr.io/copexit/am-i-exposed-tor-proxy:v0.44.0",
            user: "1000:1000",
            environment: {
              PORT: "3001",
              TOR_PROXY_IP: "${TOR_PROXY_IP}",
              TOR_PROXY_PORT: "${TOR_PROXY_PORT}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: true,
    });
    const exposedMain = exposedRes.composeJson.services.find((s: any) => s.name === "am-i-exposed");
    expect(exposedMain?.environment).toEqual(
      expect.arrayContaining([
        { key: "NGINX_ENTRYPOINT_LOCAL_RESOLVERS", value: "1" },
        { key: "NGINX_ENVSUBST_TEMPLATE_DIR", value: "/tmp/nginx-templates" },
      ]),
    );
    expect(exposedMain?.entrypoint).toEqual(["/bin/sh", "-c"]);
    expect(exposedMain?.command?.[0]).toContain("resolver $${NGINX_LOCAL_RESOLVERS}");
    expect(exposedMain?.command?.[0]).toContain("proxy_pass $$mempool_upstream");
    const mempoolPortField = exposedRes.formFields.find((f) => f.env_variable === "APP_MEMPOOL_PORT");
    expect(mempoolPortField?.default).toBe(8080);
  });

  it("rewrites cross-app Umbrel DNS references in compose environments and app descriptions", () => {
    const murmurRes = transpileCompose({
      appId: "murmur",
      appName: "Murmur",
      manifestPort: 3000,
      allocatedPort: 3000,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "murmur_web_1", APP_PORT: 3000 } },
          web: {
            image: "ghcr.io/getumbrel/murmur:v0.17.0",
            environment: {
              MURMUR_FIND_HERMES: "Hermes Agent=http://hermes-agent_web_1:18789",
              FULL_NODE_APPS: "Fulcrum=fulcrum-bch_fulcrum_1,Explorer=bch-explorer_api_1",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
      knownExternalAppIds: new Set(["hermes-agent"]),
      externalServiceDnsMap: {
        "hermes-agent_web_1": "hermes-agent",
        "fulcrum-bch_fulcrum_1": "fulcrum-bch",
        "bch-explorer_api_1": "bch-explorer-api",
      },
    });
    const murmurMain = murmurRes.composeJson.services.find((s: any) => s.name === "murmur");
    expect(murmurMain?.addToMainNetwork).toBe(true);
    expect(murmurMain?.environment).toEqual([
      { key: "MURMUR_FIND_HERMES", value: "Hermes Agent=http://hermes-agent:18789" },
      { key: "FULL_NODE_APPS", value: "Fulcrum=fulcrum-bch,Explorer=bch-explorer-api" },
    ]);

    const desc = sanitizeUmbrelDescriptionText(
      "Use `transmission_server_1`, `qbittorrent_server_1`, `sabnzbd_web_1`, `http://prowlarr_server_1:9696`, and `http://sportarr_server_1:1867`.",
      1867,
      1867,
      {
        appId: "sportarr",
        serviceRenameMap: { server: "sportarr" },
        knownExternalAppIds: new Set(["transmission", "qbittorrent", "sabnzbd", "prowlarr"]),
      },
    );
    expect(desc).toBe(
      "Use `transmission`, `qbittorrent`, `sabnzbd`, `http://prowlarr:9696`, and `http://sportarr:1867`.",
    );
  });

  it("inlines declarative *.template env_file entries (dojo soroban) while keeping explicit environment precedence and ignoring mutable settings.env", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-envfile-"));
    try {
      fs.writeFileSync(
        path.join(tmpDir, "soroban.env.template"),
        [
          "# Soroban constants",
          'SOROBAN_LOG_LEVEL="info"',
          "SOROBAN_P2P_LISTEN_PORT=1042",
          "SOROBAN_P2P_LOWWATER=16 # inline comment",
          'SOROBAN_ANNOUNCE="on"',
          "PLACEHOLDER=changeme",
        ].join("\n"),
        "utf8",
      );
      fs.writeFileSync(path.join(tmpDir, "settings.env"), "FERNET_KEY=changeme\nCUSTOM_FLAG=should_ignore\n", "utf8");

      const direct = loadEnvFileTemplateEntries(
        ["${APP_DATA_DIR}/soroban.env", { path: "${APP_DATA_DIR}/settings.env" }],
        tmpDir,
      );
      expect(direct).toEqual([
        { key: "SOROBAN_LOG_LEVEL", value: "info" },
        { key: "SOROBAN_P2P_LISTEN_PORT", value: "1042" },
        { key: "SOROBAN_P2P_LOWWATER", value: "16" },
        { key: "SOROBAN_ANNOUNCE", value: "on" },
      ]);

      const res = transpileCompose({
        appId: "dojo",
        appName: "Dojo",
        manifestPort: 3027,
        allocatedPort: 3027,
        umbrelAppDir: tmpDir,
        umbrelCompose: {
          services: {
            app_proxy: { environment: { APP_HOST: "dojo_nginx_1", APP_PORT: 8081 } },
            nginx: { image: "ghcr.io/dojo-open-source-project/dojo-nginx:1.30.0-umbrel1" },
            soroban: {
              image: "ghcr.io/dojo-open-source-project/dojo-soroban:0.4.2-umbrel1",
              env_file: ["${APP_DATA_DIR}/soroban.env"],
              environment: {
                SOROBAN_ANNOUNCE: "off",
                NET_DOJO_SOROBAN_IPV4: "dojo_soroban_1",
              },
            },
          },
        },
        staticExports: {},
        initialFormFields: [],
        hasDependencies: true,
      });

      const sorobanSvc = res.composeJson.services.find((s: any) => s.name === "dojo-soroban");
      expect(sorobanSvc?.environment).toEqual(
        expect.arrayContaining([
          { key: "SOROBAN_LOG_LEVEL", value: "info" },
          { key: "SOROBAN_P2P_LISTEN_PORT", value: "1042" },
          { key: "SOROBAN_P2P_LOWWATER", value: "16" },
          { key: "SOROBAN_ANNOUNCE", value: "off" },
          { key: "NET_DOJO_SOROBAN_IPV4", value: "dojo-soroban" },
        ]),
      );
      expect(sorobanSvc?.environment?.some((e: any) => e.key === "PLACEHOLDER")).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("applies etherpad postgres healthcheck, manifold-fedimint-guardian 0600 password init, and zennotes trusted proxy overrides", () => {
    // 1. Etherpad
    const etherpadRes = transpileCompose({
      appId: "etherpad",
      appName: "Etherpad",
      manifestPort: 9001,
      allocatedPort: 9001,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "etherpad_app_1", APP_PORT: 9001 } },
          app: {
            image: "etherpad/etherpad:3.3.24",
            user: "5001:0",
            depends_on: ["postgres"],
            volumes: ["${APP_DATA_DIR}/data/etherpad-var:/opt/etherpad-lite/var:rw"],
            environment: {
              ADMIN_PASSWORD: "${APP_PASSWORD}",
              DB_HOST: "etherpad_postgres_1",
            },
          },
          postgres: {
            image: "postgres:15-alpine",
            user: "1000:1000",
            environment: { POSTGRES_DB: "etherpad", POSTGRES_USER: "admin", POSTGRES_PASSWORD: "admin" },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const pgSvc = etherpadRes.composeJson.services.find((s: any) => s.name === "etherpad-postgres");
    expect(pgSvc?.healthCheck?.test).toBe("pg_isready -U admin -d etherpad");
    expect(pgSvc?.user).toBeUndefined();
    const epMain = etherpadRes.composeJson.services.find((s: any) => s.name === "etherpad");
    expect(epMain?.dependsOn).toEqual({
      "etherpad-postgres": { condition: "service_healthy" },
      "etherpad-init-permissions": { condition: "service_healthy" },
    });

    // 2. Manifold Fedimint Guardian
    const manifoldRes = transpileCompose({
      appId: "manifold-fedimint-guardian",
      appName: "Manifold Fedimint Guardian",
      manifestPort: 8483,
      allocatedPort: 8483,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "manifold-fedimint-guardian_app_1", APP_PORT: 8181 } },
          app: {
            image: "ghcr.io/fedibtc/manifold-fman:3bf597d3f73122678d91b69c2c32da7dfa850084",
            environment: {
              FLEET_MANAGER_ADMIN_HTTP_AUTH: "password",
              FLEET_MANAGER_ADMIN_HTTP_PASSWORD_FILE: "/admin-password",
            },
            volumes: ["${APP_DATA_DIR}/data:/data", "${APP_DATA_DIR}/admin-password:/admin-password:ro"],
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: true,
    });
    const manifoldMain = manifoldRes.composeJson.services.find((s: any) => s.name === "manifold-fedimint-guardian");
    const manifoldInit = manifoldRes.composeJson.services.find(
      (s: any) => s.name === "manifold-fedimint-guardian-init-password",
    );
    expect(manifoldMain?.environment?.find((e: any) => e.key === "FLEET_MANAGER_ADMIN_HTTP_PASSWORD_FILE")?.value).toBe(
      "/data/.admin-password",
    );
    expect(manifoldMain?.volumes?.some((v: any) => v.containerPath === "/admin-password")).toBe(false);
    expect(manifoldMain?.dependsOn).toEqual({
      "manifold-fedimint-guardian-init-password": { condition: "service_completed_successfully" },
    });
    expect(manifoldInit?.image).toBe("busybox:1.37");
    expect(manifoldInit?.user).toBe("0:0");
    expect(manifoldInit?.environment).toEqual([
      { key: "ADMIN_PASSWORD", value: "${APP_PASSWORD:-${APP_PASSWORD_AUTO}}" },
    ]);
    expect(manifoldInit?.command?.[0]).toContain("chmod 600 /data/.admin-password");
    expect(
      manifoldRes.formFields.some((f) => f.env_variable === "APP_PASSWORD" && f.type === "password" && !f.required),
    ).toBe(true);
    expect(manifoldRes.formFields.some((f) => f.env_variable === "APP_PASSWORD_AUTO" && f.type === "random")).toBe(
      true,
    );

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-manifold-data-"));
    try {
      const srcDir = path.join(tmpDir, "src");
      const destDir = path.join(tmpDir, "dest");
      fs.mkdirSync(srcDir, { recursive: true });
      fs.writeFileSync(path.join(srcDir, "admin-password.template"), "${APP_PASSWORD}\n", "utf8");
      copyAndPrepareAppDataFiles(srcDir, destDir, "manifold-fedimint-guardian", {
        app: "manifold-fedimint-guardian",
      });
      expect(fs.existsSync(path.join(destDir, "data", "admin-password"))).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    // 3. ZenNotes
    const zenRes = transpileCompose({
      appId: "zennotes",
      appName: "ZenNotes",
      manifestPort: 7878,
      allocatedPort: 7878,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "zennotes_web_1", APP_PORT: 7878 } },
          web: {
            image: "adibhanna/zennotes:2.97.0",
            environment: {
              ZENNOTES_AUTH_TOKEN: "${APP_PASSWORD}",
              ZENNOTES_TRUSTED_PROXIES: "10.21.0.1/32",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const zenMain = zenRes.composeJson.services.find((s: any) => s.name === "zennotes");
    expect(zenMain?.environment?.find((e: any) => e.key === "ZENNOTES_TRUSTED_PROXIES")?.value).toBe("172.16.0.0/12");
  });

  it("handles Full Store #12 systemic transpiler fixes (db images, base64 secrets, preserved upstream hostnames, bare host:port, Caddyfile, containerNameMap, baked-in UID 1000 init-permissions)", () => {
    // 1. postgres-documentdb and non-ha timescaledb detected as DB, timescaledb-ha excluded
    expect(isDatabaseImage("ghcr.io/ferretdb/postgres-documentdb:17-0.104.0")).toBe(true);
    expect(isDatabaseImage("timescale/timescaledb:2.8.1-pg14")).toBe(true);
    expect(isDatabaseImage("timescale/timescaledb-ha:pg17.11-ts2.32.0")).toBe(false);

    // 2. base64 prioritized before derive_entropy/hex in parseUmbrelExports
    const exp = parseUmbrelExports(
      `export APP_WEALTHFOLIO_SECRET_KEY="$(derive_entropy "env-key" | head -c32 | base64 | tr -d '\\n')"`,
      "Wealthfolio",
    );
    expect(exp.formFields.find((f) => f.env_variable === "APP_WEALTHFOLIO_SECRET_KEY")).toMatchObject({
      type: "random",
      min: 32,
      encoding: "base64",
    });

    // 3. Preserved upstream hostnames (bark-wallet, miner-sentinel, nostrudel) + bare host:port & Caddyfile (tdex) + baked-in UID 1000
    const barkRes = transpileCompose({
      appId: "bark-wallet",
      appName: "Bark",
      manifestPort: 8080,
      allocatedPort: 8080,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "bark-wallet_web_1", APP_PORT: 8080 } },
          web: { image: "secondark/bark-web:0.12.0" },
          api: { image: "secondark/bark-web-api:0.12.0" },
          barkd: { image: "secondark/bark:0.9.0" },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(barkRes.composeJson.services.map((s: any) => s.name)).toContain("api");
    expect(barkRes.composeJson.services.map((s: any) => s.name)).toContain("barkd");

    const tdexRes = transpileCompose({
      appId: "tdex",
      appName: "TDEX",
      manifestPort: 8080,
      allocatedPort: 8080,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "tdex_caddy_1", APP_PORT: 8080 } },
          caddy: {
            image: "caddy:2.6.4-alpine",
            volumes: ["${APP_DATA_DIR}/caddy-data/Caddyfile:/etc/caddy/Caddyfile"],
          },
          oceand: {
            image: "ghcr.io/vulpemventures/oceand:v0.1.17",
            volumes: ["${APP_DATA_DIR}/ocean-data:/home/ocean/.oceand"],
          },
          tdexd: {
            image: "ghcr.io/tdex-network/tdexd:v1.0.1",
            volumes: ["${APP_DATA_DIR}/tdexd:/home/tdex/.tdex-daemon"],
            environment: { TDEX_WALLET_ADDR: "oceand:18000" },
          },
          dashboard: { image: "ghcr.io/tdex-network/dashboard:v1.0.2" },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const tdexdSvc = tdexRes.composeJson.services.find((s: any) => s.name === "tdex-tdexd");
    const oceandSvc = tdexRes.composeJson.services.find((s: any) => s.name === "tdex-oceand");
    const tdexInit = tdexRes.composeJson.services.find((s: any) => s.name === "tdex-init-permissions");
    expect(tdexdSvc?.environment?.find((e: any) => e.key === "TDEX_WALLET_ADDR")?.value).toBe("tdex-oceand:18000");
    expect(oceandSvc?.healthCheck?.test).toContain("/dev/tcp/127.0.0.1/18000");
    expect(tdexdSvc?.dependsOn?.["tdex-oceand"]).toEqual({ condition: "service_healthy" });
    expect(tdexInit).toBeDefined();

    // 4. Caddyfile transformation + containerNameMap in data files + akaunting hooks/pre-start -> data/umbrel-bootstrap
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-smoke12-data-"));
    try {
      const tdexSrc = path.join(tmpDir, "tdex-src");
      const tdexDest = path.join(tmpDir, "tdex-dest");
      fs.mkdirSync(path.join(tdexSrc, "caddy-data"), { recursive: true });
      fs.writeFileSync(path.join(tdexSrc, "caddy-data", "Caddyfile"), "reverse_proxy tdex_tdexd_1:9092\n");
      copyAndPrepareAppDataFiles(tdexSrc, tdexDest, "tdex", tdexRes.serviceRenameMap);
      expect(fs.readFileSync(path.join(tdexDest, "data", "caddy-data", "Caddyfile"), "utf8")).toContain(
        "tdex-tdexd:9092",
      );

      const akaSrc = path.join(tmpDir, "aka-src");
      const akaDest = path.join(tmpDir, "aka-dest");
      fs.mkdirSync(path.join(akaSrc, "hooks"), { recursive: true });
      fs.writeFileSync(path.join(akaSrc, "hooks", "pre-start"), "#!/usr/bin/env bash\necho ok\n");
      copyAndPrepareAppDataFiles(akaSrc, akaDest, "akaunting", { web: "akaunting" });
      expect(fs.existsSync(path.join(akaDest, "data", "umbrel-bootstrap"))).toBe(true);
      expect((fs.statSync(path.join(akaDest, "data", "umbrel-bootstrap")).mode & 0o111) !== 0).toBe(true);

      const planeSrc = path.join(tmpDir, "plane-src");
      const planeDest = path.join(tmpDir, "plane-dest");
      fs.mkdirSync(path.join(planeSrc, "config"), { recursive: true });
      fs.writeFileSync(path.join(planeSrc, "config", "nginx.conf"), "proxy_pass http://plane-minio-1:9000;\n");
      copyAndPrepareAppDataFiles(
        planeSrc,
        planeDest,
        "plane",
        { minio: "plane-minio" },
        { containerNameMap: { "plane-minio-1": "plane-minio" } },
      );
      expect(fs.readFileSync(path.join(planeDest, "data", "config", "nginx.conf"), "utf8")).toContain(
        "http://plane-minio:9000;",
      );

      const torqSrc = path.join(tmpDir, "torq-src");
      const torqDest = path.join(tmpDir, "torq-dest");
      fs.mkdirSync(torqSrc, { recursive: true });
      fs.writeFileSync(path.join(torqSrc, "passwd"), "user:x:1000:1000:,,,:/tmp:/bin/bash\n");
      copyAndPrepareAppDataFiles(torqSrc, torqDest, "torq", { torq: "torq", db: "torq-db" });
      expect(fs.existsSync(path.join(torqDest, "data", "passwd"))).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    // 5. originless STORAGE_MAX normalization, chainforensics nginx rewrite, btcpay-server & torq DB healthchecks
    const origRes = transpileCompose({
      appId: "originless",
      appName: "Originless",
      manifestPort: 3232,
      allocatedPort: 3232,
      umbrelCompose: { services: { web: { image: "ghcr.io/besoeasy/originless:0.1.0" } } },
      staticExports: {},
      initialFormFields: [
        { type: "text", label: "Max Storage", required: false, default: "10G", env_variable: "STORAGE_MAX" },
      ],
      hasDependencies: false,
    });
    expect(origRes.formFields.find((f) => f.env_variable === "STORAGE_MAX")?.default).toBe("10GB");

    const cfRes = transpileCompose({
      appId: "chainforensics",
      appName: "ChainForensics",
      manifestPort: 80,
      allocatedPort: 80,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "chainforensics_web_1", APP_PORT: 80 } },
          web: { image: "dirtmcgrit/chainforensics-web:1.2.0" },
          api: { image: "dirtmcgrit/chainforensics:1.2.0" },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(cfRes.composeJson.services.find((s: any) => s.name === "chainforensics")?.command?.[0]).toContain(
      "chainforensics-api:3000",
    );

    const torqRes = transpileCompose({
      appId: "torq",
      appName: "Torq",
      manifestPort: 7028,
      allocatedPort: 7028,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "torq_torq_1", APP_PORT: 7028 } },
          torq: { image: "lncapital/torq:2.2.9" },
          db: {
            image: "timescale/timescaledb:2.8.1-pg14",
            user: "1000:1000",
            volumes: ["${APP_DATA_DIR}/data/torq:/var/lib/postgresql/data", "${APP_DATA_DIR}/passwd:/etc/passwd:ro"],
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const torqDb = torqRes.composeJson.services.find((s: any) => s.name === "torq-db");
    expect(torqDb?.user).toBeUndefined();
    expect(torqDb?.volumes?.some((v: any) => v.containerPath === "/etc/passwd")).toBe(false);
    expect(torqDb?.healthCheck?.test).toBe("pg_isready -U postgres");
    expect(torqRes.composeJson.services.find((s: any) => s.name === "torq")?.dependsOn?.["torq-db"]).toEqual({
      condition: "service_healthy",
    });
  });

  it("keeps init-permissions alive with service_healthy and sets restart: 'no' on remaining service_completed_successfully targets", () => {
    const bitaxeRes = transpileCompose({
      appId: "bitaxe-sentry",
      appName: "Bitaxe Sentry",
      manifestPort: 7070,
      allocatedPort: 7070,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "bitaxe-sentry_web_1", APP_PORT: 7070 } },
          sentry: {
            image: "zachprice105/bitaxe-sentry:v0.8.0",
            user: "1000:1000",
            volumes: ["${APP_DATA_DIR}/data/sentry:/var/lib/bitaxe"],
            environment: {
              DB_PATH: "/var/lib/bitaxe/bitaxe_sentry.db",
              DB_DATA_DIR: "/var/lib/bitaxe",
            },
          },
          web: {
            image: "zachprice105/bitaxe-sentry:v0.8.0",
            user: "1000:1000",
            command: "uvicorn bitaxe_sentry.sentry.webapp:app --host 0.0.0.0 --port 7070",
            volumes: ["${APP_DATA_DIR}/data/sentry:/var/lib/bitaxe"],
            depends_on: ["sentry"],
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const ymlSvcs = bitaxeRes.composeYamlObj.services;
    const initYml = ymlSvcs["bitaxe-sentry-init-permissions"];
    expect(initYml?.restart).toBeUndefined();
    expect(initYml?.command?.[0]).toContain("rm -f /tmp/.init-done &&");
    expect(initYml?.command?.[0]).toContain("touch /tmp/.init-done || exit 1");
    expect(initYml?.command?.[0]).toContain("trap 'exit 0' TERM INT; while :; do sleep 3600 & wait $$!; done");
    expect(initYml?.healthcheck).toEqual({
      test: "test -f /tmp/.init-done",
      interval: "30s",
      timeout: "5s",
      retries: 3,
      start_period: "1s",
      start_interval: "1s",
    });
    expect(ymlSvcs["bitaxe-sentry"]?.depends_on?.["bitaxe-sentry-init-permissions"]).toEqual({
      condition: "service_healthy",
    });
    expect(ymlSvcs["bitaxe-sentry-sentry"]?.depends_on?.["bitaxe-sentry-init-permissions"]).toEqual({
      condition: "service_healthy",
    });
    expect(ymlSvcs["bitaxe-sentry"]?.restart).toBeUndefined();
    expect(ymlSvcs["bitaxe-sentry-sentry"]?.restart).toBeUndefined();

    const dumped = jsyaml.dump(bitaxeRes.composeYamlObj, {
      lineWidth: -1,
      noRefs: true,
      sortKeys: false,
      indent: 2,
    });
    expect(dumped).not.toContain("restart: 'no'");
    expect(dumped).toContain("condition: service_healthy");

    // Also verify APP_OVERRIDES one-shot init containers (e.g. endurain-init-key)
    const endurainRes = transpileCompose({
      appId: "endurain",
      appName: "Endurain",
      manifestPort: 8080,
      allocatedPort: 8080,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "endurain_app_1", APP_PORT: 8080 } },
          app: {
            image: "ghcr.io/endurain-project/endurain:v0.10.0",
            volumes: ["${APP_DATA_DIR}/data/app:/data"],
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(endurainRes.composeYamlObj.services["endurain-init-key"]?.restart).toBe("no");
    const endurainDumped = jsyaml.dump(endurainRes.composeYamlObj, {
      lineWidth: -1,
      noRefs: true,
      sortKeys: false,
      indent: 2,
    });
    expect(endurainDumped).toContain("restart: 'no'");

    // Verify enforceOneShotRestartPolicies overrides unsafe policies and preserves on-failure
    const sample: Record<string, any> = {
      services: {
        app: {
          image: "alpine",
          depends_on: {
            "init-missing": { condition: "service_completed_successfully" },
            "init-always": { condition: "service_completed_successfully" },
            "init-unless": { condition: "service_completed_successfully" },
            "init-bool": { condition: "service_completed_successfully" },
            "init-on-failure": { condition: "service_completed_successfully" },
            db: { condition: "service_healthy" },
          },
        },
        "init-missing": { image: "busybox" },
        "init-always": { image: "busybox", restart: "always" },
        "init-unless": { image: "busybox", restart: "unless-stopped" },
        "init-bool": { image: "busybox", restart: false },
        "init-on-failure": { image: "busybox", restart: "on-failure" },
        db: { image: "postgres" },
      },
    };
    enforceOneShotRestartPolicies(sample);
    expect(sample.services["init-missing"].restart).toBe("no");
    expect(sample.services["init-always"].restart).toBe("no");
    expect(sample.services["init-unless"].restart).toBe("no");
    expect(sample.services["init-bool"].restart).toBe("no");
    expect(sample.services["init-on-failure"].restart).toBe("on-failure");
    expect(sample.services.db.restart).toBeUndefined();
    expect(sample.services.app.restart).toBeUndefined();
  });

  it("exposes configurable admin username, email, and required password fields and renders accurate Default Credentials", () => {
    // 1. miner-sentinel style: separate hardcoded username + email + APP_PASSWORD
    const minerRes = transpileCompose({
      appId: "miner-sentinel",
      appName: "MinerSentinel",
      manifestPort: 3082,
      allocatedPort: 3082,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "miner-sentinel_web_1", APP_PORT: 80 } },
          web: { image: "dcbert/minersentinel-frontend:v1.2.0" },
          backend: {
            image: "dcbert/minersentinel-backend:v1.2.0",
            environment: {
              DJANGO_SUPERUSER_USERNAME: "admin",
              DJANGO_SUPERUSER_EMAIL: "admin@umbrel.local",
              DJANGO_SUPERUSER_PASSWORD: "${APP_PASSWORD}",
              DJANGO_SECRET_KEY: "${APP_SEED}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(minerRes.formFields.find((f) => f.env_variable === "APP_SEED")).toMatchObject({ type: "random" });
    expect(minerRes.formFields.find((f) => f.env_variable === "DJANGO_SUPERUSER_USERNAME")).toMatchObject({
      type: "text",
      required: false,
      default: "tipi",
    });
    expect(minerRes.formFields.find((f) => f.env_variable === "DJANGO_SUPERUSER_EMAIL")).toMatchObject({
      type: "email",
      required: false,
      default: "tipi@tipi.local",
    });
    expect(minerRes.formFields.find((f) => f.env_variable === "APP_PASSWORD")).toMatchObject({
      type: "password",
      required: false,
    });
    expect(minerRes.formFields.find((f) => f.env_variable === "APP_PASSWORD_AUTO")).toMatchObject({
      type: "random",
    });
    const minerBackend = minerRes.composeJson.services.find((s: any) => s.name === "backend");
    expect(minerBackend?.environment?.find((e: any) => e.key === "DJANGO_SUPERUSER_USERNAME")?.value).toBe(
      "${DJANGO_SUPERUSER_USERNAME:-tipi}",
    );
    expect(minerBackend?.environment?.find((e: any) => e.key === "DJANGO_SUPERUSER_EMAIL")?.value).toBe(
      "${DJANGO_SUPERUSER_EMAIL:-tipi@tipi.local}",
    );
    const minerMeta = buildRuntipiConfigAndDescription({
      appId: "miner-sentinel",
      umbrelManifest: {
        id: "miner-sentinel",
        name: "MinerSentinel",
        version: "v1.2.0",
        defaultUsername: "admin",
        deterministicPassword: true,
      },
      allocatedPort: 3082,
      mainImageTag: "v1.2.0",
      formFields: minerRes.formFields,
      createdAt: 1700000000000,
      updatedAt: 1700000005000,
    });
    expect(minerMeta.descriptionMd).toContain("`DJANGO_SUPERUSER_USERNAME`");
    expect(minerMeta.descriptionMd).toContain("defaults to `tipi`");
    expect(minerMeta.descriptionMd).toContain("`DJANGO_SUPERUSER_EMAIL`");
    expect(minerMeta.descriptionMd).toContain("defaults to `tipi@tipi.local`");
    expect(minerMeta.descriptionMd).toContain("Optional during installation via `APP_PASSWORD`");
    expect(minerMeta.descriptionMd).toContain("`APP_PASSWORD_AUTO`");
    expect(minerMeta.descriptionMd).not.toContain("Username / Email");

    // 2. Email-only admin login (tududi/akaunting/hortusfox/pocketbase/seafile)
    const tududiRes = transpileCompose({
      appId: "tududi",
      appName: "Tududi",
      manifestPort: 3382,
      allocatedPort: 3382,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "tududi_web_1", APP_PORT: 3002 } },
          web: {
            image: "chrisvel/tududi:2.1.6",
            environment: {
              TUDUDI_USER_EMAIL: "umbrel@umbrel.local",
              TUDUDI_USER_PASSWORD: "${APP_PASSWORD}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(tududiRes.formFields.find((f) => f.env_variable === "TUDUDI_USER_EMAIL")).toMatchObject({
      type: "email",
      required: false,
      default: "tipi@tipi.local",
    });
    expect(tududiRes.formFields.find((f) => f.env_variable === "APP_PASSWORD")).toMatchObject({
      type: "password",
      required: false,
    });
    expect(tududiRes.formFields.find((f) => f.env_variable === "APP_PASSWORD_AUTO")).toMatchObject({
      type: "random",
    });
    const tududiMeta = buildRuntipiConfigAndDescription({
      appId: "tududi",
      umbrelManifest: {
        id: "tududi",
        name: "Tududi",
        version: "2.1.6",
        defaultUsername: "umbrel@umbrel.local",
        defaultPassword: "${APP_PASSWORD}",
      },
      allocatedPort: 3382,
      mainImageTag: "2.1.6",
      formFields: tududiRes.formFields,
      createdAt: 1700000000000,
      updatedAt: 1700000005000,
    });
    expect(tududiMeta.descriptionMd).toContain("Username (Email)");
    expect(tududiMeta.descriptionMd).toContain("`TUDUDI_USER_EMAIL`");
    expect(tududiMeta.descriptionMd).toContain("Optional during installation via `APP_PASSWORD`");
    expect(tududiMeta.descriptionMd).toContain("`APP_PASSWORD_AUTO`");

    // 3. solidtime keeps SUPER_ADMINS as optional text and clarifies no auto-created user
    const solidtimeRes = transpileCompose({
      appId: "solidtime",
      appName: "Solidtime",
      manifestPort: 8770,
      allocatedPort: 8770,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "solidtime_web_1", APP_PORT: 8000 } },
          web: {
            image: "solidtime/solidtime:0.23.0",
            environment: { SUPER_ADMINS: "admin@umbrel.local" },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(solidtimeRes.formFields.find((f) => f.env_variable === "SUPER_ADMINS")).toMatchObject({
      type: "text",
      required: false,
      default: "admin@tipi.local",
    });
    const solidtimeMeta = buildRuntipiConfigAndDescription({
      appId: "solidtime",
      umbrelManifest: { id: "solidtime", name: "Solidtime", version: "0.23.0" },
      allocatedPort: 8770,
      mainImageTag: "0.23.0",
      formFields: solidtimeRes.formFields,
      createdAt: 1700000000000,
      updatedAt: 1700000005000,
    });
    expect(solidtimeMeta.descriptionMd).toContain("No default account is created automatically");

    // 4. librechat removes false admin@tipi.local claim
    const libreMeta = buildRuntipiConfigAndDescription({
      appId: "librechat",
      umbrelManifest: { id: "librechat", name: "LibreChat", version: "0.8.7", defaultUsername: "umbrel@umbrel.local" },
      allocatedPort: 7050,
      mainImageTag: "0.8.7",
      formFields: [],
      createdAt: 1700000000000,
      updatedAt: 1700000005000,
    });
    expect(libreMeta.descriptionMd).toContain("No default credentials");
    expect(libreMeta.descriptionMd).not.toContain("admin@tipi.local");

    // 5. influxdb shares INFLUXDB_ADMIN_USER across chronograf and influxdb sidecar
    const influxRes = transpileCompose({
      appId: "influxdb",
      appName: "InfluxDB",
      manifestPort: 8888,
      allocatedPort: 8888,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "influxdb_chronograf_1", APP_PORT: 8888 } },
          chronograf: {
            image: "chronograf:1.11.4",
            environment: { INFLUXDB_USERNAME: "admin", INFLUXDB_PASSWORD: "${APP_PASSWORD}" },
          },
          "influxdb-sidecar": {
            image: "influxdb:1.13.2",
            environment: { INFLUXDB_ADMIN_USER: "admin", INFLUXDB_ADMIN_PASSWORD: "${APP_PASSWORD}" },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(influxRes.formFields.find((f) => f.env_variable === "INFLUXDB_ADMIN_USER")).toMatchObject({
      type: "text",
      required: false,
      default: "tipi",
    });
    expect(influxRes.formFields.find((f) => f.env_variable === "APP_PASSWORD")).toMatchObject({
      type: "password",
      required: false,
    });
    expect(influxRes.formFields.find((f) => f.env_variable === "APP_PASSWORD_AUTO")).toMatchObject({
      type: "random",
    });
    expect(
      influxRes.composeJson.services
        .find((s: any) => s.name === "influxdb")
        ?.environment?.find((e: any) => e.key === "INFLUXDB_USERNAME")?.value,
    ).toBe("${INFLUXDB_ADMIN_USER:-tipi}");
    expect(
      influxRes.composeJson.services
        .find((s: any) => s.name === "influxdb-influxdb-sidecar")
        ?.environment?.find((e: any) => e.key === "INFLUXDB_ADMIN_USER")?.value,
    ).toBe("${INFLUXDB_ADMIN_USER:-tipi}");

    // 6. agora rewrites entrypoint.sh and configures optional APP_ADMIN_USERNAME (default tipi) + APP_PASSWORD fallback
    const agoraRes = transpileCompose({
      appId: "agora",
      appName: "Agora",
      manifestPort: 80,
      allocatedPort: 80,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "agora_web_1", APP_PORT: 80 } },
          web: { image: "nginx:1.30.7-alpine" },
          filebrowser: {
            image: "filebrowser/filebrowser:v2.21.1",
            environment: { APP_PASSWORD: "${APP_PASSWORD}" },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(agoraRes.formFields.find((f) => f.env_variable === "APP_ADMIN_USERNAME")).toMatchObject({
      type: "text",
      required: false,
      default: "tipi",
    });
    expect(agoraRes.formFields.find((f) => f.env_variable === "APP_PASSWORD")).toMatchObject({
      type: "password",
      required: false,
    });
    expect(agoraRes.formFields.find((f) => f.env_variable === "APP_PASSWORD_AUTO")).toMatchObject({
      type: "random",
    });
    expect(
      agoraRes.composeJson.services
        .find((s: any) => s.name === "agora-filebrowser")
        ?.environment?.find((e: any) => e.key === "APP_ADMIN_USERNAME")?.value,
    ).toBe("${APP_ADMIN_USERNAME:-tipi}");

    const agoraTmp = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-agora-"));
    try {
      const agoraSrc = path.join(agoraTmp, "src");
      const agoraDest = path.join(agoraTmp, "dest");
      fs.mkdirSync(agoraSrc, { recursive: true });
      fs.writeFileSync(path.join(agoraSrc, "entrypoint.sh"), "/filebrowser users add umbrel ${APP_PASSWORD}\n");
      copyAndPrepareAppDataFiles(agoraSrc, agoraDest, "agora", agoraRes.serviceRenameMap);
      expect(fs.readFileSync(path.join(agoraDest, "data", "entrypoint.sh"), "utf8")).toContain(
        '/filebrowser users add "${APP_ADMIN_USERNAME:-tipi}" "${APP_PASSWORD}"',
      );
    } finally {
      fs.rmSync(agoraTmp, { recursive: true, force: true });
    }
  });

  it("never leaks 'umbrel' in contract defaults, form_fields, compose branding, descriptions, or data files (anti-regression)", () => {
    // 1. No built-in external contract variable may default to or mention "umbrel"
    for (const [envVar, spec] of Object.entries(UMBREL_EXTERNAL_CONTRACT_VARS)) {
      expect(envVar).not.toMatch(/umbrel/i);
      expect(spec.label).not.toMatch(/umbrel/i);
      expect(spec.hint || "").not.toMatch(/umbrel/i);
      expect(String(spec.default ?? "")).not.toMatch(/umbrel/i);
    }
    expect(createFormFieldFromContract("APP_BITCOIN_RPC_USER")?.default).toBe("runtipi");
    expect(String(createFormFieldFromContract("APP_BITCOIN_RPC_AUTH")?.default)).toMatch(/^runtipi:/);

    // 2. Bassin & Bitcoin consumers get default "runtipi" for APP_BITCOIN_RPC_USER and Runtipi branding in ckpool.conf.template
    const bassinRes = transpileCompose({
      appId: "bassin",
      appName: "Bassin",
      manifestPort: 5008,
      allocatedPort: 5008,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "bassin_web_1", APP_PORT: 8080 } },
          web: { image: "ghcr.io/blockdyor/bassin-ui:4eaec46" },
          init: {
            image: "alpine:3.22.1",
            environment: {
              APP_BITCOIN_RPC_USER: "${APP_BITCOIN_RPC_USER}",
              APP_BITCOIN_RPC_PASS: "${APP_BITCOIN_RPC_PASS}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: true,
    });
    expect(bassinRes.formFields.find((f) => f.env_variable === "APP_BITCOIN_RPC_USER")?.default).toBe("runtipi");
    for (const f of bassinRes.formFields) {
      expect(JSON.stringify(f)).not.toMatch(/umbrel/i);
    }

    // 3. bitcoin-knots & am-i-exposed overrides and canary env_variable remapping emit zero "umbrel" in form_fields
    const knotsRes = transpileCompose({
      appId: "bitcoin-knots",
      appName: "Bitcoin Knots",
      manifestPort: 2105,
      allocatedPort: 2105,
      umbrelCompose: {
        services: {
          bitcoind: {
            image: "ghcr.io/retropex/umbrel-bitcoin-knots:1.2.13",
            environment: {
              RPC_USER: "${APP_BITCOIN_KNOTS_RPC_USER}",
              RPC_PASS: "${APP_BITCOIN_KNOTS_RPC_PASS}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(knotsRes.formFields.find((f) => f.env_variable === "APP_BITCOIN_KNOTS_RPC_USER")).toMatchObject({
      label: "Bitcoin Knots RPC Username",
      default: "runtipi",
    });

    const amIExposedRes = transpileCompose({
      appId: "am-i-exposed",
      appName: "am-i.exposed",
      manifestPort: 4080,
      allocatedPort: 4080,
      umbrelCompose: {
        services: {
          web: {
            image: "ghcr.io/copexit/am-i-exposed-umbrel:v0.45.0",
            environment: { APP_MEMPOOL_PORT: "${APP_MEMPOOL_PORT}" },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: true,
    });
    expect(amIExposedRes.formFields.find((f) => f.env_variable === "APP_MEMPOOL_PORT")?.hint).not.toMatch(/umbrel/i);

    const canaryRes = transpileCompose({
      appId: "canary",
      appName: "Canary Wallet",
      manifestPort: 3005,
      allocatedPort: 3005,
      umbrelCompose: {
        services: {
          web: { image: "schjonhaug/canary-frontend:v1.7.4" },
          backend: {
            image: "schjonhaug/canary-backend:v1.7.4",
            environment: {
              CANARY_TX_EXPLORER_PLATFORM: "umbrel",
              CANARY_UMBREL_NTFY_URL: "${APP_CANARY_UMBREL_NTFY_URL:-}",
              CUSTOM_FALLBACK_USER: "${APP_CUSTOM_USER:-umbrel}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    for (const f of canaryRes.formFields) {
      expect(JSON.stringify(f)).not.toMatch(/umbrel/i);
    }
    expect(canaryRes.formFields.find((f) => f.env_variable === "APP_CANARY_RUNTIPI_NTFY_URL")?.label).toBe(
      "Canary Wallet Ntfy URL",
    );
    expect(canaryRes.formFields.find((f) => f.env_variable === "APP_CUSTOM_USER")?.default).toBe("runtipi");
    const canaryBackendEnv = canaryRes.composeJson.services.find((s: any) => s.name === "canary-backend")?.environment;
    expect(canaryBackendEnv).toContainEqual({
      key: "CANARY_UMBREL_NTFY_URL",
      value: "${APP_CANARY_RUNTIPI_NTFY_URL}",
    });
    // Container-internal protocol flag remains intact
    expect(canaryBackendEnv).toContainEqual({
      key: "CANARY_TX_EXPLORER_PLATFORM",
      value: "umbrel",
    });

    // 4. Upstream exports.sh static RPC users ("umbrel") normalize to "runtipi"
    const parsedBchExports = parseUmbrelExports(
      'export APP_BITCOIN_CASH_NODE_RPC_USER="umbrel"\nexport APP_NAMECOIN_RPC_USER="umbrel"\n',
      "Bitcoin Cash Node",
    );
    expect(parsedBchExports.staticExports.APP_BITCOIN_CASH_NODE_RPC_USER).toBe("runtipi");
    expect(parsedBchExports.staticExports.APP_NAMECOIN_RPC_USER).toBe("runtipi");

    // 5. User-facing compose branding & @umbrel.local emails are rewritten while URLs, images & internal flags are preserved
    const brandingRes = transpileCompose({
      appId: "branding-check",
      appName: "Branding Check",
      manifestPort: 8080,
      allocatedPort: 8080,
      umbrelCompose: {
        services: {
          web: {
            image: "ghcr.io/getumbrel/example-umbrel:1.0.0",
            command: ["sh", "-c", 'echo "Open from the Umbrel home screen"'],
            environment: {
              LNBITS_SITE_TITLE: "LNbits - Umbrel",
              POOL_IDENTIFIER: '"Public Pool on Umbrel"',
              POOL_SIGNATURE: "GoBrrrPool_Umbrel",
              VAPID_SUBJECT: "mailto:admin@umbrel.local",
              DOCS_URL: "https://github.com/oren-z0/holesail-switchboard/blob/main/docs/Umbrel.md",
              TARGET: "umbrel",
              DEP_ENV: "UMBREL",
              HOST_OS: "umbrel",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const brandingSvc = brandingRes.composeJson.services[0];
    expect(brandingSvc.image).toBe("ghcr.io/getumbrel/example-umbrel:1.0.0");
    expect(brandingSvc.command[2]).toBe('echo "Open from the Runtipi home screen"');
    expect(brandingSvc.environment).toContainEqual({ key: "LNBITS_SITE_TITLE", value: "LNbits - Runtipi" });
    expect(brandingSvc.environment).toContainEqual({ key: "POOL_IDENTIFIER", value: '"Public Pool on Runtipi"' });
    expect(brandingSvc.environment).toContainEqual({ key: "POOL_SIGNATURE", value: "GoBrrrPool_Runtipi" });
    expect(brandingSvc.environment).toContainEqual({ key: "VAPID_SUBJECT", value: "mailto:admin@tipi.local" });
    expect(brandingSvc.environment).toContainEqual({
      key: "DOCS_URL",
      value: "https://github.com/oren-z0/holesail-switchboard/blob/main/docs/Umbrel.md",
    });
    expect(brandingSvc.environment).toContainEqual({ key: "TARGET", value: "umbrel" });
    expect(brandingSvc.environment).toContainEqual({ key: "DEP_ENV", value: "UMBREL" });
    expect(brandingSvc.environment).toContainEqual({ key: "HOST_OS", value: "umbrel" });

    // 6. Descriptions rewrite http://umbrel:<port>, <your-umbrel-host>, /umbrel-mcp.php & credentials without touching https://umbrel.com
    const sanitizedDesc = sanitizeUmbrelDescriptionText(
      "Use http://umbrel:8008, http://<your-umbrel-host>:1988/mcp, /umbrel-mcp.php, and visit https://umbrel.com or https://docs.bffless.app/deployment/umbrel/.",
      8008,
      20060,
    );
    expect(sanitizedDesc).toContain("http://runtipi:20060");
    expect(sanitizedDesc).toContain("http://<your-runtipi-host>:1988/mcp");
    expect(sanitizedDesc).toContain("/runtipi-mcp.php");
    expect(sanitizedDesc).toContain("https://umbrel.com");
    expect(sanitizedDesc).toContain("https://docs.bffless.app/deployment/umbrel/");

    const { descriptionMd: btcExpMd } = buildRuntipiConfigAndDescription({
      appId: "btc-rpc-explorer",
      umbrelManifest: {
        id: "btc-rpc-explorer",
        name: "BTC RPC Explorer",
        version: "3.5.1",
        defaultUsername: "umbrel",
        deterministicPassword: true,
      },
      allocatedPort: 3002,
      mainImageTag: "3.5.1",
      formFields: [{ type: "random", label: "BTC RPC Explorer password", min: 32, env_variable: "APP_PASSWORD" }],
      createdAt: 1700000000000,
      updatedAt: 1700000005000,
    });
    expect(btcExpMd).toContain("- **Username**: `runtipi` (any username is accepted)");
    expect(btcExpMd.match(/## Default Credentials[\s\S]*?(?=\n## |\s*$)/)?.[0] || "").not.toMatch(/umbrel/i);

    const { descriptionMd: urbitMd } = buildRuntipiConfigAndDescription({
      appId: "urbit",
      umbrelManifest: {
        id: "urbit",
        name: "Urbit",
        version: "v4.6",
        defaultUsername: "umbrel",
        deterministicPassword: true,
      },
      allocatedPort: 21955,
      mainImageTag: "v4.6",
      formFields: [{ type: "random", label: "Urbit password", min: 32, env_variable: "APP_PASSWORD" }],
      createdAt: 1700000000000,
      updatedAt: 1700000005000,
    });
    expect(urbitMd).toContain("password-only login");
    expect(urbitMd.match(/## Default Credentials[\s\S]*?(?=\n## |\s*$)/)?.[0] || "").not.toMatch(/umbrel/i);

    const { descriptionMd: copypartyMd } = buildRuntipiConfigAndDescription({
      appId: "copyparty",
      umbrelManifest: {
        id: "copyparty",
        name: "copyparty",
        version: "1.20.29",
        defaultUsername: "admin",
        defaultPassword: "umbrel",
      },
      allocatedPort: 3923,
      mainImageTag: "1.20.29",
      formFields: [],
      createdAt: 1700000000000,
      updatedAt: 1700000005000,
    });
    expect(copypartyMd).toContain("- **Password**: `runtipi`");

    // 7. copyAndPrepareAppDataFiles replaces Umbrel branding in data files and renames poznote's umbrel-mcp.php
    const tmpData = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-branding-data-"));
    try {
      const bassinSrc = path.join(tmpData, "bassin-src");
      const bassinDest = path.join(tmpData, "bassin-dest");
      fs.mkdirSync(path.join(bassinSrc, "data", "config"), { recursive: true });
      fs.writeFileSync(
        path.join(bassinSrc, "data", "config", "ckpool.conf.template"),
        '{\n  "btcsig": "/mined by Bassin on Umbrel/"\n}\n',
      );
      copyAndPrepareAppDataFiles(
        bassinSrc,
        bassinDest,
        "bassin",
        { web: "bassin" },
        {
          referencedTemplates: new Set(["ckpool.conf.template"]),
        },
      );
      expect(fs.readFileSync(path.join(bassinDest, "data", "config", "ckpool.conf.template"), "utf8")).toContain(
        '"/mined by Bassin on Runtipi/"',
      );

      const cpSrc = path.join(tmpData, "cp-src");
      const cpDest = path.join(tmpData, "cp-dest");
      fs.mkdirSync(path.join(cpSrc, "data", "config"), { recursive: true });
      fs.writeFileSync(path.join(cpSrc, "data", "config", "config.conf"), "[accounts]\n  admin: umbrel\n");
      copyAndPrepareAppDataFiles(cpSrc, cpDest, "copyparty", { web: "copyparty" });
      expect(fs.readFileSync(path.join(cpDest, "data", "config", "config.conf"), "utf8")).toContain("admin: runtipi");

      const datumSrc = path.join(tmpData, "datum-src");
      const datumDest = path.join(tmpData, "datum-dest");
      fs.mkdirSync(path.join(datumSrc, "data", "settings"), { recursive: true });
      fs.writeFileSync(
        path.join(datumSrc, "data", "settings", "datum_gateway_config.json"),
        '{"api":{"admin_password":"umbrel"},"mining":{"coinbase_tag_primary":"DATUM on Umbrel"}}\n',
      );
      copyAndPrepareAppDataFiles(datumSrc, datumDest, "datum", { web: "datum" });
      const datumOut = fs.readFileSync(path.join(datumDest, "data", "settings", "datum_gateway_config.json"), "utf8");
      expect(datumOut).toContain('"admin_password":"runtipi"');
      expect(datumOut).toContain('"DATUM on Runtipi"');

      const pozSrc = path.join(tmpData, "poz-src");
      const pozDest = path.join(tmpData, "poz-dest");
      fs.mkdirSync(pozSrc, { recursive: true });
      fs.writeFileSync(
        path.join(pozSrc, "umbrel-mcp.php"),
        "<?php\nheader('Location: login.php?redirect=umbrel-mcp.php');\ndefine('UMBREL_MCP_TOKEN', '${APP_POZNOTE_MCP_AUTH_TOKEN}');\n// Restart Poznote from Umbrel\n",
      );
      copyAndPrepareAppDataFiles(pozSrc, pozDest, "poznote", { app: "poznote" });
      expect(fs.existsSync(path.join(pozDest, "data", "umbrel-mcp.php"))).toBe(false);
      const pozOut = fs.readFileSync(path.join(pozDest, "data", "runtipi-mcp.php"), "utf8");
      expect(pozOut).toContain("redirect=runtipi-mcp.php");
      expect(pozOut).toContain("RUNTIPI_MCP_TOKEN");
      expect(pozOut).toContain("Restart Poznote from Runtipi");
    } finally {
      fs.rmSync(tmpData, { recursive: true, force: true });
    }
  });

  it("handles empty entrypoint, read_only+tmpfs, APP_VERSION, $$ escapes, network aliases, *_SEEDS, CMD healthchecks, ES init-permissions, and APP_PROXY_PORT templates", () => {
    const res = transpileCompose({
      appId: "demo-fixes",
      appName: "Demo Fixes",
      appVersion: "1.2.3",
      manifestPort: 8080,
      allocatedPort: 9090,
      umbrelCompose: {
        services: {
          web: {
            image: "example/web:1.2.3",
            entrypoint: [],
            read_only: true,
            tmpfs: ["/tmp:mode=1777"],
            command: ["sh", "-c", "echo $$DEVICE_DOMAIN_NAME && echo ${APP_VERSION}"],
            environment: {
              APP_VER: "${APP_VERSION}",
              DB_URL: "postgresql://u:p@demo-db:5432/db",
              POSTGRES_SEEDS: "db-seed",
            },
            healthcheck: {
              test: ["CMD", "node", "-e", "fetch('http://localhost:3000').then(r => process.exit(r.ok ? 0 : 1))"],
            },
          },
          db: {
            image: "postgres:16-alpine",
            networks: { backend: { aliases: ["demo-db"] } },
          },
          "db-seed": {
            image: "elasticsearch:7.17.27",
            volumes: ["${APP_DATA_DIR}/data/es:/usr/share/elasticsearch/data"],
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const web = res.composeJson.services.find((s: any) => s.name === "demo-fixes");
    expect(web?.entrypoint).toEqual([]);
    expect(web?.readOnly).toBeUndefined();
    expect(web?.command?.[2]).toBe("echo $$DEVICE_DOMAIN_NAME && echo 1.2.3");
    expect(web?.environment?.find((e: any) => e.key === "APP_VER")?.value).toBe("1.2.3");
    expect(web?.environment?.find((e: any) => e.key === "DB_URL")?.value).toBe(
      "postgresql://u:p@demo-fixes-db:5432/db",
    );
    expect(web?.environment?.find((e: any) => e.key === "POSTGRES_SEEDS")?.value).toBe("demo-fixes-db-seed");
    expect(web?.healthCheck?.test).toContain(
      "'fetch('\\''http://localhost:3000'\\'').then(r => process.exit(r.ok ? 0 : 1))'",
    );

    const esSvc = res.composeJson.services.find((s: any) => s.name === "demo-fixes-db-seed");
    expect(esSvc?.dependsOn?.["demo-fixes-init-permissions"]).toEqual({ condition: "service_healthy" });

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-fixes-data-"));
    try {
      const srcDir = path.join(tmpDir, "src");
      const destDir = path.join(tmpDir, "dest");
      fs.mkdirSync(srcDir, { recursive: true });
      fs.writeFileSync(
        path.join(srcDir, "nginx.conf.template"),
        "proxy_set_header Host localhost:${APP_PROXY_PORT};\n",
      );
      copyAndPrepareAppDataFiles(srcDir, destDir, "opencloud", { web: "opencloud-web" }, { allocatedPort: 9090 });
      expect(fs.readFileSync(path.join(destDir, "data", "nginx.conf"), "utf8")).not.toContain("APP_PROXY_PORT");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("rewrites dockhand username, hermes-agent GATEWAY_IP default, pocketbase fallback, description emails, and 'an Runtipi' grammar", () => {
    const dockhandRes = transpileCompose({
      appId: "dockhand",
      appName: "Dockhand",
      manifestPort: 3000,
      allocatedPort: 3866,
      umbrelCompose: {
        services: {
          web: { image: "fnsys/dockhand:v1.0.62" },
          "login-setup": {
            image: "fnsys/dockhand:v1.0.62",
            entrypoint: [
              "sh",
              "-ec",
              'curl -d \'{"username":"umbrel","password":"${APP_PASSWORD}"}\' http://127.0.0.1:3000/api/users',
            ],
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    const loginSvc = dockhandRes.composeJson.services.find((s: any) => s.name === "dockhand-login-setup");
    expect(loginSvc?.entrypoint?.[2]).toContain('"username":"${APP_ADMIN_USERNAME:-tipi}"');
    expect(loginSvc?.entrypoint?.[2]).toContain('"password":"${APP_PASSWORD:-${APP_PASSWORD_AUTO}}"');
    expect(loginSvc?.entrypoint?.[2]).not.toContain('"username":"umbrel"');
    expect(dockhandRes.formFields.find((f) => f.env_variable === "APP_ADMIN_USERNAME")).toMatchObject({
      type: "text",
      required: false,
      default: "tipi",
    });

    const hermesRes = transpileCompose({
      appId: "hermes-agent",
      appName: "Hermes Agent",
      manifestPort: 9120,
      allocatedPort: 18790,
      umbrelCompose: {
        services: {
          web: {
            image: "ghcr.io/getumbrel/hermes-agent-umbrel:v1.1.1-6",
            environment: {
              HERMES_UMBREL_LOGIN_URL: "http://${GATEWAY_IP}:18790/",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(hermesRes.formFields.find((f) => f.env_variable === "GATEWAY_IP")?.default).toBe("172.17.0.1");

    const sanitized = sanitizeUmbrelDescriptionText(
      "Sign in as `umbrel@umbrel.local` without an Umbrel login. An Umbrel dashboard opens.",
      3000,
      3000,
    );
    expect(sanitized).toContain("`admin@tipi.local`");
    expect(sanitized).toContain("without a Runtipi login.");
    expect(sanitized).toContain("A Runtipi dashboard opens.");

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "uruntipi-pb-data-"));
    try {
      const srcDir = path.join(tmpDir, "src");
      const destDir = path.join(tmpDir, "dest");
      fs.mkdirSync(path.join(srcDir, "data", "migrations"), { recursive: true });
      fs.writeFileSync(
        path.join(srcDir, "data", "migrations", "initial_superuser.js"),
        'record.set("password", $os.getenv("UMBREL_INITIAL_PASSWORD") || "umbrel-pocketbase")\n',
      );
      fs.writeFileSync(path.join(srcDir, "launch.html"), "<p>An Umbrel dashboard launch</p>\n");
      copyAndPrepareAppDataFiles(srcDir, destDir, "pocketbase", { web: "pocketbase" });
      const mig = fs.readFileSync(path.join(destDir, "data", "migrations", "initial_superuser.js"), "utf8");
      expect(mig).toContain('"tipi-pocketbase"');
      expect(mig).not.toContain('"umbrel-pocketbase"');
      expect(fs.readFileSync(path.join(destDir, "data", "launch.html"), "utf8")).toContain(
        "A Runtipi dashboard launch",
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("replaces neko NEKO_WEBRTC_EPR with UDPMUX=52000, adds NAT1TO1=${INTERNAL_IP}, and documents WebRTC networking", () => {
    const nekoRes = transpileCompose({
      appId: "neko",
      appName: "Neko",
      manifestPort: 3880,
      allocatedPort: 3880,
      umbrelCompose: {
        services: {
          app_proxy: { environment: { APP_HOST: "neko_neko_1", APP_PORT: 8080 } },
          neko: {
            image: "ghcr.io/m1k1o/neko/firefox:3.2.0",
            shm_size: "2gb",
            ports: ["52000:52000/udp"],
            environment: [
              "PUID=1000",
              "PGID=1000",
              "NEKO_DESKTOP_SCREEN=1920x1080@30",
              "NEKO_MEMBER_MULTIUSER_ADMIN_PASSWORD=${APP_PASSWORD}",
              "NEKO_WEBRTC_EPR=52000-52100",
              "NEKO_WEBRTC_ICELITE=0",
            ],
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });

    const nekoSvc = nekoRes.composeJson.services.find((s: any) => s.name === "neko");
    expect(nekoSvc?.environment).toEqual([
      { key: "PUID", value: "1000" },
      { key: "PGID", value: "1000" },
      { key: "NEKO_DESKTOP_SCREEN", value: "1920x1080@30" },
      { key: "NEKO_MEMBER_MULTIUSER_ADMIN_PASSWORD", value: "${APP_PASSWORD:-${APP_PASSWORD_AUTO}}" },
      { key: "NEKO_WEBRTC_UDPMUX", value: "52000" },
      { key: "NEKO_WEBRTC_NAT1TO1", value: "${INTERNAL_IP}" },
      { key: "NEKO_WEBRTC_ICELITE", value: "0" },
    ]);
    expect(nekoSvc?.addPorts).toEqual([{ hostPort: 52000, containerPort: 52000, udp: true, tcp: false }]);
    expect(nekoRes.composeYamlObj.services.neko.environment).toEqual([
      "PUID=1000",
      "PGID=1000",
      "NEKO_DESKTOP_SCREEN=1920x1080@30",
      "NEKO_MEMBER_MULTIUSER_ADMIN_PASSWORD=${APP_PASSWORD:-${APP_PASSWORD_AUTO}}",
      "NEKO_WEBRTC_UDPMUX=52000",
      "NEKO_WEBRTC_NAT1TO1=${INTERNAL_IP}",
      "NEKO_WEBRTC_ICELITE=0",
    ]);
    expect(nekoRes.composeYamlObj.services.neko.ports).toEqual(["52000:52000/udp"]);

    const { descriptionMd } = buildRuntipiConfigAndDescription({
      appId: "neko",
      umbrelManifest: {
        id: "neko",
        name: "Neko",
        tagline: "A web browser you share with friends",
        description: "Neko is a web browser that several people can use at once.",
        version: "3.2.0-patch.1",
        port: 3880,
        category: "networking",
      },
      allocatedPort: 3880,
      mainImageTag: "3.2.0",
      formFields: nekoRes.formFields,
      tipiVersion: 4,
    });
    expect(descriptionMd).toContain("## WebRTC Networking");
    expect(descriptionMd).toContain("NEKO_WEBRTC_UDPMUX=52000");
    expect(descriptionMd).toContain("NEKO_WEBRTC_NAT1TO1=${INTERNAL_IP}");
    expect(descriptionMd).toContain("`APP_PASSWORD_AUTO`");
  });

  it("enforces configurable install credentials on readur, pigallery2, and wanderer while keeping internal APP_PASSWORD apps random", () => {
    const readurRes = transpileCompose({
      appId: "readur",
      appName: "Readur",
      manifestPort: 8000,
      allocatedPort: 8000,
      umbrelCompose: {
        services: {
          readur: {
            image: "ghcr.io/readur/readur:3.2.0",
            environment: { ADMIN_PASSWORD: "readur2024" },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(readurRes.formFields.find((f) => f.env_variable === "APP_PASSWORD")).toMatchObject({
      type: "password",
      required: false,
    });
    expect(readurRes.formFields.find((f) => f.env_variable === "APP_PASSWORD_AUTO")).toMatchObject({
      type: "random",
    });
    expect(
      readurRes.composeJson.services
        .find((s: any) => s.name === "readur")
        ?.environment?.find((e: any) => e.key === "ADMIN_PASSWORD")?.value,
    ).toBe("${APP_PASSWORD:-${APP_PASSWORD_AUTO}}");

    const piRes = transpileCompose({
      appId: "pigallery2",
      appName: "PiGallery2",
      manifestPort: 80,
      allocatedPort: 80,
      umbrelCompose: {
        services: {
          pigallery2: {
            image: "bpatrik/pigallery2:4.0.0",
            environment: {
              "Users-enforcedUsers": '[{"name":"admin","role":"Admin","password":"${APP_PASSWORD}"}]',
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(piRes.formFields.find((f) => f.env_variable === "APP_ADMIN_USERNAME")).toMatchObject({
      type: "text",
      required: false,
      default: "tipi",
    });
    expect(
      piRes.composeJson.services
        .find((s: any) => s.name === "pigallery2")
        ?.environment?.find((e: any) => e.key === "Users-enforcedUsers")?.value,
    ).toBe(
      '[{"name":"${APP_ADMIN_USERNAME:-tipi}","role":"Admin","password":"${APP_PASSWORD:-${APP_PASSWORD_AUTO}}"}]',
    );

    const appsmithRes = transpileCompose({
      appId: "appsmith",
      appName: "Appsmith",
      manifestPort: 80,
      allocatedPort: 80,
      umbrelCompose: {
        services: {
          appsmith: {
            image: "appsmith/appsmith-ce:v1.90",
            environment: {
              APPSMITH_ENCRYPTION_PASSWORD: "${APP_PASSWORD}",
              APPSMITH_ENCRYPTION_SALT: "${APP_PASSWORD}",
            },
          },
        },
      },
      staticExports: {},
      initialFormFields: [],
      hasDependencies: false,
    });
    expect(appsmithRes.formFields.find((f) => f.env_variable === "APP_PASSWORD")?.type).toBe("random");
    expect(appsmithRes.formFields.some((f) => f.env_variable === "APP_PASSWORD_AUTO")).toBe(false);
  });
});
