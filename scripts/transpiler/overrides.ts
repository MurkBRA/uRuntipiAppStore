import type { FormFieldInput } from "./contracts.ts";

export interface AppOverride {
  /** Optional modifications to form fields */
  modifyFormFields?: (fields: FormFieldInput[]) => FormFieldInput[];
  /** Optional service modifications during transpilation */
  modifyService?: (serviceName: string, service: Record<string, any>, origKey: string) => void;
  /** Optional full services list modifications before compose schema serialization */
  modifyServicesList?: (services: Array<Record<string, any>>) => void;
  /** Optional compose-level modifications */
  postProcessCompose?: (compose: Record<string, any>) => void;
  /** Static environment defaults for variables */
  staticEnvOverrides?: Record<string, string>;
}

export const APP_OVERRIDES: Record<string, AppOverride> = {
  wanderer: {
    modifyFormFields: (fields) => {
      if (fields.some((f) => f.env_variable === "UPLOAD_USER")) return fields;
      return [
        {
          type: "text",
          label: "Wanderer Upload Username",
          hint: 'Optional. Leave blank to use default username "tipi".',
          required: false,
          default: "tipi",
          env_variable: "UPLOAD_USER",
        },
        ...fields,
      ];
    },
    modifyService: (serviceName, service) => {
      // wanderer-db uses flomp/wanderer-db which lacks curl (/curl: not found)
      if (serviceName === "wanderer-db") {
        Reflect.deleteProperty(service, "healthCheck");
      }
      // wanderer web depends on wanderer-db
      if (serviceName === "wanderer" && service.dependsOn?.["wanderer-db"]) {
        service.dependsOn["wanderer-db"] = { condition: "service_started" };
      }
      if (serviceName === "wanderer" && Array.isArray(service.environment)) {
        service.environment = service.environment.map((entry: any) =>
          entry?.key === "UPLOAD_USER" ? { ...entry, value: "${UPLOAD_USER:-tipi}" } : entry,
        );
      }
    },
  },
  peerswap: {
    modifyFormFields: (fields) => {
      return fields.map((f) => {
        if (f.env_variable === "ELEMENTS_DATA_DIR") {
          return {
            type: "text",
            label: f.label || "Peerswap elements data dir",
            required: false,
            default: "/data/elements",
            env_variable: "ELEMENTS_DATA_DIR",
          };
        }
        return f;
      });
    },
  },
  adventurelog: {
    modifyService: (serviceName, service, origKey) => {
      if (origKey === "db" || serviceName === "adventurelog-db") {
        service.healthCheck = {
          test: "pg_isready -U adventure -d database",
          interval: "5s",
          timeout: "5s",
          retries: 10,
          startPeriod: "10s",
        };
      }
    },
  },
  gitlab: {
    modifyService: (serviceName, service) => {
      if (serviceName === "gitlab") {
        service.hostname = "gitlab";
      }
    },
  },
  wger: {
    modifyService: (serviceName, service) => {
      if (serviceName === "wger-celery_beat" && Array.isArray(service.volumes)) {
        for (const vol of service.volumes) {
          if (
            typeof vol.containerPath === "string" &&
            (vol.containerPath.includes("${APP_DATA_DIR}") || vol.containerPath === "/beat/")
          ) {
            vol.containerPath = "/beat";
          }
        }
      }
      if (serviceName === "wger-celery_worker" || serviceName === "wger-celery_beat") {
        service.environment = [
          ...(service.environment || []),
          { key: "DJANGO_DB_HOST", value: "wger-db" },
          { key: "DJANGO_DB_PORT", value: "5432" },
          { key: "DJANGO_DB_DATABASE", value: "wger" },
          { key: "DJANGO_DB_USER", value: "wger" },
          { key: "DJANGO_DB_PASSWORD", value: "wger" },
          { key: "CELERY_BROKER", value: "redis://wger-cache:6379/2" },
          { key: "CELERY_BACKEND", value: "redis://wger-cache:6379/2" },
          { key: "DJANGO_CACHE_LOCATION", value: "redis://wger-cache:6379/1" },
        ];
        Reflect.deleteProperty(service, "healthCheck");
      }
      if (serviceName === "wger-celery_beat" && service.dependsOn?.["wger-celery_worker"]) {
        service.dependsOn["wger-celery_worker"] = { condition: "service_started" };
      }
    },
    modifyFormFields: (fields) => {
      // Remove any spurious ips_with_port text field
      return fields.filter((f) => f.env_variable !== "ips_with_port");
    },
  },
  "blockstream-blind-oracle": {
    modifyFormFields: (fields) => {
      return fields.map((f) => {
        if (f.env_variable === "APP_TAILSCALE_URL") {
          return {
            type: "text",
            label: f.label || "Blockstream Blind Oracle tailscale url",
            required: false,
            default: "",
            env_variable: "APP_TAILSCALE_URL",
          };
        }
        return f;
      });
    },
  },
  "bitcoin-knots": {
    modifyService: (serviceName, service) => {
      if (serviceName === "bitcoin-knots" && Array.isArray(service.environment)) {
        for (const entry of service.environment) {
          if (entry.key === "BITCOIND_IP") {
            entry.value = "127.0.0.1";
          } else if (entry.key === "BITCOIND_EXTRA_ARGS" && !String(entry.value).includes("-rpcbind=")) {
            entry.value = entry.value ? `${entry.value},-rpcbind=0.0.0.0` : "-rpcbind=0.0.0.0";
          }
        }
      }
    },
    modifyFormFields: (fields) => {
      return fields.map((f) => {
        if (f.env_variable === "APP_BITCOIN_KNOTS_RPC_USER") {
          return {
            type: "text",
            label: "Bitcoin Knots RPC Username",
            required: false,
            default: "runtipi",
            env_variable: "APP_BITCOIN_KNOTS_RPC_USER",
          };
        }
        if (f.env_variable === "APP_BITCOIN_KNOTS_RPC_PASS") {
          return {
            type: "random",
            label: f.label || "Bitcoin Knots RPC password",
            min: 32,
            env_variable: "APP_BITCOIN_KNOTS_RPC_PASS",
          };
        }
        return f;
      });
    },
  },
  frigate: {
    modifyService: (serviceName, service) => {
      if (serviceName === "frigate") {
        service.shmSize = "256mb";
      }
    },
  },
  hermitstash: {
    modifyService: (serviceName, service) => {
      if (serviceName === "hermitstash" && Array.isArray(service.environment)) {
        for (const entry of service.environment) {
          if (entry.key === "TRUST_PROXY" && entry.value === "10.21.0.0/16") {
            entry.value = "172.16.0.0/12";
          }
        }
      }
    },
  },
  albyhub: {
    modifyFormFields: (fields) => {
      return fields.map((f) => {
        if (f.env_variable === "APP_ALBYHUB_LN_BACKEND") {
          return {
            ...f,
            type: "text",
            required: false,
            default: f.default || "LDK",
            hint: "Lightning backend type: LDK (built-in default) or LND (requires LND address, cert, and macaroon below).",
          };
        }
        if (f.env_variable === "APP_ALBYHUB_LND_ADDRESS") {
          return {
            ...f,
            type: "text",
            required: false,
            default: "",
            hint: "Optional gRPC host:port when using an LND backend (e.g. lightning:10009). Leave empty for default LDK backend.",
          };
        }
        if (f.env_variable === "APP_ALBYHUB_LND_CERT_FILE") {
          return {
            ...f,
            type: "text",
            required: false,
            default: "",
            hint: "Optional LND TLS cert path when using an LND backend (e.g. /lnd/tls.cert). Leave empty for default LDK backend.",
          };
        }
        if (f.env_variable === "APP_ALBYHUB_LND_MACAROON_FILE") {
          return {
            ...f,
            type: "text",
            required: false,
            default: "",
            hint: "Optional LND macaroon path when using an LND backend (e.g. /lnd/data/chain/bitcoin/mainnet/admin.macaroon). Leave empty for default LDK backend.",
          };
        }
        return f;
      });
    },
  },
  lightning: {
    staticEnvOverrides: {
      APP_LIGHTNING_COMMAND:
        "--configfile=/data/.lnd/umbrel-lnd.conf --listen=0.0.0.0:9735 --rpclisten=0.0.0.0:10009 --restlisten=0.0.0.0:8080 --bitcoin.active --bitcoin.${APP_BITCOIN_NETWORK} --bitcoin.node=bitcoind --bitcoind.rpchost=${APP_BITCOIN_NODE_IP}:${APP_BITCOIN_RPC_PORT} --bitcoind.rpcuser=${APP_BITCOIN_RPC_USER} --bitcoind.rpcpass=${APP_BITCOIN_RPC_PASS} --bitcoind.zmqpubrawblock=tcp://${APP_BITCOIN_NODE_IP}:${APP_BITCOIN_ZMQ_RAWBLOCK_PORT} --bitcoind.zmqpubrawtx=tcp://${APP_BITCOIN_NODE_IP}:${APP_BITCOIN_ZMQ_RAWTX_PORT}",
    },
    modifyFormFields: (fields) => fields.filter((f) => f.env_variable !== "APP_LIGHTNING_COMMAND"),
  },
  lndg: {
    modifyFormFields: (fields) => {
      return fields.map((f) => {
        if (f.env_variable === "APP_LNDG_CSRF_TRUSTED_ORIGINS") {
          return {
            type: "text",
            label: f.label || "LNDg CSRF trusted origins",
            hint: "Optional comma-and-quote separated trusted origins override (leave empty for Runtipi defaults).",
            required: false,
            default: "",
            env_variable: "APP_LNDG_CSRF_TRUSTED_ORIGINS",
          };
        }
        return f;
      });
    },
    modifyService: (serviceName, service) => {
      if (serviceName === "lndg" && Array.isArray(service.environment)) {
        const entry = service.environment.find((e: any) => e.key === "LNDG_CSRF_TRUSTED_ORIGINS");
        if (entry) {
          entry.value =
            "${APP_LNDG_CSRF_TRUSTED_ORIGINS:-https://${APP_DOMAIN}','http://${APP_DOMAIN}','http://${LOCAL_DOMAIN}:${APP_PORT}','https://${LOCAL_DOMAIN}:${APP_PORT}','http://${INTERNAL_IP}:${APP_PORT}}";
        }
      }
    },
  },
  dojo: {
    modifyFormFields: (fields) => {
      return fields.map((f) => {
        if (f.env_variable === "APP_DOJO_BTC_NETWORK") {
          return {
            type: "text",
            label: "Dojo Bitcoin Network",
            hint: "Bitcoin network mode for Dojo (mainnet or testnet; use testnet for testnet3, testnet4, or signet).",
            required: false,
            default: "mainnet",
            env_variable: "APP_DOJO_BTC_NETWORK",
          };
        }
        if (f.env_variable === "APP_DOJO_CHAIN") {
          return {
            type: "text",
            label: "Dojo Bitcoin Chain",
            hint: "Exact Bitcoin chain for Dojo Connect page & explorer links (mainnet, testnet, testnet4, or signet).",
            required: false,
            default: "mainnet",
            env_variable: "APP_DOJO_CHAIN",
          };
        }
        if (f.env_variable === "APP_DOJO_INDEXER_BATCH_SUPPORT") {
          return {
            type: "text",
            label: "Dojo Indexer Batch Support",
            hint: "Set to 'active' when using Fulcrum, or 'inactive' when using Electrs.",
            required: false,
            default: "inactive",
            env_variable: "APP_DOJO_INDEXER_BATCH_SUPPORT",
          };
        }
        return f;
      });
    },
  },
  wazuh: {
    modifyService: (serviceName, service, origKey) => {
      if (Array.isArray(service.environment)) {
        const COMPLEX_PASSWORD_KEYS = new Set([
          "API_PASSWORD",
          "DASHBOARD_PASSWORD",
          "ADMIN_PASSWORD",
          "INDEXER_PASSWORD",
          "WAZUH_INDEXER_ADMIN_PASSWORD",
          "WAZUH_INDEXER_KIBANASERVER_PASSWORD",
          "WAZUH_INDEXER_MANAGER_PASSWORD",
          "WAZUH_MANAGER_API_PASSWORD",
          "WAZUH_MANAGER_WUI_PASSWORD",
        ]);
        for (const entry of service.environment) {
          if (
            COMPLEX_PASSWORD_KEYS.has(entry.key) &&
            typeof entry.value === "string" &&
            /^\$\{APP_[A-Z0-9_]+\}$/.test(entry.value)
          ) {
            entry.value = `Tipi.${entry.value}`;
          }
        }
      }

      if (serviceName === "wazuh-wazuh.certs-generator") {
        const volumes = Array.isArray(service.volumes) ? [...service.volumes] : [];
        if (!volumes.some((v: any) => v?.containerPath === "/indexer-data")) {
          volumes.push({
            hostPath: "${APP_DATA_DIR}/data/indexer",
            containerPath: "/indexer-data",
          });
        }
        if (!volumes.some((v: any) => v?.containerPath === "/dashboard-data")) {
          volumes.push({
            hostPath: "${APP_DATA_DIR}/data/dashboard",
            containerPath: "/dashboard-data",
          });
        }
        service.volumes = volumes;
        service.user = "0:0";
        service.entrypoint = ["/bin/sh", "-c"];
        service.command = [
          "([ -f /certificates/root-ca.pem ] || /entrypoint.sh) && mkdir -p /dashboard-data/config /dashboard-data/custom && chown -R 1000:1000 /certificates /indexer-data /dashboard-data && chmod -R a+rX /certificates",
        ];
      } else if (serviceName === "wazuh-wazuh.prepare" || origKey === "wazuh.prepare") {
        // Rename DEVICE_DOMAIN_NAME / DEVICE_HOSTNAME to avoid $DEVICE_* lint leaks in bash scripts,
        // and guard against empty values producing invalid "DNS:," SAN entries.
        if (Array.isArray(service.environment)) {
          service.environment = service.environment.map((entry: any) => {
            if (entry.key === "DEVICE_DOMAIN_NAME") return { ...entry, key: "WAZUH_DOMAIN_NAME" };
            if (entry.key === "DEVICE_HOSTNAME") return { ...entry, key: "WAZUH_HOSTNAME" };
            return entry;
          });
        }
        if (Array.isArray(service.entrypoint)) {
          service.entrypoint = service.entrypoint.map((part: any) =>
            typeof part === "string"
              ? part.replace(
                  'remoted_san="DNS:wazuh.manager,DNS:localhost,IP:127.0.0.1,DNS:$$DEVICE_DOMAIN_NAME,DNS:$$DEVICE_HOSTNAME"',
                  () =>
                    'remoted_san="DNS:wazuh.manager,DNS:localhost,IP:127.0.0.1"; [ -n "$$WAZUH_DOMAIN_NAME" ] && remoted_san="$$remoted_san,DNS:$$WAZUH_DOMAIN_NAME"; [ -n "$$WAZUH_HOSTNAME" ] && [ "$$WAZUH_HOSTNAME" != "$$WAZUH_DOMAIN_NAME" ] && remoted_san="$$remoted_san,DNS:$$WAZUH_HOSTNAME"',
                )
              : part,
          );
        }
      } else if (serviceName === "wazuh-wazuh.indexer-users") {
        const indexerHost = String(service.entrypoint || "").includes("https://wazuh.indexer:9200")
          ? "wazuh.indexer"
          : "wazuh-wazuh.indexer";
        const isV5 = indexerHost === "wazuh.indexer";
        service.entrypoint = [
          "/bin/bash",
          "-c",
          [
            "set -e",
            "put_user() {",
            "  local i",
            "  for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do",
            `    if curl -fsS --cacert /certs/root-ca.pem --cert /certs/admin.pem --key /certs/admin-key.pem -X PUT -H "Content-Type: application/json" -d "$$2" "https://${indexerHost}:9200/_plugins/_security/api/internalusers/$$1"; then`,
            "      echo",
            "      return 0",
            "    fi",
            "    sleep 3",
            "  done",
            "  return 1",
            "}",
            'put_user admin "{\\"password\\": \\"$$ADMIN_PASSWORD\\", \\"backend_roles\\": [\\"admin\\"]}"',
            ...(isV5 ? [] : ['put_user kibanaserver "{\\"password\\": \\"$$DASHBOARD_PASSWORD\\"}"']),
            "",
          ].join("\n"),
        ];
      }
    },
  },
  "based-pool-dashboard": {
    modifyFormFields: (fields) => {
      return fields.map((f) => {
        if (f.env_variable === "GATEWAY_IP") {
          return {
            ...f,
            default: "172.17.0.1",
            hint: "Docker bridge gateway IP used between the web proxy and scanner (typically 172.17.0.1 on Linux/Runtipi).",
          };
        }
        return f;
      });
    },
  },
  tunnelsats: {
    modifyService: (_serviceName, service) => {
      if (Array.isArray(service.environment)) {
        for (const entry of service.environment) {
          if (entry.key === "MANAGEMENT_TRUSTED_PROXY_HOST" && entry.value === "app_proxy") {
            entry.value = "runtipi-reverse-proxy";
          }
        }
      }
    },
  },
  namecoin: {
    modifyService: (serviceName, service) => {
      if (serviceName === "namecoin-namecoind" && Array.isArray(service.environment)) {
        for (const entry of service.environment) {
          if (entry.key === "NAMECOIND_IP") {
            entry.value = "0.0.0.0";
          }
        }
      }
    },
  },
  executor: {
    modifyFormFields: (fields) => {
      return fields.map((f) => {
        if (f.env_variable === "APP_EXECUTOR_TRUSTED_ORIGINS") {
          return {
            type: "text",
            label: f.label || "Executor trusted origins",
            hint: "Optional comma-separated trusted browser origins override (leave empty for Runtipi defaults).",
            required: false,
            default: "",
            env_variable: "APP_EXECUTOR_TRUSTED_ORIGINS",
          };
        }
        return f;
      });
    },
    modifyService: (serviceName, service) => {
      if (serviceName === "executor" && Array.isArray(service.environment)) {
        const entry = service.environment.find((e: any) => e.key === "EXECUTOR_TRUSTED_ORIGINS");
        if (entry) {
          entry.value =
            "${APP_EXECUTOR_TRUSTED_ORIGINS:-https://${APP_DOMAIN},http://${APP_DOMAIN},http://${LOCAL_DOMAIN}:${APP_PORT},https://${LOCAL_DOMAIN}:${APP_PORT},http://${INTERNAL_IP}:${APP_PORT}}";
        }
      }
    },
  },
  "am-i-exposed": {
    modifyFormFields: (fields) => {
      return fields.map((f) => {
        if (f.env_variable === "APP_MEMPOOL_PORT") {
          return {
            ...f,
            default: 8080,
            hint: "Internal HTTP port of your Mempool container on tipi_main_network (8080 for official Runtipi Mempool, 3006 for custom Mempool setups).",
          };
        }
        return f;
      });
    },
    modifyService: (serviceName, service) => {
      if (serviceName === "am-i-exposed") {
        const env = Array.isArray(service.environment) ? [...service.environment] : [];
        env.push(
          { key: "NGINX_ENTRYPOINT_LOCAL_RESOLVERS", value: "1" },
          { key: "NGINX_ENVSUBST_TEMPLATE_DIR", value: "/tmp/nginx-templates" },
        );
        service.environment = env;
        service.entrypoint = ["/bin/sh", "-c"];
        service.command = [
          "mkdir -p /tmp/nginx-templates && sed 's|proxy_pass http://$${APP_MEMPOOL_IP}:$${APP_MEMPOOL_PORT}/api/;|resolver $${NGINX_LOCAL_RESOLVERS} valid=30s ipv6=off; set $$mempool_upstream \"http://$${APP_MEMPOOL_IP}:$${APP_MEMPOOL_PORT}\"; proxy_pass $$mempool_upstream;|g' /etc/nginx/templates/default.conf.template > /tmp/nginx-templates/default.conf.template && exec /docker-entrypoint.sh nginx -g 'daemon off;'",
        ];
      }
    },
  },
  etherpad: {
    modifyService: (serviceName, service, origKey) => {
      if (origKey === "postgres" || serviceName === "etherpad-postgres") {
        service.healthCheck = {
          test: "pg_isready -U admin -d etherpad",
          interval: "5s",
          timeout: "5s",
          retries: 10,
          startPeriod: "10s",
        };
      }
      if (serviceName === "etherpad") {
        service.dependsOn = {
          "etherpad-postgres": { condition: "service_healthy" },
        };
      }
    },
  },
  "manifold-fedimint-guardian": {
    modifyFormFields: (fields) => {
      if (fields.some((f) => f.env_variable === "APP_PASSWORD")) {
        return fields;
      }
      return [
        ...fields,
        {
          type: "random",
          label: "Manifold Fedimint Guardian admin password",
          min: 32,
          env_variable: "APP_PASSWORD",
        },
      ];
    },
    modifyService: (serviceName, service) => {
      if (serviceName === "manifold-fedimint-guardian") {
        if (Array.isArray(service.environment)) {
          for (const entry of service.environment) {
            if (entry.key === "FLEET_MANAGER_ADMIN_HTTP_PASSWORD_FILE") {
              entry.value = "/data/.admin-password";
            }
          }
        }
        if (Array.isArray(service.volumes)) {
          service.volumes = service.volumes.filter((v: any) => v?.containerPath !== "/admin-password");
        }
        service.dependsOn = {
          ...(service.dependsOn && !Array.isArray(service.dependsOn) ? service.dependsOn : {}),
          "manifold-fedimint-guardian-init-password": { condition: "service_completed_successfully" },
        };
      }
    },
    modifyServicesList: (services) => {
      if (!services.some((s) => s.name === "manifold-fedimint-guardian-init-password")) {
        services.push({
          name: "manifold-fedimint-guardian-init-password",
          image: "busybox:1.37",
          user: "0:0",
          environment: [{ key: "ADMIN_PASSWORD", value: "${APP_PASSWORD}" }],
          entrypoint: ["/bin/sh", "-c"],
          command: [
            "umask 077 && printf '%s\\n' \"$$ADMIN_PASSWORD\" > /data/.admin-password && chmod 600 /data/.admin-password",
          ],
          volumes: [{ hostPath: "${APP_DATA_DIR}/data", containerPath: "/data" }],
        });
      }
    },
  },
  zennotes: {
    modifyService: (serviceName, service) => {
      if (serviceName === "zennotes" && Array.isArray(service.environment)) {
        for (const entry of service.environment) {
          if (entry.key === "ZENNOTES_TRUSTED_PROXIES" && entry.value === "10.21.0.1/32") {
            entry.value = "172.16.0.0/12";
          }
        }
      }
    },
  },
  akaunting: {
    modifyService: (serviceName, service) => {
      if (serviceName === "akaunting" && Array.isArray(service.volumes)) {
        for (const vol of service.volumes) {
          if (vol?.hostPath === "${APP_DATA_DIR}/data/hooks/pre-start") {
            vol.hostPath = "${APP_DATA_DIR}/data/umbrel-bootstrap";
          }
        }
      }
    },
  },
  booklore: {
    modifyService: (serviceName, service) => {
      if (serviceName === "booklore-db") {
        service.healthCheck = {
          test: "healthcheck.sh --connect --innodb_initialized",
          interval: "5s",
          timeout: "5s",
          retries: 20,
          startPeriod: "15s",
        };
      }
      if (serviceName === "booklore") {
        const prevDeps =
          service.dependsOn && typeof service.dependsOn === "object" && !Array.isArray(service.dependsOn)
            ? service.dependsOn
            : {};
        service.dependsOn = {
          ...prevDeps,
          "booklore-db": { condition: "service_healthy" },
        };
      }
    },
  },
  appwrite: {
    modifyService: (serviceName, service) => {
      if (
        (serviceName === "appwrite-openruntimes-executor" || serviceName === "appwrite-openruntimes-orchestrator") &&
        Array.isArray(service.command)
      ) {
        service.command = service.command.map((cmd: string) =>
          typeof cmd === "string"
            ? cmd.replace(
                /docker network inspect appwrite >\/dev\/null 2>&1 \|\|\s*\n\s*docker network create appwrite/g,
                "docker network inspect appwrite >/dev/null 2>&1 || docker network create appwrite || docker network inspect appwrite >/dev/null 2>&1",
              )
            : cmd,
        );
      }
    },
  },
  plane: {
    modifyServicesList: (services) => {
      const planeRuntimeEnv: Array<[string, string]> = [
        ["WEB_URL", "${APP_PROTOCOL:-http}://${APP_DOMAIN}"],
        ["API_BASE_URL", "${APP_PROTOCOL:-http}://${APP_DOMAIN}"],
        ["APP_DOMAIN", "${APP_DOMAIN}"],
        ["ALLOWED_HOSTS", "*"],
        ["CORS_ALLOWED_ORIGINS", "${APP_PROTOCOL:-http}://${APP_DOMAIN},http://${LOCAL_DOMAIN}:${APP_PORT}"],
        ["CSRF_TRUSTED_ORIGINS", "${APP_PROTOCOL:-http}://${APP_DOMAIN},http://${LOCAL_DOMAIN}:${APP_PORT}"],
        ["NGINX_HOST", "${APP_DOMAIN}"],
        ["APP_PROTOCOL", "${APP_PROTOCOL:-http}"],
        ["ENABLE_SIGNUP", "0"],
        ["DEBUG", "0"],
      ];
      for (const svc of services) {
        if (!Array.isArray(svc.environment)) continue;
        const hasPlaneEnv = svc.environment.some((e: any) => e?.key === "LIVE_SERVER_SECRET_KEY");
        if (!hasPlaneEnv) continue;
        for (const [key, value] of planeRuntimeEnv) {
          const existing = svc.environment.find((e: any) => e?.key === key);
          if (existing) {
            existing.value = value;
          } else {
            svc.environment.push({ key, value });
          }
        }
      }
    },
  },
  agora: {
    modifyService: (serviceName, service) => {
      if (serviceName === "agora-filebrowser") {
        const env = Array.isArray(service.environment) ? [...service.environment] : [];
        const existingIdx = env.findIndex((e: any) => e?.key === "APP_ADMIN_USERNAME");
        if (existingIdx >= 0) {
          env[existingIdx] = { key: "APP_ADMIN_USERNAME", value: "${APP_ADMIN_USERNAME:-tipi}" };
        } else {
          env.unshift({ key: "APP_ADMIN_USERNAME", value: "${APP_ADMIN_USERNAME:-tipi}" });
        }
        service.environment = env;
      }
    },
    modifyFormFields: (fields) => {
      const next: FormFieldInput[] = fields.map((f) =>
        f.env_variable === "APP_PASSWORD"
          ? {
              type: "password",
              label: "Agora Admin Password",
              required: false,
              env_variable: "APP_PASSWORD",
            }
          : f,
      );
      if (!next.some((f) => f.env_variable === "APP_ADMIN_USERNAME")) {
        const pwdIdx = next.findIndex((f) => f.env_variable === "APP_PASSWORD");
        const usernameField: FormFieldInput = {
          type: "text",
          label: "Agora Admin Username",
          required: false,
          default: "tipi",
          env_variable: "APP_ADMIN_USERNAME",
        };
        if (pwdIdx >= 0) next.splice(pwdIdx, 0, usernameField);
        else next.push(usernameField);
      }
      return next;
    },
  },
  "miner-sentinel": {
    modifyService: (serviceName, service) => {
      if ((serviceName === "backend" || serviceName === "data-service") && service.dependsOn) {
        const prevDeps =
          typeof service.dependsOn === "object" && !Array.isArray(service.dependsOn)
            ? service.dependsOn
            : Object.fromEntries(
                (Array.isArray(service.dependsOn) ? service.dependsOn : []).map((d: any) => [
                  String(d),
                  { condition: "service_started" },
                ]),
              );
        if ("miner-sentinel-db" in prevDeps) {
          prevDeps["miner-sentinel-db"] = { condition: "service_healthy" };
        }
        service.dependsOn = prevDeps;
      }
    },
  },
  komodo: {
    modifyService: (serviceName, service) => {
      if (serviceName === "komodo-postgres") {
        service.healthCheck = {
          test: "pg_isready -U admin -d postgres",
          interval: "5s",
          timeout: "5s",
          retries: 20,
          startPeriod: "10s",
        };
      }
      if (serviceName === "komodo-ferretdb") {
        const prevDeps =
          service.dependsOn && typeof service.dependsOn === "object" && !Array.isArray(service.dependsOn)
            ? service.dependsOn
            : {};
        service.dependsOn = {
          ...prevDeps,
          "komodo-postgres": { condition: "service_healthy" },
        };
      }
      if (serviceName === "komodo") {
        const prevDeps =
          service.dependsOn && typeof service.dependsOn === "object" && !Array.isArray(service.dependsOn)
            ? service.dependsOn
            : {};
        service.dependsOn = {
          ...prevDeps,
          "komodo-postgres": { condition: "service_healthy" },
          "komodo-ferretdb": { condition: "service_started" },
        };
        if (!Array.isArray(service.environment)) service.environment = [];
        const komodoEnv: Array<[string, string]> = [
          ["KOMODO_HOST", "${APP_PROTOCOL:-http}://${APP_DOMAIN}"],
          ["KOMODO_TITLE", "Komodo"],
          ["KOMODO_LOCAL_AUTH", "true"],
          ["KOMODO_DISABLE_USER_REGISTRATION", "false"],
          ["KOMODO_ENABLE_NEW_USERS", "false"],
          ["KOMODO_DISABLE_NON_ADMIN_CREATE", "false"],
          ["KOMODO_TRANSPARENT_MODE", "false"],
          ["KOMODO_LOGGING_PRETTY", "false"],
          ["KOMODO_PRETTY_STARTUP_CONFIG", "false"],
          ["KOMODO_OIDC_ENABLED", "false"],
          ["KOMODO_GITHUB_OAUTH_ENABLED", "false"],
          ["KOMODO_GOOGLE_OAUTH_ENABLED", "false"],
          ["KOMODO_DISABLE_CONFIRM_DIALOG", "false"],
          ["KOMODO_MONITORING_INTERVAL", "15-sec"],
          ["KOMODO_RESOURCE_POLL_INTERVAL", "1-hr"],
          ["KOMODO_WEBHOOK_SECRET", "${APP_SEED}"],
          ["KOMODO_JWT_TTL", "1-day"],
        ];
        for (const [key, value] of komodoEnv) {
          const existing = service.environment.find((e: any) => e?.key === key);
          if (!existing) {
            service.environment.push({ key, value });
          }
        }
      }
    },
  },
  endurain: {
    modifyService: (serviceName, service) => {
      if (serviceName === "endurain") {
        if (!Array.isArray(service.environment)) service.environment = [];
        const extraEnv: Array<[string, string]> = [
          ["FERNET_KEY_FILE", "/secrets/fernet_key"],
          ["ENDURAIN_HOST", "${APP_PROTOCOL:-http}://${APP_DOMAIN}"],
        ];
        for (const [key, value] of extraEnv) {
          if (!service.environment.some((e: any) => e?.key === key)) {
            service.environment.push({ key, value });
          }
        }
        if (!Array.isArray(service.volumes)) service.volumes = [];
        if (!service.volumes.some((v: any) => v?.containerPath === "/secrets")) {
          service.volumes.push({ hostPath: "${APP_DATA_DIR}/data/secrets", containerPath: "/secrets", readOnly: true });
        }
      }
    },
    modifyServicesList: (services) => {
      if (!services.some((s) => s.name === "endurain-init-key")) {
        services.push({
          name: "endurain-init-key",
          image: "busybox:1.37",
          user: "0:0",
          entrypoint: ["/bin/sh", "-c"],
          command: [
            "mkdir -p /secrets && if [ ! -s /secrets/fernet_key ]; then head -c 32 /dev/urandom | base64 | tr '+/' '-_' | tr -d '\\n' > /secrets/fernet_key; fi && chown 1000:1000 /secrets /secrets/fernet_key && chmod 600 /secrets/fernet_key",
          ],
          volumes: [{ hostPath: "${APP_DATA_DIR}/data/secrets", containerPath: "/secrets" }],
        });
      }
      const mainSvc = services.find((s) => s.name === "endurain");
      if (mainSvc) {
        const prevDeps =
          mainSvc.dependsOn && typeof mainSvc.dependsOn === "object" && !Array.isArray(mainSvc.dependsOn)
            ? mainSvc.dependsOn
            : {};
        mainSvc.dependsOn = {
          ...prevDeps,
          "endurain-init-key": { condition: "service_completed_successfully" },
        };
      }
    },
  },
  tdex: {
    modifyService: (serviceName, service) => {
      if (serviceName === "tdex-oceand") {
        service.healthCheck = {
          test: "bash -c 'echo >/dev/tcp/127.0.0.1/18000'",
          interval: "2s",
          timeout: "2s",
          retries: 15,
          startPeriod: "1s",
        };
      }
      if (serviceName === "tdex-tdexd") {
        const prevDeps =
          service.dependsOn && typeof service.dependsOn === "object" && !Array.isArray(service.dependsOn)
            ? service.dependsOn
            : {};
        service.dependsOn = {
          ...prevDeps,
          "tdex-oceand": { condition: "service_healthy" },
        };
      }
    },
  },
  librechat: {
    modifyService: (serviceName, service) => {
      if (serviceName === "librechat-vectordb") {
        service.healthCheck = {
          test: "pg_isready -U myuser -d mydatabase",
          interval: "5s",
          timeout: "5s",
          retries: 20,
          startPeriod: "10s",
        };
      }
      if (serviceName === "librechat-rag_api") {
        const prevDeps =
          service.dependsOn && typeof service.dependsOn === "object" && !Array.isArray(service.dependsOn)
            ? service.dependsOn
            : {};
        service.dependsOn = {
          ...prevDeps,
          "librechat-vectordb": { condition: "service_healthy" },
        };
      }
    },
  },
  solidtime: {
    modifyServicesList: (services) => {
      if (!services.some((s) => s.name === "solidtime-init-keys")) {
        services.push({
          name: "solidtime-init-keys",
          image: "solidtime/solidtime:0.23.0",
          user: "0:0",
          entrypoint: ["/bin/sh", "-c"],
          command: [
            "mkdir -p /var/www/html/storage/app/public /var/www/html/storage/framework/cache/data /var/www/html/storage/framework/sessions /var/www/html/storage/framework/testing /var/www/html/storage/framework/views /var/www/html/storage/logs && if [ ! -s /var/www/html/storage/.keys.env ]; then php /var/www/html/artisan self-host:generate-keys | grep -E '^(APP_KEY|PASSPORT_)' > /var/www/html/storage/.keys.env; fi && chown -R ${APP_CONTAINER_USER:-1000:1000} /var/www/html/storage && chmod 600 /var/www/html/storage/.keys.env",
          ],
          volumes: [{ hostPath: "${APP_DATA_DIR}/data/app", containerPath: "/var/www/html/storage" }],
        });
      }
      for (const svcName of ["solidtime", "solidtime-scheduler", "solidtime-queue"]) {
        const svc = services.find((s) => s.name === svcName);
        if (!svc) continue;
        svc.entrypoint = ["/bin/sh", "-c"];
        svc.command = ["set -a && . /var/www/html/storage/.keys.env && set +a && exec start-container"];
        const prevDeps =
          svc.dependsOn && typeof svc.dependsOn === "object" && !Array.isArray(svc.dependsOn) ? svc.dependsOn : {};
        svc.dependsOn = {
          ...prevDeps,
          "solidtime-init-keys": { condition: "service_completed_successfully" },
        };
      }
    },
  },
  originless: {
    modifyFormFields: (fields) =>
      fields.map((f) => {
        if (f.env_variable === "STORAGE_MAX" && typeof f.default === "string") {
          const m = f.default.trim().match(/^(\d+(?:\.\d+)?)\s*([KMGT])$/i);
          if (m) return { ...f, default: `${m[1]}${m[2].toUpperCase()}B` };
        }
        return f;
      }),
  },
  chainforensics: {
    modifyService: (serviceName, service) => {
      if (serviceName === "chainforensics") {
        service.entrypoint = ["/bin/sh", "-c"];
        service.command = [
          "sed -i 's|http://api:3000|http://chainforensics-api:3000|g' /etc/nginx/conf.d/*.conf && exec /docker-entrypoint.sh nginx -g 'daemon off;'",
        ];
      }
    },
  },
  saifa: {
    modifyService: (serviceName, service) => {
      if (serviceName === "saifa") {
        service.entrypoint = ["/bin/sh", "-c"];
        service.command = [
          "sed -i 's|http://backend:80|http://saifa-backend:80|g' /etc/nginx/conf.d/*.conf && exec /docker-entrypoint.sh nginx -g 'daemon off;'",
        ];
      }
    },
  },
  reitti: {
    modifyService: (serviceName, service) => {
      if (serviceName === "reitti") {
        const env = Array.isArray(service.environment) ? [...service.environment] : [];
        const extras: Array<[string, string]> = [
          ["REDIS_HOST", "reitti-redis"],
          ["TILES_CACHE", "http://reitti-tile-cache"],
        ];
        for (const [key, value] of extras) {
          const existing = env.find((e: any) => e?.key === key);
          if (existing) {
            existing.value = value;
          } else {
            env.push({ key, value });
          }
        }
        service.environment = env;
      }
    },
  },
  "btcpay-server": {
    modifyService: (serviceName, service) => {
      if (serviceName === "btcpay-server-postgres") {
        service.healthCheck = {
          test: "pg_isready -U postgres",
          interval: "5s",
          timeout: "5s",
          retries: 20,
          startPeriod: "10s",
        };
      }
      if (serviceName === "btcpay-server-nbxplorer" || serviceName === "btcpay-server") {
        const prevDeps =
          service.dependsOn && typeof service.dependsOn === "object" && !Array.isArray(service.dependsOn)
            ? service.dependsOn
            : {};
        service.dependsOn = {
          ...prevDeps,
          "btcpay-server-postgres": { condition: "service_healthy" },
        };
      }
    },
  },
  torq: {
    modifyService: (serviceName, service) => {
      if (serviceName === "torq-db") {
        if (Array.isArray(service.volumes)) {
          service.volumes = service.volumes.filter((v: any) => v?.containerPath !== "/etc/passwd");
        }
        service.healthCheck = {
          test: "pg_isready -U postgres",
          interval: "5s",
          timeout: "5s",
          retries: 20,
          startPeriod: "10s",
        };
      }
      if (serviceName === "torq") {
        const prevDeps =
          service.dependsOn && typeof service.dependsOn === "object" && !Array.isArray(service.dependsOn)
            ? service.dependsOn
            : {};
        service.dependsOn = {
          ...prevDeps,
          "torq-db": { condition: "service_healthy" },
        };
      }
    },
  },
  canary: {
    modifyFormFields: (fields) =>
      fields.map((f) =>
        f.env_variable === "APP_CANARY_RUNTIPI_NTFY_URL"
          ? {
              ...f,
              label: "Canary Wallet Ntfy URL",
            }
          : f,
      ),
  },
  poznote: {
    modifyService: (serviceName, service) => {
      if (serviceName === "poznote" && Array.isArray(service.volumes)) {
        for (const vol of service.volumes) {
          if (vol?.hostPath === "${APP_DATA_DIR}/data/umbrel-mcp.php") {
            vol.hostPath = "${APP_DATA_DIR}/data/runtipi-mcp.php";
          }
          if (vol?.containerPath === "/var/www/html/public/umbrel-mcp.php") {
            vol.containerPath = "/var/www/html/public/runtipi-mcp.php";
          }
        }
      }
    },
  },
  formicaio: {
    modifyFormFields: (fields) => fields.filter((f) => f.env_variable !== "GATEWAY_IP"),
    modifyService: (serviceName, service, origKey) => {
      if (serviceName === "formicaio" || origKey === "proxy") {
        if (Array.isArray(service.environment)) {
          service.environment = service.environment.map((entry: any) =>
            entry.key === "FORMICAIO_ADDR" ? { ...entry, value: "host.docker.internal:3000" } : entry,
          );
        }
        const hosts = Array.isArray(service.extraHosts) ? [...service.extraHosts] : [];
        if (!hosts.includes("host.docker.internal:host-gateway")) {
          hosts.push("host.docker.internal:host-gateway");
        }
        service.extraHosts = hosts;
      } else if (serviceName === "formicaio-app" || origKey === "app") {
        if (Array.isArray(service.environment)) {
          service.environment = service.environment.map((entry: any) =>
            entry.key === "LEPTOS_SITE_ADDR" ? { ...entry, value: "0.0.0.0:3000" } : entry,
          );
        }
      }
    },
  },
  "openthread-border-router": {
    modifyFormFields: (fields) => fields.filter((f) => f.env_variable !== "GATEWAY_IP"),
    modifyService: (serviceName, service, origKey) => {
      if (serviceName === "openthread-border-router" || origKey === "proxy") {
        const hosts = Array.isArray(service.extraHosts) ? [...service.extraHosts] : [];
        if (!hosts.includes("host.docker.internal:host-gateway")) {
          hosts.push("host.docker.internal:host-gateway");
        }
        service.extraHosts = hosts;
      } else if (serviceName === "openthread-border-router-setup" || origKey === "setup") {
        if (Array.isArray(service.environment)) {
          service.environment = service.environment.map((entry: any) =>
            entry.key === "SETUP_HOST" ? { ...entry, value: "0.0.0.0" } : entry,
          );
        }
      } else if (serviceName === "openthread-border-router-server" || origKey === "server") {
        if (Array.isArray(service.environment)) {
          service.environment = service.environment.map((entry: any) =>
            entry.key === "OTBR_WEB_INTERFACE" ? { ...entry, value: "0.0.0.0" } : entry,
          );
        }
      }
    },
  },
  docuseal: {
    modifyService: (serviceName, service, origKey) => {
      if (serviceName === "docuseal-db" || origKey === "db") {
        service.healthCheck = {
          test: "pg_isready -U docusealuser -d docuseal",
          interval: "5s",
          timeout: "5s",
          retries: 20,
          startPeriod: "10s",
        };
      }
      if (serviceName === "docuseal" || origKey === "server") {
        const prevDeps =
          service.dependsOn && typeof service.dependsOn === "object" && !Array.isArray(service.dependsOn)
            ? service.dependsOn
            : {};
        service.dependsOn = {
          ...prevDeps,
          "docuseal-db": { condition: "service_healthy" },
        };
      }
    },
  },
  ente: {
    modifyService: (serviceName, service, origKey) => {
      if (serviceName === "ente-museum" || origKey === "museum") {
        if (typeof service.command === "string" && service.command.includes("exec ./museum")) {
          if (!service.command.includes("ENTE_JWT_SECRET=")) {
            service.command = service.command.replace(
              "exec ./museum",
              () => 'ENTE_JWT_SECRET="$(printf %s "$$ENTE_JWT_SECRET" | tr +/ -_)" exec ./museum',
            );
          }
        }
        if (Array.isArray(service.environment)) {
          service.environment = service.environment.map((entry: any) =>
            entry.key === "ENTE_INTERNAL_HARDCODED_OTT_LOCAL_DOMAIN_SUFFIX" &&
            typeof entry.value === "string" &&
            entry.value.toLowerCase() === "@umbrel.local"
              ? { ...entry, value: "@tipi.local" }
              : entry,
          );
        }
      }
    },
  },
  opencloud: {
    staticEnvOverrides: {
      APP_OPENCLOUD_HOST: "localhost",
    },
    modifyService: (serviceName, service, origKey) => {
      if (serviceName === "opencloud-web" || origKey === "web") {
        if (Array.isArray(service.environment)) {
          service.environment = service.environment
            .filter((entry: any) => entry.key !== "SSL_CERT_FILE")
            .map((entry: any) => (entry.key === "OC_URL" ? { ...entry, value: "https://${APP_DOMAIN}" } : entry));
        }
        if (Array.isArray(service.volumes)) {
          service.volumes = service.volumes.filter((v: any) => v?.containerPath !== "/run/umbrel-ca.pem");
        }
      }
    },
  },
  cryptpad: {
    staticEnvOverrides: {
      APP_CRYPTPAD_HOST: "${APP_DOMAIN}",
      APP_CRYPTPAD_SANDBOX_HOST: "${LOCAL_DOMAIN}",
    },
  },
  "bch-explorer": {
    modifyService: (serviceName, service, origKey) => {
      if ((serviceName === "bch-explorer-api" || origKey === "api") && typeof service.command === "string") {
        const origCmd = service.command.trim();
        if (!origCmd.includes("Failed to retrieve pools-v2.json sha on startup")) {
          const patchScript = [
            "const fs=require('node:fs'),p='/backend/package/index.js';",
            "if(fs.existsSync(p)){",
            "const s=fs.readFileSync(p,'utf8');",
            "const re=/logger_1\\.default\\.err\\([^\\n]*Failed to retreive pools-v2\\.json sha[^;]*;[\\s\\S]*?return process\\.exit\\(1\\);/;",
            "const n=s.replace(re,'logger_1.default.warn(String.fromCharCode(70,97,105,108,101,100,32,116,111,32,114,101,116,114,105,101,118,101,32,112,111,111,108,115,45,118,50,46,106,115,111,110,32,115,104,97,32,111,110,32,115,116,97,114,116,117,112));');",
            "if(n!==s)fs.writeFileSync(p,n);}",
          ].join("");
          service.entrypoint = ["sh", "-c"];
          service.command = [`node -e "${patchScript}" && exec ${origCmd}`];
        }
      }
    },
  },
  dockhand: {
    modifyFormFields: (fields) => {
      if (fields.some((f) => f.env_variable === "APP_ADMIN_USERNAME")) return fields;
      return [
        {
          type: "text",
          label: "Dockhand Admin Username",
          hint: 'Optional. Leave blank to use default username "tipi".',
          required: false,
          default: "tipi",
          env_variable: "APP_ADMIN_USERNAME",
        },
        ...fields,
      ];
    },
    modifyService: (serviceName, service, origKey) => {
      if ((serviceName === "dockhand-login-setup" || origKey === "login-setup") && Array.isArray(service.entrypoint)) {
        service.entrypoint = service.entrypoint.map((part: any) =>
          typeof part === "string"
            ? part
                .replaceAll('"username":"umbrel"', '"username":"${APP_ADMIN_USERNAME:-tipi}"')
                .replaceAll('"username":"runtipi"', '"username":"${APP_ADMIN_USERNAME:-tipi}"')
            : part,
        );
      }
    },
  },
  pigallery2: {
    modifyFormFields: (fields) => {
      if (fields.some((f) => f.env_variable === "APP_ADMIN_USERNAME")) return fields;
      return [
        {
          type: "text",
          label: "PiGallery2 Admin Username",
          hint: 'Optional. Leave blank to use default username "tipi".',
          required: false,
          default: "tipi",
          env_variable: "APP_ADMIN_USERNAME",
        },
        ...fields,
      ];
    },
    modifyService: (serviceName, service) => {
      if (serviceName === "pigallery2" && Array.isArray(service.environment)) {
        service.environment = service.environment.map((entry: any) =>
          entry?.key === "Users-enforcedUsers" && typeof entry.value === "string"
            ? { ...entry, value: entry.value.replace('"name":"admin"', '"name":"${APP_ADMIN_USERNAME:-tipi}"') }
            : entry,
        );
      }
    },
  },
  readur: {
    modifyFormFields: (fields) => {
      if (fields.some((f) => f.env_variable === "APP_PASSWORD")) return fields;
      return [
        ...fields,
        {
          type: "password",
          label: "Readur Admin Password",
          required: false,
          env_variable: "APP_PASSWORD",
        },
      ];
    },
    modifyService: (serviceName, service) => {
      if (serviceName === "readur" && Array.isArray(service.environment)) {
        service.environment = service.environment.map((entry: any) =>
          entry?.key === "ADMIN_PASSWORD" ? { ...entry, value: "${APP_PASSWORD:-${APP_PASSWORD_AUTO}}" } : entry,
        );
      }
    },
  },
  "hermes-agent": {
    modifyFormFields: (fields) =>
      fields.map((f) =>
        f.env_variable === "GATEWAY_IP"
          ? {
              ...f,
              default: "172.17.0.1",
              hint: "Docker bridge gateway IP used for internal login checks (typically 172.17.0.1 on Linux/Runtipi).",
            }
          : f,
      ),
  },
  neko: {
    modifyService: (serviceName, service) => {
      if (serviceName !== "neko") return;
      const env = Array.isArray(service.environment) ? [...service.environment] : [];
      const filtered = env.filter((entry: any) => entry?.key !== "NEKO_WEBRTC_EPR");
      const setEnv = (key: string, value: string, beforeKey?: string) => {
        const existing = filtered.find((entry: any) => entry?.key === key);
        if (existing) {
          existing.value = value;
          return;
        }
        const beforeIdx = beforeKey ? filtered.findIndex((entry: any) => entry?.key === beforeKey) : -1;
        if (beforeIdx >= 0) {
          filtered.splice(beforeIdx, 0, { key, value });
        } else {
          filtered.push({ key, value });
        }
      };
      setEnv("NEKO_WEBRTC_UDPMUX", "52000", "NEKO_WEBRTC_ICELITE");
      setEnv("NEKO_WEBRTC_NAT1TO1", "${INTERNAL_IP}", "NEKO_WEBRTC_ICELITE");
      service.environment = filtered;
    },
  },
};
