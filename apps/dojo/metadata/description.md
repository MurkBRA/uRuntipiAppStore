# Dojo

> Your own private backend for Ashigaru, Sentinel and Samourai

Dojo indexes your own wallets against your own Bitcoin node, so the addresses and balances you look up never leave your Runtipi. Pair a wallet to it and nobody else learns which coins are yours.

Requires a Bitcoin node, an Electrum server and Mempool — install those first. Pick Fulcrum as the Electrum server: it answers batched requests, so importing and rescanning an xpub takes a fraction of the time it does on Electrs. Runtipi lists this requirement as Electrs, with Fulcrum among its alternatives. If you use Fulcrum, set Mempool to use Fulcrum too.

Dojo uses your Bitcoin node for everything else. When Tor remote access is on in Runtipi, your paired wallets open transactions in your own Mempool; until then they use mempool.space over Tor.

Open the app to pair a wallet. It shows a QR code you can scan from Ashigaru Wallet, Samourai Wallet or Sentinel, and a Tor endpoint you can paste into wallets that ask for a server URL. Tor means your wallet reaches your Dojo from anywhere, not only at home.

Dojo also runs a Soroban node. Transactions you broadcast are handed to a random node on the Soroban network, which relays them to Bitcoin, so the node that announces your transaction is normally not your own.

Whirlpool is not included. Its coordinator was shut down in 2024 and the service no longer exists.

Dojo follows the network your Bitcoin Node is on. If you switch networks later, reinstall Dojo so it starts a fresh index.

**Moving from Samourai Server?** Dojo installs alongside it with a fresh index and a new Tor address, so each wallet needs to be paired again. Your funds are never at risk, because they live in your wallet's keys. Keep Samourai Server installed until the last step.

1. Install Dojo and wait until its Home tab reads "At the chain tip".

2. While your wallets are still on Samourai Server, write down each account's balance and number of transactions.

3. Pair each wallet with Dojo's pairing code. In Ashigaru, the most reliable way is to restore the wallet from its recovery words or backup file and connect to the new Dojo during setup. In Sentinel, turn on Dojo in the network settings and scan the new code.

4. Check that balances and history match. If anything is missing, paste the account's xpub into "Rescan a wallet or address" on Dojo's Tools tab.

5. Once every wallet matches, uninstall Samourai Server.

## Inter-App Connections

This package integrates with **bitcoin, electrs, mempool** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.30.0`
- **Website**: https://github.com/Dojo-Open-Source-Project
- **Source Repository**: https://github.com/Dojo-Open-Source-Project/samourai-dojo
- **Support**: https://github.com/Dojo-Open-Source-Project/samourai-dojo/issues
