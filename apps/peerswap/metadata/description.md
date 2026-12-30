# PeerSwap

> Balance your Lightning channels with direct peers

⚠️ Warning: PeerSwap's developers are retiring it on April 30, 2027, and have reported issues that can put funds at risk. They advise against starting new swaps.

If you already use PeerSwap, update to 7.0.2 and turn off incoming swap requests by following the developers' notice: https://github.com/ElementsProject/peerswap

Keep PeerSwap, Lightning Node, Bitcoin Node and Elements Core running until every open swap has completed or been refunded. Don't uninstall Elements Core while you hold L-BTC, unless you have backed up its wallet.

PeerSwap lets Lightning nodes rebalance their channels by swapping directly with the peers they are connected to, with no central coordinator. It also includes automatic channel fees and Bitcoin sends with coin selection and fee bumping. New L-BTC swaps have been disabled since version 7.0.1.

## Inter-App Connections

This package integrates with **lightning, elements, bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `7.0.2`
- **Website**: https://peerswap.dev
- **Source Repository**: https://github.com/Impa10r/peerswap-web
- **Support**: https://discord.com/invite/wpNv3PG8G2
