# Elements Core

> Run your own Liquid Network node

Elements Core is a full node for the Liquid Network, a sidechain of Bitcoin. On Liquid, bitcoin (called L-BTC there) settles in about two minutes, and only the sender and receiver can see how much was sent. Liquid also carries stablecoins such as USDt, and anyone can issue an asset of their own.

Your node keeps its own copy of the Liquid blockchain and connects to Bitcoin Node on your Runtipi. When bitcoin moves onto Liquid, it checks the transaction against your own Bitcoin node.

The app has one page, with the sync status and the address, port and login your own tools need to connect. There is no wallet screen: creating a wallet, sending and issuing assets are done with the elements-cli command line or by software that connects to the node.

Before you install: the first sync starts once Bitcoin Node has synced. Plan for well over 100 GB of free storage and at least 8 GB of RAM.

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `23.3.4`
- **Website**: https://elementsproject.org
- **Source Repository**: https://github.com/ElementsProject/elements
- **Support**: https://t.me/liquid_community
