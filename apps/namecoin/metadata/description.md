# Namecoin Core

> Run your own full node for .bit domains and identities

Namecoin is a blockchain for names. Launched in 2011 as the first project forked from Bitcoin, it lets you register a name that is controlled by your private key instead of a registrar. A name can be a .bit domain, holding details such as an IP or onion address, or an identity, holding details such as a Nostr public key.

Namecoin Core is the reference full node. It downloads and checks the entire Namecoin blockchain on your Runtipi, so you can look up any name without relying on someone else's server.

Key features:
- Look up any name to see its value, address, and blocks left until it expires
- Follow sync progress, connections, and disk usage in the app, or add Runtipi widgets
- Connect Namecoin-aware apps such as Amethyst over your local network or Tor
- Register, update, and renew names, and use the built-in NMC wallet, over RPC
- Merge-mine NMC alongside Bitcoin with compatible mining software
- Connect to peers over clearnet, Tor, and I2P

Good to know:
- The app's page is for status, name lookups, and connection details. Registering names and using the wallet requires RPC commands or compatible software.
- Names expire after 36,000 blocks (about eight months) unless you renew them.
- Most web browsers need extra software to open .bit domains.

## Links
- **Upstream Version**: `32.1`
- **Website**: https://www.namecoin.org/
- **Source Repository**: https://github.com/namecoin/namecoin-core
- **Support**: https://github.com/namecoin/namecoin-core/issues
