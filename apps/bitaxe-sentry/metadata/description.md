# Bitaxe Sentry

> Bitaxe miner monitoring and alerts, all in one

Bitaxe Sentry is a Bitcoin mining monitor. It shows all your Bitaxe miners on one dashboard and messages you when one needs attention.

Each miner gets a card with its hashrate, chip and voltage regulator temperature, voltage, fan speed, error rate, pool latency, active pool and best difficulty. Miners are checked every 15 minutes by default, and you can change that to anything from 1 to 60 minutes.

Alerts arrive on Discord or ntfy when a miner:
  - Runs too hot or drops below your voltage limit
  - Stops responding
  - Switches to its fallback pool, or back again
  - Has slow pool latency several checks in a row
  - Sets a new best difficulty


You set the limits, and you can mute a single miner for 15 minutes to 24 hours while you work on it.

History charts show hashrate, temperature, voltage, error rate and pool latency for every miner, so you can spot what changed overnight. Readings are kept for 30 days, or for up to a year if you prefer.

To get started, open Settings and add the IP address of each Bitaxe.

## Links
- **Upstream Version**: `0.8.0-patch.1`
- **Website**: https://github.com/zachchan105/bitaxe-sentry
- **Source Repository**: https://github.com/zachchan105/bitaxe-sentry
- **Support**: https://github.com/zachchan105/bitaxe-sentry/issues
