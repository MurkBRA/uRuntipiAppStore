# am-i.exposed

> Bitcoin privacy scanner - see what the blockchain reveals about you

See what a stranger can work out from your Bitcoin. Paste an address, transaction ID, extended public key (xpub) or descriptor and get a privacy grade from A+ to F, a score out of 100, the reasons behind it and what to do differently next time.

34 checks cover address reuse, change detection, CoinJoins (Whirlpool, WabiSabi, JoinMarket), timing, wallet fingerprints and links to known exchanges and services. Follow coins hop by hop in an interactive graph, or check an unsigned transaction (PSBT) before you send it.

It is also a watch-only wallet for single-signature wallets. Connect an xpub, descriptor or hardware wallet export to see your balance and coins, find the ones that are already linked, choose which to spend together, and build a transaction to sign on your own device. Private keys and seed phrases never go in.

Analysis runs in your browser, and address and transaction lookups go to the Mempool app on your Runtipi. Optional extras, such as the CoinJoin service check and the Privacy Observatory, use outside services over Tor.

## Inter-App Connections

This package integrates with **mempool** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.48.0`
- **Website**: https://am-i.exposed
- **Source Repository**: https://github.com/Copexit/am-i-exposed
- **Support**: https://github.com/Copexit/am-i-exposed/issues
