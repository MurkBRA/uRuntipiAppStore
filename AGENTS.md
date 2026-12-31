# Project Rules — uRuntipiAppStore

## Configurable Install Credentials Rule

All user-facing login credentials (usernames/emails and passwords) that would otherwise be auto-generated silently or hardcoded via environment variables/compose scripts MUST be configurable at app installation time in Runtipi:

1. **Passwords (`APP_PASSWORD` + `APP_PASSWORD_AUTO`)**:
   - Every user-facing login app using `APP_PASSWORD` (excluding purely internal DB, encryption, S3, or inter-service RPC secrets listed in `NON_LOGIN_APP_PASSWORD_APPS` in `scripts/transpiler/compose.ts`) MUST declare:
     - `APP_PASSWORD`: `{ type: "password", required: false, env_variable: "APP_PASSWORD" }` (no `default`, no `min`) so users can enter their own password during installation or leave it blank.
     - `APP_PASSWORD_AUTO`: `{ type: "random", min: 32, env_variable: "APP_PASSWORD_AUTO" }` so Runtipi always generates a random fallback secret (never `required: true`).
   - All compose references MUST interpolate `${APP_PASSWORD:-${APP_PASSWORD_AUTO}}` (leaving container-side escaped `$$APP_PASSWORD` references intact).

2. **Usernames and emails**:
   - Configurable admin username fields (`ADMIN_USERNAME_ENV_VARS`, `APP_ADMIN_USERNAME`, `UPLOAD_USER`, etc.) MUST use `required: false`, `default: "tipi"`, and compose fallback `${VAR:-tipi}`.
   - Configurable admin email fields (`ADMIN_EMAIL_ENV_VARS`, where the app validates email format) MUST use `required: false`, `default: "tipi@tipi.local"`, and compose fallback `${VAR:-tipi@tipi.local}`.
   - Apps whose upstream image hardcodes a non-configurable username (e.g., `root` in GitLab, `elastic` in Elastic, `admin` without a username env var) MUST keep their real upstream username accurately documented.

3. **Documentation (`metadata/description.md`)**:
   - Every app covered by this rule MUST have a clear `## Default Credentials` section stating:
     - That the password can be set during installation via `APP_PASSWORD`, and if left blank a random password is generated in `APP_PASSWORD_AUTO` (stored in `app.env` / container environment).
     - That configurable username/email fields default to `tipi` (or `tipi@tipi.local` for email fields) when left blank — or clearly stating the fixed upstream username when non-configurable.

4. **Enforcement**:
   - Always implement per-app and systemic changes in `scripts/transpiler/` (`compose.ts`, `manifest.ts`, `exports-hooks.ts`, `overrides.ts`) in addition to `apps/`, so automated UmbrelOS App Store syncs never revert them.
   - Whenever modifying an app package manually, increment `tipi_version`, update `updated_at`, and keep `state/sync-state.json` synchronized.
   - Keep `apps/__tests__/umbrel-port.test.ts` and `scripts/__tests__/transpiler.test.ts` green.
