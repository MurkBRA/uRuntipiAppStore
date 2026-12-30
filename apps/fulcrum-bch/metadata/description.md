# Fulcrum (BCH)

> Fast Electrum server for your Bitcoin Cash node

Fulcrum is your own fast Electrum server for Bitcoin Cash. Wallets like Electron Cash ask a server for your balances and history, and a public one can see your addresses, what they hold and your IP address. With Fulcrum, your wallet can ask your Runtipi instead.

It indexes the blockchain from your Bitcoin Cash Node app, so wallets and explorers can look up address histories quickly. It connects to your node automatically, and the BCH Explorer app connects to it the same way.

To use it with Electron Cash, open the wallet's network settings, turn off automatic server selection, then enter your Runtipi's address with port 50022 for SSL. For apps that need plain TCP, use port 50021.

Building the index for the first time can take many hours, and wallets can connect once it's done. Your node needs to keep the full blockchain, so Fulcrum won't work if the Bitcoin Cash Node app is in Pruned mode.

Donations are never expected, but if LoneStrike Labs apps are useful to you, they help development continue: qpp8hg2n60mhhlsr2apw6l60x5vrdq0vp5pq3j4gyt

## Inter-App Connections

This package integrates with **bitcoin-cash-node** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `2.1.4-patch.1`
- **Website**: https://github.com/cculianu/Fulcrum
- **Source Repository**: https://github.com/danhaus93-ops/umbrel-bch-apps
- **Support**: https://github.com/danhaus93-ops/umbrel-bch-apps/issues
