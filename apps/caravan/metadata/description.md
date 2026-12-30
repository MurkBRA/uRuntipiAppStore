# Caravan

> Coordinate a Bitcoin multisig wallet across your hardware wallets

Caravan lets you hold bitcoin in a multisig wallet, where spending needs signatures from more than one key. In a common 2-of-3 setup, any two of three keys can move funds, so losing one key loses nothing and one stolen key cannot move a coin.

Each key stays on its own hardware wallet, and you can mix brands, including Coldcard, Trezor, Ledger, BitBox and Jade, or exchange keys and signatures as files or text. Caravan builds the wallet from the keys' public keys, shows your balance and fresh receive addresses, and prepares each payment so you can check every output and the fee before anyone signs. Each key signs on its own device, then Caravan broadcasts the transaction.

Caravan keeps no keys, no account and no database. Your whole wallet is described by one configuration file that you download and keep. Balances and transactions come from public block explorers such as mempool.space and Blockstream, or from a Bitcoin Core node you set up yourself.

Back up your wallet configuration file along with every key's recovery phrase. Caravan does not keep a copy of the file, and without it recovering and spending your funds is much harder.

## Links
- **Upstream Version**: `1.20.1`
- **Website**: https://www.caravanmultisig.com
- **Source Repository**: https://github.com/caravan-bitcoin/caravan
- **Support**: https://github.com/caravan-bitcoin/caravan/issues
