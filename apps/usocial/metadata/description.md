# usocial

> Read. Listen. Pay back.

The podcast client and feed reader for your personal server. With Lightning Network support.

- Simple interface (minimalist HN-like design)
- Optionally multi-user
- Decentralized karma
- Clean code (Python / Flask / SQLite)
- Search podcasts from Podcast Index
- Support for the Podcasting 2.0 value tag, sending Bitcoin payments to podcast creators over the Lightning Network

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.1.7-build-1-patch.1`
- **Website**: http://usocial.me
- **Source Repository**: https://github.com/ibz/usocial
- **Support**: https://github.com/ibz/usocial/issues
