# Jam

> Your sats. Your privacy. Your profit.

⚠️ Compatibility Notice: Jam is not yet compatible with Bitcoin Core v30 or any Bitcoin node version/implementation that has fully removed legacy bdb wallet support. If you are running the Bitcoin Node app alongside Jam, you can still use Jam by pinning the Bitcoin Core version to v29.2 in your Bitcoin Node app. See instructions in the following GitHub comment: https://github.com/joinmarket-webui/jam/issues/983#issuecomment-3437241631

Jam is a user-interface for JoinMarket with focus on user-friendliness.
It is time for top-notch privacy for your bitcoin. Widespread use of JoinMarket improves bitcoin's fungibility and privacy for all.

The app provides sensible defaults and is easy to use for beginners while still providing the features advanced users expect.

## Default Credentials
- **Username**: Configured via `APP_USER` in your Runtipi app settings (default: `admin`).
- **Password**: Defined during installation via the `APP_PASSWORD` field in your Runtipi app settings.
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.4.1-patch.2`
- **Website**: https://jamapp.org
- **Source Repository**: https://github.com/joinmarket-webui/jam
- **Support**: https://github.com/joinmarket-webui/jam/issues
