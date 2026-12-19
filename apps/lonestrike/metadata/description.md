# LoneStrike

> Zero-fee solo Bitcoin mining pool with a real-time dashboard

LoneStrike is a solo Bitcoin mining pool that runs on your Runtipi. It uses the ckpool-solo engine with your own Bitcoin node, so if one of your miners finds a block, the whole reward goes to your address. There are no pool fees and no middleman.

Point your ASICs, Bitaxes or rented hashrate at the stratum address shown in the app:
- **32222** for ASICs
- **32223** for low-hashrate hobby miners such as Bitaxe and NerdQaxe++
- **32225** for high-difficulty rented hashrate such as NiceHash
- **32224** for stratum over TLS
- **32227** for Stratum V2 miners (encrypted; the app shows the pool key)

The dashboard shows live and historical hashrate, every worker with its best share, block odds and strike forecasts, network blocks and fees, and power-cost estimates. It detects common miner models and reads their temperatures and fans from your local network. You can also change a miner's pool and tuning settings from the app, which asks you to confirm first. CSV export, webhooks, a Prometheus /metrics endpoint and an optional read-only device API for gadgets such as a StackChan are included.

**Network connections:** LoneStrike fetches fees, recent blocks and prices from mempool.space. On Runtipi, the Pulse community map and the developer's alias registry start turned off. You can turn them on under Settings > Privacy, which connects to public nostr relays (optionally through Tor) and lets you share your hashrate, worker count, miner models and benchmarks, the height of any block you find, and optionally a rough location, under a random identity. Private Mode stops all of these connections.

## Default Credentials
- **Password**: Generated automatically via the `APP_PASSWORD` field in your Runtipi app configuration.

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `3.9.3`
- **Website**: https://github.com/danhaus93-ops/solostrike-umbrel
- **Source Repository**: https://github.com/danhaus93-ops/solostrike-umbrel
- **Support**: https://github.com/danhaus93-ops/solostrike-umbrel/issues
