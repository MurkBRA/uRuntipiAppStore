# Specter Desktop

> Bitcoin multisig with the hardware wallets you own

Specter Desktop is a bitcoin wallet that can need more than one hardware wallet to spend. This is called multisig. With a 2 out of 3 wallet, a stolen device can't move your coins, and losing one doesn't lock you out as long as you have the wallet's backup.

Your keys stay on your hardware wallets. Specter prepares each payment, collects the signatures and sends it through your own Bitcoin node, which it connects to automatically.

What you can do:
- Create multisig wallets, or simple ones with a single device
- Mix devices from different makers in one wallet
- Choose which coins to spend, freeze the ones you don't want to touch, and set the fee
- Label addresses and transactions, and export your history as a CSV file
- Save each wallet's backup as a file or a printable PDF

Works with Trezor, Ledger, Coldcard, Blockstream Jade, BitBox02, SeedSigner, Passport, Keystone, KeepKey, Keycard Shell, Specter DIY and Electrum.

Good to know:
- To use a device over USB, plug it into your computer, not your Runtipi, and run Specter there too as a USB bridge. Specter's docs explain how.
- Specter can show QR codes for your device to scan. Scanning a code back with your webcam needs HTTPS, so on Runtipi move signed payments over as a file or by pasting them in.

⚠️ Back up every multisig wallet in Specter as well as each device's recovery words. If you lose a device and have no wallet backup, you may not be able to recover your bitcoin.

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `2.5.0-patch.1`
- **Website**: https://specter.solutions
- **Source Repository**: https://github.com/cryptoadvance/specter-desktop
- **Support**: https://t.me/spectersupport
