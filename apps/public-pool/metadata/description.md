# Public Pool

> Fully Open Source Solo Bitcoin Mining Pool

Public Pool is an open source solo Bitcoin mining pool that works with your own Bitcoin node. Point your miners at it, from a Bitaxe or NerdMiner to a full-size ASIC. If one of them finds a block, the whole reward is paid straight to your Bitcoin address. There are no pool fees, and the app never holds your coins.

To connect a miner, enter the details shown on the app's home page:
- Stratum address: <IP-DO-SERVIDOR>, port 2018
- Username: your Bitcoin address, then a dot and a name for the miner
- Password: x

If a miner can't reach <IP-DO-SERVIDOR>, use your Runtipi's IP address instead.

Enter your address in the app to see every miner by name, with its hashrate, best difficulty and uptime. A 24-hour chart shows your total hashrate and the average time to a block at that speed.

Friends and family can mine on your pool too. Each uses their own Bitcoin address and gets their own dashboard, and whoever finds a block keeps all of it.

Blocks found through this app are tagged "Public Pool on Runtipi" on the blockchain, and several already have been.

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `95565ee-ui5f730f4-patch.2`
- **Website**: https://web.public-pool.io/#/
- **Source Repository**: https://github.com/benjamin-wilson/public-pool
- **Support**: https://github.com/benjamin-wilson/public-pool/issues
