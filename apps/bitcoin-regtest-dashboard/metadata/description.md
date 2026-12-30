# Bitcoin Regtest Dashboard

> Development toolkit for Bitcoin regtest

Bitcoin Regtest Dashboard gives you a private Bitcoin network for building and testing wallets, apps and integrations. Blocks are mined the moment you ask, and the coins have no real value, so you can try anything without waiting or risking money.

Everything it needs is included. The app runs its own Bitcoin Core node in regtest mode and its own Electrs server, separate from any other Bitcoin node on your Runtipi.

What you can do:
  - Mine blocks with one click, or keep mining automatically at a set interval
  - Create addresses of every type, send bitcoin and view your unspent coins
  - Connect a wallet that supports regtest, such as Electrum, through the built-in Electrs server
  - Bump the fee of a stuck transaction or cancel it before it confirms
  - Trigger a reorg to see how your app copes, or reset the chain and start again
  - Move the clock forward to test timelocks, or fill the mempool to test high fees
  - Look up any block, transaction or address, and watch the mempool
  - Decode, test and broadcast raw transactions
  - Run any Bitcoin Core command from the RPC console
  - Follow live events and logs from Bitcoin Core and the dashboard


You can also control the network from your own test suites, scripts and AI agents through a local HTTP API. A single call can fund an address, trigger a reorg, or wait for a transaction to confirm. The API tab lists every endpoint with commands ready to copy, and an OpenAPI spec is included. The API doesn't ask for your Runtipi password, so other devices on your network can use it.

## Links
- **Upstream Version**: `1.2.0`
- **Website**: https://github.com/coreyphillips/bitcoin-regtest-dashboard
- **Source Repository**: https://github.com/coreyphillips/bitcoin-regtest-dashboard
- **Support**: https://github.com/coreyphillips/bitcoin-regtest-dashboard/issues
