# Go Brrr Pool

> Your own solo Bitcoin mining pool

Go Brrr Pool is your own solo mining pool for Bitcoin. Point your miners at it, from a Bitaxe on your desk to an Antminer in the garage. If one of them finds a block, the whole reward, subsidy and transaction fees, is paid straight to the Bitcoin address that miner uses. There is no pool fee, no sign-up and no middleman.

Your miners work directly from your own Bitcoin node, and new blocks reach them the moment your node sees them.

  - Leaderboard: every miner ranked by its best difficulty, so you can see which one came closest to a block
  - Miner stats: look up an address to see hashrate, shares, best difficulty and hardware for each of its miners
  - Pool stats: total hashrate from the last minute to the last 7 days, reject rate, connected hardware and expected time to a block
  - Odds calculator: pick your miner and see its real chances per day, week, month and year
  - Home screen widget: hashrate, active miners, best share and share rate at a glance
  - Read-only API: follow your pool from a monitoring app on your phone

Connecting a miner: use <IP-DO-SERVIDOR> with port 21420, or port 21422 for powerful machines and rented hashrate (minimum difficulty 1,000,000). The username is your Bitcoin address, with an optional worker name after a dot. Family and friends can mine to their own addresses on the same pool. Rewards are never shared: whoever finds the block keeps it.

Network data comes from your own Mempool app when it is installed, and from mempool.space when it isn't.

Built on ckpool, the open source software behind solo.ckpool.org. Home screen widget by RodB.

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.2.4`
- **Website**: https://gobrrr.me
- **Source Repository**: https://github.com/gobrrrme/GoBrrr-Pool
- **Support**: https://github.com/gobrrrme/GoBrrr-Pool/issues
