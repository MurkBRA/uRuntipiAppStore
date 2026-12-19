# BOLT12 Pay

> Self-hosted Lightning addresses (BOLT12/LNURL), powerful browser wallet, NIP-05, Zaps, NWC

Self-hosted Lightning addresses with BOLT12 & LNURL, powerful browser wallet with Lightning & on-chain payments, contacts and transaction history, NIP-05, Zaps, NWC, LND & Phoenixd backends and Cloudflare automation.

Self-host everything.
Your Lightning addresses.
Your Nostr identity.
Your wallets.
Your server.
Your relay.
Your level of privacy.
Your choice.

BOLT12 Pay is a self-hosted Bitcoin and Lightning payment and identity platform connecting to LND through an integrated modified LNDK fork, Phoenixd, or both.

Create and manage your own Lightning addresses using BOLT12, BIP353, LNURL and BOLT11. Manage your Nostr identity, receive Zaps, connect compatible applications through Nostr Wallet Connect and optionally run your own integrated Khatru relay.

Send and receive Bitcoin and Lightning payments, manage your existing backend wallets, inspect channel liquidity and transaction history, and export your activity with fiat valuations.

The Android Companion supports encrypted payment notifications, payment handoff, native QR scanning and independent fiat settings.

BEFORE YOU INSTALL

• The Lightning Node app is optional.
• Phoenixd-only installations do not require a local LND node.
• Connect an existing Phoenixd wallet or enable LND during setup.
• Both backends can be used side by side.
• If LND is installed, Runtipi provides a read-only LND mount.
  Removing LND in Setup stops its use but cannot revoke this mount
  until the platform recreates the container with an appropriate configuration.
• For LND payments, your node must be synced and have an active channel.
• Direct BOLT12 Offers work without a domain.
• Lightning Addresses and public payment pages require your own domain.
• Cloudflare DNS automation and Cloudflare Tunnel are optional.
• The integrated Nostr relay is optional.
• Public relay access supports WebSocket-compatible reverse proxies.

Runtipi 2.0

Open BOLT12 Pay at:
https://<IP-DO-SERVIDOR>:8367

For a fresh installation, find the initial BOLT12 Pay password under App settings → Default credentials. Existing installations keep their saved BOLT12 Pay password.

Runtipi 2.0 uses local HTTPS. Install Runtipi's Local HTTPS CA on every computer that opens the app. Allow camera access for the address including port 8367 if you want to use the QR scanner.

For a Cloudflare Tunnel, use https://<IP-DO-SERVIDOR>:8367 as the origin and copy the HTTPS settings from the full guide. Keep TLS verification enabled.

Full Runtipi 2.0 and Cloudflare guide:
https://github.com/Alex71btc/lndk-pay/blob/main/README.md#-umbrel-setup

DOMAIN AND PUBLIC ACCESS

Enter your root domain, for example example.com, as the Cloudflare Zone Domain. Do not enter a subdomain such as pay.example.com in that field.

Use your public Tunnel address as the LNURL Base URL. Wallets need this public address to find you and complete payments. Do not protect the entire public domain with an interactive Cloudflare Access login, because wallets cannot pass it.

Domain setup guide:
https://github.com/Alex71btc/lndk-pay/blob/main/README.md#-domain-configuration-bip353-vs-lnurl

NOSTR IDENTITY AND ZAPS

Open Nostr identity & Zaps to configure your identity, NIP-05 and Zap functionality independently.

Create or select a Lightning Address alias, configure your Nostr identity and enable Zaps as needed. BIP353 addresses alone cannot receive NIP-57 Zaps.

ZAP NOTIFICATIONS

Encrypted Zap notifications can use the integrated relay, external relays or both. Configure notification delivery and optional own Zap receipts in the Relay Manager.

Keep every nsec secret. Never share it in support messages, logs or screenshots.

Full Nostr setup guide:
https://github.com/Alex71btc/lndk-pay/blob/main/README.md#-nostr

INTEGRATED NOSTR RELAY

Manage your optional Khatru relay in the Relay Manager. New NWC connections can use the integrated relay or an external relay.

For public relay access, configure a WebSocket-compatible reverse proxy that can reach the following internal Docker service:

http://bolt12-pay:18476

No additional Runtipi host port is required. Cloudflare Tunnel is one option, not a requirement.

Save your public relay address and verify the connection in the Relay Manager before using it for new NWC connections.

OLDER LND VERSIONS

Only LND v0.20.1 and older versions need the legacy custom-message settings from the full guide. Remove the complete custom protocol block before upgrading to LND v0.21 or newer. Restart LND before performing the update.

BOLT12 support is still evolving and wallet compatibility may vary.

Support ongoing development by donating to this project:
https://geyser.fund/project/bolt12pay

Made for sovereign Bitcoin users.

## Default Credentials
- **Password**: Generated automatically via the `APP_PASSWORD` field in your Runtipi app configuration.

## Links
- **Upstream Version**: `0.4.5.1`
- **Website**: https://github.com/Alex71btc
- **Source Repository**: https://github.com/Alex71btc/lndk-pay
- **Support**: https://github.com/Alex71btc/lndk-pay/issues
