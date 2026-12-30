# ElectrumX

> The Electrum server from the Electrum developers

Connect the Bitcoin wallet you already use to your own Bitcoin node.

To show your balance and history, a wallet asks an Electrum server. A public server can see your addresses, your balance and your IP address. With ElectrumX, your wallet asks your own node instead.

ElectrumX is maintained by the developers of the Electrum wallet. It indexes every Bitcoin address, so it can answer for any wallet you connect.

Scan the QR code, or copy the address and port into your wallet and leave SSL off. In Electrum and Trezor Suite, add :t after the port (<IP-DO-SERVIDOR>:50003:t). Connect on your home network, or over Tor when you're away.

Works with Sparrow, Electrum (desktop and Android), BlueWallet, BitBoxApp, Nunchuk (desktop) and Trezor Suite (desktop). Phoenix connects over Tor.

Other apps on your Runtipi, including mempool, BTC RPC Explorer and Canary Wallet, can use ElectrumX in place of Electrs.

Once your Bitcoin node has synced, ElectrumX builds its index. This can take several days and needs well over 130 GB of free space. It doesn't work with a pruned node.

Powered by ElectrumX, created by Neil Booth and maintained by the Electrum developers.

An official app from Runtipi.

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.16.0-patch.7`
- **Website**: https://umbrel.com/
- **Source Repository**: https://github.com/getumbrel/umbrel-electrumx
- **Support**: https://community.getumbrel.com/c/bitcoin-and-lightning
