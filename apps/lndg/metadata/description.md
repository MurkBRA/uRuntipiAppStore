# LNDg

> Track and automate your Lightning node's routing

LNDg helps you run a routing node on LND. It shows what each of your channels holds and earns, and it can handle rebalancing and fees for you, within limits you set.

Refill drained channels from full ones by hand, or let LNDg do it. You choose which channels take part, how full they should be and the most you are willing to pay.

LNDg can also adjust your fees, channel by channel, based on how payments flow. Automatic rebalancing and fees stay off until you turn them on.

See what your node earns after costs over the last day, week, month or 90 days, or since you started. Then look at any channel on its own to decide if it is worth keeping.

You can also:
- See which payments failed to route and why
- Get suggestions for new peers, based on your past payments
- See suggested changes for channels that need attention
- Open several channels in one transaction
- Create invoices and on-chain addresses
- Add watchtowers for extra protection while your node is offline

## Default Credentials
- **Username**: `lndg-admin`
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.11.1-patch.1`
- **Website**: https://github.com/cryptosharks131
- **Source Repository**: https://github.com/cryptosharks131/lndg
- **Support**: https://t.me/+-RxoZdi7snk2ZGYx
