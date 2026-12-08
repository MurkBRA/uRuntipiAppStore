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
    modifyService: (serviceName, service) => {
      // wanderer-db uses flomp/wanderer-db which lacks curl (/curl: not found)
      if (serviceName === "wanderer-db") {
        Reflect.deleteProperty(service, "healthCheck");
      }
      // wanderer web depends on wanderer-db
      if (serviceName === "wanderer" && service.dependsOn?.["wanderer-db"]) {
        service.dependsOn["wanderer-db"] = { condition: "service_started" };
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
            label: f.label || "Bitcoin Knots RPC user",
            required: false,
            default: "umbrel",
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
    modifyService: (serviceName, service) => {
      if (Array.isArray(service.environment)) {
        for (const entry of service.environment) {
          if (entry.key === "API_PASSWORD" && entry.value === "${APP_WAZUH_API_PASSWORD}") {
            entry.value = "Tipi.${APP_WAZUH_API_PASSWORD}";
          } else if (entry.key === "DASHBOARD_PASSWORD" && entry.value === "${APP_WAZUH_DASHBOARD_PASSWORD}") {
            entry.value = "Tipi.${APP_WAZUH_DASHBOARD_PASSWORD}";
          } else if (
            (entry.key === "ADMIN_PASSWORD" || entry.key === "INDEXER_PASSWORD") &&
            entry.value === "${APP_PASSWORD}"
          ) {
            entry.value = "Tipi.${APP_PASSWORD}";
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
      } else if (serviceName === "wazuh-wazuh.indexer-users") {
        service.entrypoint = [
          "/bin/bash",
          "-c",
          [
            "set -e",
            "put_user() {",
            "  local i",
            "  for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do",
            '    if curl -fsS --cacert /certs/root-ca.pem --cert /certs/admin.pem --key /certs/admin-key.pem -X PUT -H "Content-Type: application/json" -d "$$2" "https://wazuh-wazuh.indexer:9200/_plugins/_security/api/internalusers/$$1"; then',
            "      echo",
            "      return 0",
            "    fi",
            "    sleep 3",
            "  done",
            "  return 1",
            "}",
            'put_user admin "{\\"password\\": \\"$$ADMIN_PASSWORD\\", \\"backend_roles\\": [\\"admin\\"]}"',
            'put_user kibanaserver "{\\"password\\": \\"$$DASHBOARD_PASSWORD\\"}"',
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
            hint: "Internal HTTP port of your Mempool container on tipi_main_network (8080 for official Runtipi Mempool, 3006 for Umbrel).",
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
};
