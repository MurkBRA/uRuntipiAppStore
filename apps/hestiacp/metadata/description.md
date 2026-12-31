# Hestia Control Panel

> Host your own websites and databases from one panel

Hestia Control Panel turns your Runtipi into a small web host. Add websites, then manage their databases, files, scheduled jobs and backups from one clean web panel, the kind of control panel that usually comes with a rented server.

Install WordPress, Nextcloud, Joomla, Drupal and other web apps in a few clicks. Give friends, family or clients their own logins, each with their own sites, databases and limits. Sites are served by Nginx and Apache with PHP, and MariaDB and PostgreSQL databases open in phpMyAdmin or phpPgAdmin straight from the panel. Every night, each user's sites and databases are backed up to your Runtipi.

Good to know:

- Hosted websites are served on your Runtipi's ports 9088 (HTTP) and 9448 (HTTPS), not on the usual 80 and 443, which Runtipi keeps for itself.
- This version runs without extra system privileges, so it leaves out mail, DNS and FTP, as well as the firewall, fail2ban and disk quotas.
- When you give a user SSH access, choose the bash shell. The jailbash shell does not work in this version and would lock that user out.

## Default Credentials
- **Username**: `admin`
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `1.10.11`
- **Website**: https://hestiacp.com
- **Source Repository**: https://github.com/ptrinh/hestiacp-docker
- **Support**: https://forum.hestiacp.com
