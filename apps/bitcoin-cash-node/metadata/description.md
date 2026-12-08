# Bitcoin Cash Node

> Run your own Bitcoin Cash full node (BCHN)

Run your own Bitcoin Cash full node powered by Bitcoin Cash Node (BCHN). Independently validate every block and transaction without relying on a third party.

Use the included dashboard to follow sync progress, monitor connected peers, inspect network and mempool activity, manage storage, and configure Tor connectivity.

This app provides the node and dashboard. Compatible apps running on your Runtipi can connect through its RPC and ZMQ interfaces for wallet connectivity and solo mining.

Initial sync downloads the full Bitcoin Cash blockchain and may take some time. An SSD is strongly recommended, with NVMe offering the best performance. On a small disk, switch the node to Pruned mode in the dashboard: it keeps only the newest blocks, which is enough for solo mining, but apps that need the full chain (Fulcrum, the explorer) will not work with it.

Donations are never expected. If LoneStrike Labs apps are useful to you, contributions help keep development going: qpp8hg2n60mhhlsr2apw6l60x5vrdq0vp5pq3j4gyt

## Default Credentials
- **Password**: Generated automatically via the `APP_PASSWORD` field in your Runtipi app configuration.

## Links
- **Upstream Version**: `29.1.43`
- **Website**: https://bitcoincashnode.org
- **Source Repository**: https://github.com/danhaus93-ops/umbrel-bch-apps
- **Support**: https://github.com/danhaus93-ops/umbrel-bch-apps/issues
