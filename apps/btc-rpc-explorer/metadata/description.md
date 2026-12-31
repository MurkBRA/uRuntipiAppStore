# BTC RPC Explorer

> Bitcoin blockchain explorer for your own node

BTC RPC Explorer is a Bitcoin block explorer that gets its answers from your own node. Look up any transaction, address or block without telling a public website what you're searching for.

The home page shows the latest blocks, the network's hashrate and difficulty, what's waiting in the mempool, and the countdown to the next halving. From there you can go deeper:

- See every input, output, fee and script in a transaction
- Check an address's balance and history, or list the addresses behind an extended public key (xpub)
- Compare mining pools, fees, block sizes and transaction counts over time
- Preview the next block before it's mined
- Run Bitcoin node commands from a simple page, with the help text for each one built in

It's also a guide to Bitcoin's history. Dozens of famous blocks and transactions are flagged and explained, from the first block to the 10,000 BTC pizza, and you can read the Bitcoin whitepaper as it was stored in the blockchain in 2013.

Prices and exchange rates are turned off, because they would have to come from an outside service.

## Default Credentials
- **Username**: `runtipi` (any username is accepted)
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **bitcoin, electrs** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `3.5.1`
- **Website**: https://bitcoinexplorer.org/
- **Source Repository**: https://github.com/janoside/btc-rpc-explorer
- **Support**: https://github.com/janoside/btc-rpc-explorer/discussions
