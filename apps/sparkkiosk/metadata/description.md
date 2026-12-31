# Sparkkiosk

> Minimal LNURL kiosk

Use sparkkiosk to enable lightning payments from printed QR codes in selfservice kiosks / cafés or other places where POS interaction is not needed or an option.

Log into the dashboard, create a new LNURL, set currency and amount and download QR to print. Monitor latest invoices.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.0.0-build-2-patch.1`
- **Website**: https://github.com/jensgertsen/sparkkiosk
- **Source Repository**: https://github.com/jensgertsen/sparkkiosk
- **Support**: https://github.com/jensgertsen/sparkkiosk/discussions
