# TunnelSats

> Run your Lightning node on clearnet without exposing your home IP

TunnelSats is a paid service. You buy and renew a subscription with Lightning inside the app.

TunnelSats puts your Lightning node on clearnet without revealing your home IP address. It connects your Runtipi to a TunnelSats server over WireGuard and sends only your Lightning node's traffic through it. Other nodes reach you on the server's public IP address, so you get the speed and reliability of clearnet without the latency of Tor. The rest of your Runtipi's traffic is not touched, and Tor connections keep working.

It works with Lightning Node (LND) and Core Lightning, and is also useful if you have a dynamic home IP or are behind CGNAT.

- Pay with Lightning, with no email or password needed
- Renew in the app, or automatically with Nostr Wallet Connect
- Choose an exit server in North America, South America, Europe, Asia or Australia
- 100 GB of Lightning traffic a month, with your usage and time left on the dashboard
- Test whether other nodes can reach yours
- Home screen widgets for tunnel status, data used and days left

After you activate a subscription, the app shows the settings to add to your Lightning Node or Core Lightning config, and you restart that app yourself. If your node has already announced your home IP, the app also shows how to withdraw it, though public explorers may keep old records.

Once you activate or import a WireGuard subscription, TunnelSats enables a fail-closed kill switch for your Lightning node's clearnet traffic. If the tunnel drops, that traffic is blocked instead of falling back to your home connection, so your home IP does not leak. Before you activate a subscription, your node's networking is not touched.

⚠️ Before uninstalling an active setup, open Uninstall in the app and follow its steps. They undo your node config changes and lift the kill switch. If you skip them after activating a subscription, your node stays off clearnet until you restart your Runtipi. Uninstalling also deletes your WireGuard config, so download a backup in the app first if you want to restore your subscription later.

## Links
- **Upstream Version**: `3.6.6`
- **Website**: https://tunnelsats.com
- **Source Repository**: https://github.com/Tunnelsats/ts-umbrel-app
- **Support**: https://tunnelsats.com/join-telegram
