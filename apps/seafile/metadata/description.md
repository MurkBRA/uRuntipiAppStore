# Seafile

> Reliable and Performant File Sync and Share Solution

Seafile is an open source file sync&share solution designed for high reliability, performance and productivity. Sync, share and collaborate across devices and teams. Build your team's knowledge base with Seafile's built-in Wiki feature.

🔄 Reliable File Syncing
Organize files into libraries. A library can be selectively synced into any device. Reliable and efficient file syncing improves your productivity.

🛡️ Built-in File Encryption
A library can be encrypted by a password choosen by you. Files are encrypted before syncing to the server. Even the system admin can't view the files.

🛠️ SET-UP:
Seafile is configured to work out-of-the-box when installed on Runtipi. However, if you want to be able to upload files from a domain name that is not <IP-DO-SERVIDOR>, open the Seafile app, go to System Admin > Settings and change "FILE_SERVER_ROOT" to /seafhttp.

## Default Credentials
- **Username (Email)**: Configured via `INIT_SEAFILE_ADMIN_EMAIL` in your Runtipi app settings (default: `admin@tipi.local`).
- **Password**: Defined during installation via the `APP_PASSWORD` field in your Runtipi app settings.
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `14.0.9`
- **Website**: https://www.seafile.com/
- **Source Repository**: https://github.com/haiwen/seafile
- **Support**: https://www.seafile.com/en/support/
