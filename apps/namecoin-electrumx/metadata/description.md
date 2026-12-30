# Namecoin ElectrumX

> Look up Namecoin names and balances on your own server

Look up Namecoin names, balances and transaction history on your own server. Namecoin ElectrumX reads the blockchain from your Namecoin Core node, builds an index of it, and answers requests from light wallets such as Electrum-NMC, so they don't need a full copy of the chain.

A public Electrum server can see your IP address, the addresses in your wallet and the names you look up. With your own server, your wallet can ask your Runtipi instead.

Key features:

- Indexes transactions and names from the whole Namecoin blockchain, including .bit domains
- Connects to wallets at home over TCP, SSL, WebSocket and secure WebSocket
- Reachable away from home over Tor
- Dashboard with sync progress, active sessions and the addresses to connect to
- Supports Electrum Protocol v1.4.3, with trimmed AuxPoW headers so wallets download less

The first index takes a while to build, and wallets can connect once it's complete. In Electrum-NMC, go to Tools, Network, Server and enter your Runtipi's address with port 50012 (SSL).

## Inter-App Connections

This package integrates with **namecoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.16.0`
- **Website**: https://www.namecoin.org/
- **Source Repository**: https://github.com/namecoin/electrumx
- **Support**: https://github.com/namecoin/electrumx/issues
