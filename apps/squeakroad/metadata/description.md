# Squeak Road

> Run your own anonymous market

Squeak Road lets you run an anonymous market where anyone can buy or sell anything.
As the admin of your market, you can curate which listings are allowed, and you can configure the fee rate that will be collected from sales.
Buyers can leave ratings for each completed sale, and the ratings are used to calculate a score for each seller account.
Warning: This app exposes your Lightning node pubkey. Be careful not to use any other app or invoice that links your Lightning node to your identity or your location.

## Default Credentials
- **Username**: Optional during installation via `SQUEAKROAD_ADMIN_USERNAME`. If left blank, defaults to `tipi`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Inter-App Connections

This package integrates with **lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.1.14-build-2-patch.1`
- **Website**: https://github.com/yzernik/squeakroad
- **Source Repository**: https://github.com/yzernik/squeakroad
- **Support**: https://t.me/squeakroad
