# Dojo

> Your own private backend for Ashigaru, Sentinel and Samourai

Dojo is a private server for your Bitcoin wallets. It connects Ashigaru and Sentinel to your own Bitcoin node, so your balances and history come from your Runtipi instead of a server run by a stranger who can see every account you look up.

Pairing takes one QR code, which you can scan from Ashigaru Wallet, Sentinel or Samourai Wallet. There is also a Tor endpoint you can paste into wallets that ask for a server URL, so they work away from home too.

Give each wallet its own key and choose how long it lasts. If you lose a phone, revoke its key and your other wallets stay connected.

Dojo also runs a Soroban node. Transactions you broadcast are handed to a random node on the Soroban network, which relays them to Bitcoin, so the node that announces your transaction is normally not your own. If that fails, your own node announces it instead.

See whether Dojo is in sync, check current fee rates, look up any wallet or address it tracks, and rescan if something is missing. The Maintenance Tool, opened in Tor Browser, has more controls.

For the Electrum server, pick Fulcrum over Electrs if you can. Importing and rescanning an xpub takes a fraction of the time. Set Mempool to use Fulcrum too.

When Tor remote access is on in Runtipi, your paired wallets open transactions in your own Mempool; until then they use mempool.space over Tor.

Whirlpool is not included.

If you switch your Bitcoin Node to another network, reinstall Dojo so it starts a fresh index.

**Moving from Samourai Server?** Dojo installs alongside it with a fresh index and a new Tor address, so each wallet needs to be paired again. Your funds are never at risk, because they live in your wallet's keys. Keep Samourai Server installed until the last step.

1. Install Dojo and wait until its Home tab reads "At the chain tip".

2. While your wallets are still on Samourai Server, write down each account's balance and number of transactions.

3. Pair each wallet with Dojo's pairing code. In Ashigaru, the most reliable way is to restore the wallet from its recovery words or backup file and connect to the new Dojo during setup. In Sentinel, turn on Dojo in the network settings and scan the new code.

4. Check that balances and history match. If anything is missing, paste the account's xpub into "Rescan a wallet or address" on Dojo's Tools tab, and set "Address gap limit" to 1000 to search further.

5. Once every wallet matches, uninstall Samourai Server.

## Inter-App Connections

This package integrates with **bitcoin, electrs, mempool** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.30.0`
- **Website**: https://github.com/Dojo-Open-Source-Project
- **Source Repository**: https://github.com/Dojo-Open-Source-Project/samourai-dojo
- **Support**: https://github.com/Dojo-Open-Source-Project/samourai-dojo/issues
