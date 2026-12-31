# Passky Server

> Host a password manager for your whole family

Passky Server stores your family's password vaults on your Runtipi, so everyone can reach their own passwords from their own devices.

Vaults are encrypted on each person's device before they reach the server. It stores the passwords, but it can't read them.

The admin console shows every account and how many passwords it holds. You can change how many passwords each person can save, reset their two factor sign-in, and check on the health of the server. It has room for 100 accounts, with 1,000 passwords each unless you change the limit.

Passky Server has no vault of its own to open. To save and use passwords, install Passky Client on your Runtipi, or use the Passky apps for Windows, macOS, Linux and Android or the extensions for Chrome and Firefox. Connect them with the address shown in Passky Server.

## Default Credentials
- **Username**: Optional during installation via `ADMIN_USERNAME`. If left blank, defaults to `tipi`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `10.3.0`
- **Website**: https://passky.org
- **Source Repository**: https://github.com/Rabbit-Company/Passky-Server
- **Support**: https://passky.org/contact
