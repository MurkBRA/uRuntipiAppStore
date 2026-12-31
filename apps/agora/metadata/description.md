# Agora

> Sell your files for Bitcoin

Agora is a project that allows anyone to sell files on the web for bitcoin using the Lightning Network.

Agora serves the contents of a local directory, providing file listings and downloads over HTTP. For example, you can point it at a directory full of PDFs, allowing users to browse and view the PDFs in their web browser. If agora is connected to an LND node, it can be configured to require Lightning Network payments for downloads.

## Default Credentials
- **Username**: Optional during installation via `APP_ADMIN_USERNAME`. If left blank, defaults to `tipi`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Inter-App Connections

This package integrates with **lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.1.2-patch.1`
- **Website**: https://agora-org.github.io/agora/
- **Source Repository**: https://github.com/agora-org/agora
- **Support**: https://t.me/agoradiscussion
