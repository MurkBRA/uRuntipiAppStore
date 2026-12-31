# Bitcoin Cash Node

> Run your own Bitcoin Cash full node (BCHN)

Run your own full node for Bitcoin Cash. It downloads the blockchain and checks every block and transaction itself, so you never have to take anyone else's word for a payment. It's powered by Bitcoin Cash Node (BCHN).

The dashboard shows what your node is doing: sync progress, the peers it's connected to on a live globe, the latest blocks with their size, age and miner, and the network's mempool, difficulty and hashrate. You can also disconnect and block a peer.

**Works with other apps on your Runtipi:**

- **Fulcrum (BCH)** connects your wallets to your node
- **BCH Explorer** looks up blocks, transactions and addresses
- **LoneStrike Cash** mines solo against your node

The node has no wallet of its own and never holds your funds. Other software can connect through its RPC and ZMQ interfaces.

**Tor:** leave it off, add an onion address alongside your normal connections, or send all of the node's traffic through Tor.

**Storage:** Full keeps the whole blockchain, which takes over 250 GB. Pruned keeps only the newest blocks (10 GB by default) and still checks every block. Solo mining works in either mode, but Fulcrum (BCH) and BCH Explorer need Full.

The first sync downloads the whole blockchain in both modes and can take some time. An SSD is strongly recommended, and NVMe is fastest.

Donations are never expected. If LoneStrike Labs apps are useful to you, contributions help keep development going: qpp8hg2n60mhhlsr2apw6l60x5vrdq0vp5pq3j4gyt

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `29.1.51`
- **Website**: https://bitcoincashnode.org
- **Source Repository**: https://github.com/danhaus93-ops/umbrel-bch-apps
- **Support**: https://github.com/danhaus93-ops/umbrel-bch-apps/issues
