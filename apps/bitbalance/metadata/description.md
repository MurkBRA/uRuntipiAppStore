# bitBalance

> Track your Bitcoin wallets privately

See the balance of all your Bitcoin wallets in one place, checked by your own node.

Add each wallet with its public key (xpub, ypub or zpub). bitBalance works out its addresses, looks them up, and shows what each wallet holds, its share of the total, and your combined balance in BTC and US dollars. A chart shows how it all splits.

bitBalance is watch-only. It can see your balances, but it can't spend your bitcoin, and it never needs a seed phrase or private key.

Balances come from the Electrs server on your Runtipi, so you don't have to paste your keys or addresses into a block explorer or portfolio site. Press Refresh whenever you want to check them again. The Bitcoin price comes from mempool.space.

Works with Legacy, Nested SegWit and Native SegWit wallets. Taproot and multisig wallets aren't supported.

## Inter-App Connections

This package integrates with **electrs** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.0.25`
- **Website**: https://github.com/egzola/bitbalance
- **Source Repository**: https://github.com/egzola/bitbalance
- **Support**: https://github.com/egzola/bitbalance/issues
