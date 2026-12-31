# BOLT12 Pay

> Self-hosted Lightning addresses (BOLT12/LNURL), powerful browser wallet, NIP-05, Zaps, NWC

BOLT12 Pay gives your Lightning node payment addresses on your own domain, such as tips@yourname.com. Share an address or print its QR code once, and people can pay it again and again.

Make a separate address for tips, products or anything else you do. Each one can have its own public payment page, its own wallet and a fixed price. Payment pages offer BOLT12 first, with LNURL and regular invoices for wallets that don't support it yet.

The app also has a browser wallet for everyday use. Send and receive over Lightning and on-chain, save contacts, search your history and export it with fiat values. It connects to LND, to Phoenixd or to both side by side.

For Nostr, it can receive Zaps, host your NIP-05 name and connect other apps through Nostr Wallet Connect, with a spending limit for each one. You can run the built-in relay or use external ones. An optional Android companion app sends encrypted payment notifications.

**What you need**

- LND or Phoenixd. LND comes with the Lightning Node app and needs to be synced with an active channel. Phoenixd is not included, so connect one you already run.
- Your own domain for Lightning addresses and public payment pages. BOLT12 offers work without one. Cloudflare can handle the DNS records and public access for you, but it's optional.
- LND v0.20.1 or older needs extra settings, covered in the setup guide. Remove them before you update to LND v0.21 or newer.

**Good to know**

- Wallet support for BOLT12 is still growing, so not every wallet can pay a BOLT12 offer directly.
- If LND is installed, the app has read-only access to its credentials. Removing LND in the app's setup stops it from being used, but doesn't take that access away.
- Don't put a login page in front of your whole public domain. Wallets can't get past it, and payments will fail.
- Zaps need an LNURL address. A BIP353 address on its own can't receive them.

⚠️ Never share your Nostr private key (nsec) in support messages, logs or screenshots. Anyone who has it can take over your identity.

Setup guide for domains, HTTPS and Cloudflare:
https://github.com/Alex71btc/lndk-pay/blob/main/README.md#-umbrel-setup

Support the developer:
https://geyser.fund/project/bolt12pay

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `0.4.5.1`
- **Website**: https://github.com/Alex71btc
- **Source Repository**: https://github.com/Alex71btc/lndk-pay
- **Support**: https://github.com/Alex71btc/lndk-pay/issues
