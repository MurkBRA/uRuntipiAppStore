# BCH Explorer

> Self-hosted Bitcoin Cash block explorer

Explore the Bitcoin Cash blockchain privately with your own node. Browse blocks, transactions and address histories without sending your lookups to a third-party explorer.

BCH Explorer reads blocks and transactions from your Bitcoin Cash Node app and address histories from Fulcrum (BCH), so no setup is needed.

**Network connections:** to show fiat prices, the explorer fetches exchange rates from Kraken, Coinbase, Bitfinex and Gemini. It also downloads a list of known mining pools from the developer's GitHub once a week, and your browser fetches CashToken names and icons from public token registries and IPFS when you view a token.

Donations are never expected, but if LoneStrike Labs apps are useful to you, they help development continue: qpp8hg2n60mhhlsr2apw6l60x5vrdq0vp5pq3j4gyt

## Inter-App Connections

This package integrates with **bitcoin-cash-node, fulcrum-bch** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.0.0-patch.1`
- **Website**: https://github.com/danhaus93-ops/umbrel-bch-apps
- **Source Repository**: https://github.com/danhaus93-ops/umbrel-bch-apps
- **Support**: https://github.com/danhaus93-ops/umbrel-bch-apps/issues
