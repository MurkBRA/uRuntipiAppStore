# Public Pool's Web

> Miner hashrate charts and temperatures for Public Pool

Public Pool's Web is a second mining dashboard for the Public Pool app on your Runtipi. It checks your pool every minute and charts how your miners are doing.

See your total hashrate, or open one miner to see its own chart. Switch between the last hour, 4 hours, day and 7 days. Each miner also shows its best difficulty, when it started and when it was last seen.

Give a miner's IP address and its temperature appears next to its hashrate. This works with Bitaxe and other miners that run AxeOS or software based on it.

Keep several Bitcoin addresses on one page, for example yours and a friend's who mines on your pool. There are light, dark and black themes.

To set it up:
  - Add user: enter the Bitcoin address you mine to
  - Add worker: enter the miner's name exactly as it appears in Public Pool


Charts keep up to 7 days of history when you have two or more miners. With only one miner, this version clears its chart every night.

This is a hobby project.

## Inter-App Connections

This package integrates with **public-pool** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.2.0-patch.1`
- **Website**: https://github.com/martinbarilik/public-pool-web
- **Source Repository**: https://github.com/martinbarilik/public-pool-web
- **Support**: https://github.com/martinbarilik/public-pool-web/discussions
