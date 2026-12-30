# DATUM

> Bitcoin mining on blocks your own node builds

DATUM connects your mining machines to your own Bitcoin node. Normally a mining pool decides which transactions go into the blocks you work on. With DATUM, your node builds the block, your miners work on it, and a block you find goes out to the network through your own node.

You can still share rewards. Connect to a DATUM pool such as OCEAN, and the pool only coordinates how rewards are split. Or mine solo with no pool: you keep the full reward if you find a block, and earn nothing if you don't.

What you get:

- Works with ordinary Stratum v1 miners, from a Bitaxe to an Antminer
- Every connected miner in one list, with its hashrate and its accepted and rejected shares
- The block you're working on: its height, value, size and number of transactions
- The current payout split, address by address
- Your own name in every block you find
- Hashrate, connections and shares on your Runtipi home screen

Set up DATUM

1. Choose Bitcoin Node (Bitcoin Core) when you install DATUM. Let it finish syncing before you mine. A pruned node works too.

2. Open Config in DATUM and enter the Bitcoin address that should receive your rewards. To find the login, right-click the DATUM icon on your home screen and choose Settings, then Default credentials. Use a browser other than Safari, which can't change DATUM's settings.

3. Point each miner at your Runtipi's IP address and port 23334, for example stratum+tcp://192.168.4.56:23334. For the username, enter your Bitcoin address, then a period and a name for the miner if you like, such as bc1qexample.bitaxe. The password can be anything.

⚠️ Don't use DATUM with Bitcoin Knots versions newer than 29.3.knots20260507. They no longer work with DATUM, and your mining would earn no rewards.

## Default Credentials
- **Username**: `admin`
- **Password**: `runtipi`

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `v0.5.1-1`
- **Website**: https://ocean.xyz
- **Source Repository**: https://github.com/OCEAN-xyz/datum_gateway
- **Support**: https://ocean.xyz
