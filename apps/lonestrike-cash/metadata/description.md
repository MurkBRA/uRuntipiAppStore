# LoneStrike Cash

> Solo mine Bitcoin Cash with your own node

LoneStrike Cash is a zero-fee solo mining pool for Bitcoin Cash that runs on your Runtipi. It mines against your own Bitcoin Cash Node, so if one of your miners finds a block, the whole reward goes to your address.

Point your miners at your Runtipi, with your Bitcoin Cash address as the username (the dashboard shows the details to copy):
- **3383** for Stratum V1 miners
- **33333** for Stratum V2 miners (encrypted; the app shows the pool key)

The dashboard shows each miner's hashrate, temperatures and fan speed, your best shares and how close they came to a block, round effort and found blocks. It also estimates your odds of finding a block, and how long that may take at your hashrate. Set your payout address in the dashboard to start mining. Stratum V2 stays off until you save its payout address under Settings → Pool. Sign in to the dashboard with the app password shown by Runtipi.

Requires the Bitcoin Cash Node app to be installed and synced.

Donations are never expected. If LoneStrike Labs apps are useful to you, contributions help keep development going: qpp8hg2n60mhhlsr2apw6l60x5vrdq0vp5pq3j4gyt

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **bitcoin-cash-node** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.5.18`
- **Website**: https://github.com/danhaus93-ops/umbrel-bch-apps
- **Source Repository**: https://github.com/danhaus93-ops/umbrel-bch-apps
- **Support**: https://github.com/danhaus93-ops/umbrel-bch-apps/issues
