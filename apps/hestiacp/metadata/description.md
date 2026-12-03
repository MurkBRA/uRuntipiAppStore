# Hestia Control Panel

> Open-source web hosting control panel

Hestia Control Panel (HestiaCP) is a free, open-source web hosting control panel: host websites and manage their databases and files from a clean web UI, the kind of panel you'd normally run on a dedicated server, now on your Runtipi.

This package runs a purpose-built, non-privileged, multi-architecture image (ghcr.io/ptrinh/hestiacp): systemd is replaced with a systemctl shim, and the privilege-requiring features (firewall, fail2ban, disk quota) are disabled, so it runs with no privileged mode and no extra Linux capabilities. It includes web hosting (Nginx + Apache with PHP-FPM), databases (MariaDB + PostgreSQL, with phpMyAdmin and phpPgAdmin built into the panel), the File Manager, cron jobs and backups. Mail, DNS and FTP are not included.

Notes:
- Log in with username "admin" and the password shown on this page (set on
  first start).

- HestiaCP does not claim Runtipi's ports 80/443. Hosted websites are published
  on alternate host ports: HTTP on 9088 and HTTPS on 9448.

- For a user's SSH Access shell use "bash" (or sh/dash/rbash); "jailbash" is
  not supported on this unprivileged build (its bubblewrap sandbox needs
  privileges the container does not have) and would lock that user out.

## Default Credentials
- **Username**: `admin`
- **Password**: `${APP_PASSWORD}`

## Links
- **Upstream Version**: `1.10.10`
- **Website**: https://hestiacp.com
- **Source Repository**: https://github.com/ptrinh/hestiacp-docker
- **Support**: https://forum.hestiacp.com
