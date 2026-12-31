import type { AppCategory } from "@runtipi/common/schemas";
import {
  ADMIN_EMAIL_ENV_VARS,
  APP_PASSWORD_AUTO_VAR,
  CONFIGURABLE_USERNAME_ENV_VARS,
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_USERNAME,
} from "./compose.ts";
import type { FormFieldInput } from "./contracts.ts";

const CATEGORY_MAP: Record<string, AppCategory[]> = {
  ai: ["ai"],
  automation: ["automation"],
  bitcoin: ["finance"],
  crypto: ["finance"],
  developer: ["development"],
  files: ["utilities", "data"],
  finance: ["finance"],
  media: ["media"],
  networking: ["network"],
  social: ["social"],
};

export function mapUmbrelCategory(category: string, tagline = "", description = ""): AppCategory[] {
  const base: AppCategory[] = CATEGORY_MAP[category?.toLowerCase()]
    ? [...CATEGORY_MAP[category.toLowerCase()]]
    : ["utilities"];
  const text = `${tagline} ${description}`.toLowerCase();

  if (category === "files") {
    if (/\b(book|ebook|epub|manga|comic|library)\b/.test(text) && !base.includes("books")) {
      base.unshift("books");
    } else if (/\b(photo|image|gallery|picture)\b/.test(text) && !base.includes("photography")) {
      base.unshift("photography");
    }
  } else if (category === "media") {
    if (/\b(music|audio|podcast|spotify|subsonic)\b/.test(text) && !base.includes("music")) {
      base.push("music");
    }
  } else if (category === "networking") {
    if (
      /\b(vpn|wireguard|tailscale|firewall|auth|password|security|dns|proxy)\b/.test(text) &&
      !base.includes("security")
    ) {
      base.push("security");
    }
  }

  return base;
}

export function formatUrlSuffix(path: unknown): string | undefined {
  if (!path) return undefined;
  const str = String(path).trim();
  if (!str || str === "/") return undefined;
  if (str.startsWith("?") || str.startsWith("/")) {
    return str;
  }
  return `/${str}`;
}

export function replaceUmbrelProse(text: string): string {
  if (!text) return text;
  const protectedPattern = /(https?:\/\/[^\s)\]]+|```[\s\S]*?```|`[^`]+`)/g;
  return text
    .split(protectedPattern)
    .map((part, index) => {
      if (index % 2 === 1) return part;
      return part
        .replace(/\b(?:umbrelOS|umbrel\s*os)\b/gi, "Runtipi")
        .replace(/\bumbrel('s)?\b/gi, (_match, suffix) => (suffix ? "Runtipi's" : "Runtipi"));
    })
    .join("");
}

export interface DescriptionDnsRewriteOptions {
  appId?: string;
  serviceRenameMap?: Record<string, string>;
  knownExternalAppIds?: Set<string>;
  externalServiceDnsMap?: Record<string, string>;
}

export function sanitizeUmbrelDescriptionText(
  text: string,
  manifestPort: number,
  allocatedPort: number,
  dnsRewriteOptions?: DescriptionDnsRewriteOptions,
): string {
  if (!text) return text;
  let out = text;

  // Replace placeholder <your-umbrel-host> tokens (even inside ws:// or http:// URLs)
  out = out.replace(/<your-umbrel-host>/gi, "<your-runtipi-host>");

  // Replace http(s)://umbrel(:port)? local/Tailscale placeholder URLs (never touching umbrel.com or other domains)
  out = out.replace(/(https?:\/\/)umbrel(?::(\d+))?(?=[/\s,;)\]]|\.(?!\w)|$)/gi, (_match, proto, portStr) => {
    if (portStr) {
      const portNum = Number.parseInt(portStr, 10);
      const finalPort = portNum === manifestPort ? allocatedPort : portNum;
      return `${proto}runtipi:${finalPort}`;
    }
    return `${proto}runtipi`;
  });

  // Rewrite Poznote's local MCP setup page path from /umbrel-mcp.php -> /runtipi-mcp.php
  out = out.replace(/\/umbrel-mcp\.php\b/gi, "/runtipi-mcp.php");

  // Rewrite default Umbrel admin emails in descriptions (e.g. solidtime)
  out = out.replace(/\b(?:umbrel|admin)@umbrel\.local\b/gi, "admin@tipi.local");

  // Replace umbrel.local:<port> (when not part of an email address like umbrel@umbrel.local)
  // Also translates manifestPort -> allocatedPort if the port was reallocated for Runtipi
  out = out.replace(/(?<!@)\bumbrel\.local:(\d+)/gi, (_match, portStr) => {
    const portNum = Number.parseInt(portStr, 10);
    const finalPort = portNum === manifestPort ? allocatedPort : portNum;
    return `<IP-DO-SERVIDOR>:${finalPort}`;
  });

  // Replace remaining standalone umbrel.local hostnames (not preceded by @)
  out = out.replace(/(?<!@)\bumbrel\.local\b/gi, "<IP-DO-SERVIDOR>");

  // Rewrite Umbrel container DNS names (<appId>_<service>_1 -> Runtipi service name) in setup instructions
  if (dnsRewriteOptions) {
    const { appId, serviceRenameMap, knownExternalAppIds, externalServiceDnsMap } = dnsRewriteOptions;
    if (appId && serviceRenameMap) {
      for (const [origKey, finalKey] of Object.entries(serviceRenameMap)) {
        out = out.replaceAll(`${appId}_${origKey}_1`, finalKey);
      }
    }
    if (externalServiceDnsMap || knownExternalAppIds) {
      out = out.replace(/\b([a-z0-9][a-z0-9-]*)_([a-z0-9][a-z0-9_-]*)_1\b/g, (full, targetAppId, targetSvc) => {
        if (externalServiceDnsMap && Object.prototype.hasOwnProperty.call(externalServiceDnsMap, full)) {
          return externalServiceDnsMap[full];
        }
        if (
          knownExternalAppIds?.has(targetAppId) &&
          (targetSvc === "server" || targetSvc === "web" || targetSvc === "app" || targetSvc === "main")
        ) {
          return targetAppId;
        }
        return full;
      });
    }
  }

  // Replace umbrelOS and Umbrel in prose text with Runtipi and fix indefinite article ("an Runtipi" -> "a Runtipi")
  out = replaceUmbrelProse(out).replace(/\b(a)n\s+(Runtipi\b)/gi, "$1 $2");

  return out;
}

export function buildRuntipiConfigAndDescription(params: {
  appId?: string;
  umbrelManifest: Record<string, any>;
  allocatedPort: number;
  mainImageTag?: string;
  formFields: FormFieldInput[];
  tipiVersion?: number;
  createdAt?: number;
  updatedAt?: number;
  uid?: number;
  gid?: number;
  serviceRenameMap?: Record<string, string>;
  knownExternalAppIds?: Set<string>;
  externalServiceDnsMap?: Record<string, string>;
}): { config: Record<string, any>; descriptionMd: string } {
  const {
    appId,
    umbrelManifest,
    allocatedPort,
    mainImageTag,
    formFields = [],
    tipiVersion = 1,
    createdAt,
    updatedAt,
    uid,
    gid,
    serviceRenameMap,
    knownExternalAppIds,
    externalServiceDnsMap,
  } = params;

  const resolvedId = (appId || String(umbrelManifest.id || "app")).trim();
  const safeNow = Date.now() - 10000;
  const resolvedCreatedAt = createdAt ?? safeNow - 50000;
  const resolvedUpdatedAt = updatedAt ?? safeNow;

  const name = String(umbrelManifest.name ?? resolvedId).trim();
  const manifestPort = Number(umbrelManifest.port) || allocatedPort;
  const dnsRewriteOptions: DescriptionDnsRewriteOptions = {
    appId: resolvedId,
    serviceRenameMap,
    knownExternalAppIds,
    externalServiceDnsMap,
  };
  const tagline = sanitizeUmbrelDescriptionText(
    String(umbrelManifest.tagline ?? name).trim(),
    manifestPort,
    allocatedPort,
    dnsRewriteOptions,
  );
  const fullDescription = sanitizeUmbrelDescriptionText(
    String(umbrelManifest.description ?? tagline).trim(),
    manifestPort,
    allocatedPort,
    dnsRewriteOptions,
  );
  const firstParagraph =
    fullDescription
      .split(/\r?\n\r?\n/)[0]
      ?.replace(/\r?\n/g, " ")
      .trim() || tagline;

  const rawManifestVersion = String(umbrelManifest.version ?? "1.0.0").trim();
  // Ensure version matches dockerCompose.services[app.id].image tag rule in apps.test.ts
  const resolvedVersion =
    rawManifestVersion && mainImageTag && mainImageTag.includes(rawManifestVersion)
      ? rawManifestVersion
      : mainImageTag || rawManifestVersion;

  const author = String(umbrelManifest.developer || umbrelManifest.submitter || "Community").trim();
  const website = String(umbrelManifest.website || umbrelManifest.repo || "https://umbrel.com").trim();
  const source = String(
    umbrelManifest.repo || umbrelManifest.website || "https://github.com/getumbrel/umbrel-apps",
  ).trim();
  const categories = mapUmbrelCategory(String(umbrelManifest.category || "files"), tagline, fullDescription);

  const config: Record<string, any> = {
    name,
    available: true,
    port: allocatedPort,
    exposable: true,
    dynamic_config: true,
    id: resolvedId,
    description: firstParagraph,
    tipi_version: tipiVersion,
    version: resolvedVersion,
    categories,
    short_desc: tagline,
    author,
    source,
    website,
    ...(umbrelManifest.path && formatUrlSuffix(umbrelManifest.path)
      ? { url_suffix: formatUrlSuffix(umbrelManifest.path) }
      : {}),
    ...(umbrelManifest.requiresHttps === true ? { https: true } : {}),
    ...(uid !== undefined ? { uid } : {}),
    ...(gid !== undefined ? { gid } : {}),
    ...(formFields.length > 0 ? { form_fields: formFields } : {}),
    supported_architectures: ["arm64", "amd64"],
    created_at: resolvedCreatedAt,
    updated_at: resolvedUpdatedAt,
    $schema: "../app-info-schema.json",
    min_tipi_version: "4.7.0",
  };

  // Build rich Markdown description
  const mdSections: string[] = [];
  mdSections.push(`# ${name}`);
  if (tagline) {
    mdSections.push(`> ${tagline}`);
  }
  mdSections.push(fullDescription);

  // Credentials note if present
  const defaultUser = String(umbrelManifest.defaultUsername ?? "").trim();
  const defaultPass = String(umbrelManifest.defaultPassword ?? "").trim();
  const detPass = Boolean(umbrelManifest.deterministicPassword);
  const adminUsernameField = formFields.find((f) => CONFIGURABLE_USERNAME_ENV_VARS.has(f.env_variable));
  const adminEmailField = formFields.find((f) => ADMIN_EMAIL_ENV_VARS.has(f.env_variable) || f.type === "email");
  const appPasswordField = formFields.find((f) => f.env_variable === "APP_PASSWORD");
  const appPasswordAutoField = formFields.find((f) => f.env_variable === APP_PASSWORD_AUTO_VAR);
  const hasAutoFallbackAppPassword = appPasswordField?.type === "password" && appPasswordAutoField?.type === "random";
  const hasUserDefinedAppPassword = appPasswordField?.type === "password" && !hasAutoFallbackAppPassword;
  const hasGeneratedAppPassword = appPasswordField?.type === "random";
  const configurablePasswordLine =
    "- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).";

  if (umbrelManifest.id === "librechat") {
    mdSections.push(
      [
        "## Default Credentials",
        "- **No default credentials**: LibreChat does not create a pre-configured admin account. Click **Sign up** on first launch to create your account (the first registered user becomes administrator).",
      ].join("\n"),
    );
  } else if (umbrelManifest.id === "solidtime") {
    const superAdminsField = formFields.find((f) => f.env_variable === "SUPER_ADMINS");
    const defaultSuperAdmin = superAdminsField?.default || "admin@tipi.local";
    mdSections.push(
      [
        "## Default Credentials",
        "- **Admin Account**: No default account is created automatically. Create a user via the terminal command above using an email listed in `SUPER_ADMINS`.",
        `- **Super Admin Emails**: Configured via \`SUPER_ADMINS\` in your Runtipi app settings (comma-separated list; default: \`${defaultSuperAdmin}\`).`,
      ].join("\n"),
    );
  } else if (umbrelManifest.id === "frigate") {
    const credLines: string[] = [
      "## Default Credentials",
      "- **Username**: `admin`",
      "- **Password**: Generated automatically in the container console/logs on first launch. View your container logs (`docker logs frigate` or check the Runtipi logs viewer) to retrieve your initial password.",
      "- **Password Reset**: If you need to reset the admin password later, set `auth.reset_admin_password: true` in your Frigate configuration and restart the container.",
      "- **RTSP Stream Password**: Configured via the `APP_RTSP_PASSWORD` field in your Runtipi app configuration.",
    ];
    mdSections.push(credLines.join("\n"));
  } else if (umbrelManifest.id === "endurain" && !defaultPass) {
    const credLines: string[] = [
      "## Default Credentials",
      "- **Initial Setup**: On fresh installs (v0.21+), Endurain prints a one-time `setup_token` in the container console/logs on first launch (`docker logs endurain` or check the Runtipi logs viewer) to complete onboarding and create your administrator account (recommended username: `admin`).",
      "- **Existing Installations**: Accounts and passwords from earlier versions remain unchanged.",
      "- **Session Secret Key**: Configured automatically via the `APP_SECRET_KEY` field in your Runtipi app configuration.",
    ];
    mdSections.push(credLines.join("\n"));
  } else if (umbrelManifest.id === "urbit") {
    mdSections.push(
      [
        "## Default Credentials",
        hasAutoFallbackAppPassword
          ? "- **Password**: Optional during installation via `APP_PASSWORD` (password-only login). If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment)."
          : "- **Password**: Generated automatically via the `APP_PASSWORD` field in your Runtipi app configuration (password-only login).",
      ].join("\n"),
    );
  } else if (umbrelManifest.id === "datum") {
    mdSections.push(["## Default Credentials", "- **Username**: `admin`", "- **Password**: `runtipi`"].join("\n"));
  } else if (
    defaultUser ||
    defaultPass ||
    (detPass && (hasGeneratedAppPassword || hasAutoFallbackAppPassword)) ||
    hasAutoFallbackAppPassword ||
    adminUsernameField ||
    adminEmailField
  ) {
    const credLines: string[] = ["## Default Credentials"];
    if (adminUsernameField || adminEmailField) {
      if (adminUsernameField) {
        credLines.push(
          `- **Username**: Optional during installation via \`${adminUsernameField.env_variable}\`. If left blank, defaults to \`${adminUsernameField.default || DEFAULT_ADMIN_USERNAME}\`.`,
        );
      }
      if (adminEmailField) {
        const emailLabel = adminUsernameField ? "Email" : "Username (Email)";
        credLines.push(
          `- **${emailLabel}**: Optional during installation via \`${adminEmailField.env_variable}\`. If left blank, defaults to \`${adminEmailField.default || DEFAULT_ADMIN_EMAIL}\`.`,
        );
      }
      if (hasAutoFallbackAppPassword) {
        credLines.push(configurablePasswordLine);
      } else if (hasUserDefinedAppPassword) {
        credLines.push(
          "- **Password**: Defined during installation via the `APP_PASSWORD` field in your Runtipi app settings.",
        );
      } else if (hasGeneratedAppPassword) {
        credLines.push(
          "- **Password**: Generated automatically via the `APP_PASSWORD` field in your Runtipi app configuration.",
        );
      } else if (defaultPass) {
        const normalizedPass = defaultPass.toLowerCase() === "umbrel" ? "runtipi" : defaultPass;
        credLines.push(`- **Password**: \`${normalizedPass}\``);
      }
      credLines.push(
        "- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*",
      );
    } else {
      if (defaultUser) {
        const normalizedUser = /^(?:umbrel|admin)@umbrel\.local$/i.test(defaultUser)
          ? "admin@tipi.local"
          : defaultUser.toLowerCase() === "umbrel"
            ? "runtipi"
            : defaultUser;
        if (umbrelManifest.id === "btc-rpc-explorer") {
          credLines.push(`- **Username**: \`${normalizedUser}\` (any username is accepted)`);
        } else {
          credLines.push(`- **Username**: \`${normalizedUser}\``);
        }
      }
      if (hasAutoFallbackAppPassword) {
        credLines.push(configurablePasswordLine);
      } else if (defaultPass) {
        const normalizedPass = defaultPass.toLowerCase() === "umbrel" ? "runtipi" : defaultPass;
        credLines.push(`- **Password**: \`${normalizedPass}\``);
      } else if (hasUserDefinedAppPassword) {
        credLines.push(
          "- **Password**: Defined during installation via the `APP_PASSWORD` field in your Runtipi app settings.",
        );
      } else if (hasGeneratedAppPassword) {
        credLines.push(
          "- **Password**: Generated automatically via the `APP_PASSWORD` field in your Runtipi app configuration.",
        );
      }
      if (umbrelManifest.id === "gitlab") {
        credLines.push("- **SSH Port**: `2424` (mapped to container port `22`)");
      }
    }
    mdSections.push(credLines.join("\n"));
  }

  // Dependencies note if present
  const deps = Array.isArray(umbrelManifest.dependencies) ? umbrelManifest.dependencies : [];
  if (deps.length > 0) {
    mdSections.push(
      [
        "## Inter-App Connections",
        `This package integrates with **${deps.join(", ")}** on the Runtipi shared network (\`tipi_main_network\`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.`,
      ].join("\n\n"),
    );
  }

  if (resolvedId === "neko") {
    mdSections.push(
      [
        "## WebRTC Networking",
        "- **LAN access**: Out of the box, Neko configures `NEKO_WEBRTC_UDPMUX=52000` (matching the single exposed `52000/udp` port) and `NEKO_WEBRTC_NAT1TO1=${INTERNAL_IP}` so WebRTC works directly on your local network.",
        "- **Multiple clients**: No extra host ports are needed when multiple people connect simultaneously — `NEKO_WEBRTC_UDPMUX=52000` multiplexes all WebRTC clients over the same UDP port.",
        "- **External access (WAN / domain)**: When exposing Neko over the internet, override `NEKO_WEBRTC_NAT1TO1` with your public IP address (for example, via Runtipi's user compose override) and forward UDP port `52000` to your server.",
      ].join("\n"),
    );
  }

  mdSections.push(
    [
      "## Links",
      `- **Upstream Version**: \`${rawManifestVersion}\``,
      `- **Website**: ${website}`,
      `- **Source Repository**: ${source}`,
      ...(umbrelManifest.support ? [`- **Support**: ${String(umbrelManifest.support).trim()}`] : []),
    ].join("\n"),
  );

  return {
    config,
    descriptionMd: `${mdSections.join("\n\n")}\n`,
  };
}
