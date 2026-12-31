# Bassin

> Solo Bitcoin Mining Pool (ckPool)

A zero-fee Bitcoin solo mining pool for Runtipi. Run your own ckPool at home.

No setup, no hassle.
  - Make sure your Bitcoin Node is fully synchronized and running
  - Install the app, then open Connect for Stratum V1 (port 3456) details
  - Optional Noise-encrypted Stratum V2 (port 3457) and Job Declaration (port 3458, with Bitcoin Core's IPC Mining Interface) can be enabled from Settings → Stratum V2
  - Be part of decentralized mining

Check out the FAQ page: https://github.com/blockdyor/bassin/wiki/FAQ

For academic and research purposes only.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `2.2.1`
- **Website**: https://github.com/blockdyor
- **Source Repository**: https://github.com/blockdyor/bassin
- **Support**: https://github.com/blockdyor/bassin/issues
