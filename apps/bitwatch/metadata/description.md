# Bitwatch

> Watch Bitcoin addresses for balance changes

Bitwatch keeps an eye on any Bitcoin address and tells you when its balance changes. It only ever needs public addresses or public keys, so it can never spend your coins.

Group addresses into collections, such as cold storage, savings or donations, and see the combined balance of each. Add an xpub, ypub or zpub, and Bitwatch works out the receiving addresses for you, adding more as you use them.

When a balance changes, Bitwatch flags it until you accept it. You can also have expected changes, such as incoming payments, accepted automatically.

Features:
  - Confirmed and pending (mempool) balances for every address
  - Telegram alerts, sent to different chats for each collection or address
  - Telegram commands to check balances, accept changes, add addresses and back up your list
  - Balances in BTC or sats
  - Import and export of your watch list


By default, balances are looked up on mempool.space, which can see the addresses you check. To keep lookups on your own node, install the Mempool app and choose "Use local node" in Bitwatch's settings.

## Links
- **Upstream Version**: `1.8.0`
- **Website**: https://github.com/zapomatic/bitwatch
- **Source Repository**: https://github.com/zapomatic/bitwatch
- **Support**: https://github.com/zapomatic/bitwatch/issues
