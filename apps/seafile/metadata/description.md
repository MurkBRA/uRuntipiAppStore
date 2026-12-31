# Seafile

> File sync, sharing and editing across every device

Seafile is your own cloud storage. Keep documents, photos and work on your Runtipi, in sync on your computers and within reach on your phone.

Files live in libraries, and you choose which ones sync to each computer. When a file changes, only the part you changed is uploaded, so even very large files update quickly.

Share a file, folder or library with other people on your Seafile, or send a link with a password and an expiry date. Upload links let anyone add files to a folder without an account.

Earlier versions of your files are kept, so you can see what changed, restore an older version or bring back something you deleted.

Write documents together in the browser, with tables, images and checklists, or build a wiki for your family or team.

A library can be encrypted with its own password, which Seafile doesn't store. If you forget that password, the files in that library can't be recovered.

Use Seafile in the browser, or with its apps for Windows, macOS, Linux, iPhone and Android.

Open Seafile at your Runtipi's .local address, for example http://<IP-DO-SERVIDOR>:8920. Uploads, downloads and live documents always use that address, so they won't work on a device that can't reach it, even if Seafile opens through Tailscale or Tor.

## Default Credentials
- **Username (Email)**: Optional during installation via `INIT_SEAFILE_ADMIN_EMAIL`. If left blank, defaults to `tipi@tipi.local`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `14.0.12`
- **Website**: https://www.seafile.com/
- **Source Repository**: https://github.com/haiwen/seafile
- **Support**: https://www.seafile.com/en/support/
