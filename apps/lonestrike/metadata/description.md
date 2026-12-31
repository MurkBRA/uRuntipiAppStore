# LoneStrike

> Zero-fee solo Bitcoin mining pool with a real-time dashboard

LoneStrike is a solo Bitcoin mining pool with a live dashboard. Your miners work on blocks built by your own Bitcoin node, so if one of them ever finds a block, the whole reward goes to your address. There are no pool fees and no middleman.

LoneStrike works out your odds per block, day, week, month and year from your own hashrate, and shows how close each miner's best share has come.

**What you get**

- Live and historical hashrate, with averages from one minute to seven days
- Every miner on one screen, with its hashrate, best share, temperature and last share
- Temperature and fan readings from common miner models on your local network
- Pool and tuning changes for supported miners, such as Bitaxe and NerdQaxe++, which you confirm first
- Network blocks, fees, difficulty and power-cost estimates
- A full-screen celebration if you ever find a block
- Layouts for phone and desktop, a home screen widget and a choice of themes
- CSV export, webhooks, a Prometheus /metrics endpoint and an optional read-only device API for gadgets such as a StackChan

**Connect your miners**

Point your miners at the stratum address shown in the app, using the port that fits:

- **32222** for ASICs
- **32223** for low-hashrate hobby miners such as Bitaxe and NerdQaxe++
- **32224** for stratum over TLS
- **32225** for high-difficulty rented hashrate such as NiceHash
- **32227** for Stratum V2 miners (encrypted; the app shows the pool key)

**Network connections**

LoneStrike fetches fees, recent blocks and prices from mempool.space. On Runtipi, the Pulse community map and the developer's alias registry start turned off. You can turn them on under Settings > Privacy, which connects to public nostr relays (optionally through Tor) and lets you share your hashrate, worker count, miner models and benchmarks, the height of any block you find, and optionally a rough location, under a random identity. Private Mode stops all of these connections.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `3.9.30`
- **Website**: https://github.com/danhaus93-ops/solostrike-umbrel
- **Source Repository**: https://github.com/danhaus93-ops/solostrike-umbrel
- **Support**: https://github.com/danhaus93-ops/solostrike-umbrel/issues
