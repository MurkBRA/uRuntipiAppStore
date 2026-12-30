# lnSwitchboard

> Self-Hosted Lightning Addresses for Your Domain

Get paid in bitcoin at an address that looks like an email address, such as you@yourdomain.com. Anyone whose wallet supports Lightning addresses can pay it, and the money goes straight into your own Lightning node.

Any name on your domain works without setting it up first, so you can hand out tips@, shop@ or a new one for every project. Add a tag, such as shop+market@, to see where a payment came from. Save a name to give it its own limits, description and thank-you message. You can use more than one domain.

You can also follow each invoice until it is paid, see the biggest payment your channels can take right now, forward a name to another Lightning address, and send a signed webhook when a saved name gets paid. If you use Nostr, you can publish your key under the same address so people can find and verify you.

The app can create invoices and read your node, but it can never spend your funds.

You will need your own domain and a reverse proxy or tunnel with HTTPS. The app includes setup examples for NGINX, Caddy and Cloudflare Tunnel. Make only the Lightning address and Nostr paths in those examples public, and keep the dashboard private.

## Inter-App Connections

This package integrates with **lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.3.2-patch.1`
- **Website**: https://github.com/RyleaStark/lnSwitchboard
- **Source Repository**: https://github.com/RyleaStark/lnSwitchboard
- **Support**: https://github.com/RyleaStark/lnSwitchboard/issues
