# Fulcrum

> A fast and nimble Electrum Server

Connect the Bitcoin wallet you already use to your own Bitcoin node.

To show your balance and transactions, a wallet asks an Electrum server. A public server can see your IP address and link your addresses together. With Fulcrum, your wallet asks your own node instead.

Fulcrum is built for speed. It keeps an index of every Bitcoin address, so wallets with long transaction histories load quickly.

Scan the QR code, or copy the address and port into your wallet and leave SSL off. In Electrum and Trezor Suite, add :t after the port (<IP-DO-SERVIDOR>:50002:t). Connect on your home network, or over Tor when you're away.

Works with Sparrow, Electrum (desktop and Android), BlueWallet, BitBoxApp, Nunchuk (desktop) and Trezor Suite. Phoenix connects over Tor.

Other apps on your Runtipi, including mempool, BTC RPC Explorer and Canary Wallet, can use Fulcrum in place of Electrs.

Once your Bitcoin node has synced, Fulcrum builds its index. This can take several days and needs well over 100 GB of free space. It doesn't work with a pruned node.

Powered by Fulcrum, created by Calin Culianu.

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `2.1.4-patch.1`
- **Website**: https://fulcrumserver.org/
- **Source Repository**: https://github.com/cculianu/Fulcrum
- **Support**: https://github.com/cculianu/Fulcrum/issues
