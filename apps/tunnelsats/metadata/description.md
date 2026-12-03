# TunnelSats

> Run your Lightning node on clearnet without exposing your home IP

⚠️ TunnelSats is a paid service. You buy and renew a subscription with Lightning inside the app. After you activate it, the app shows the settings to add to your Lightning Node or Core Lightning config, and you restart that app yourself.

⚠️ Once you activate or import a WireGuard subscription, TunnelSats enables a fail-closed kill switch for your Lightning node's clearnet traffic so your home IP cannot leak if the tunnel drops. Before you activate a subscription, your node's networking is not touched. Tor connections always keep working.

⚠️ Before uninstalling an active setup, open Uninstall in the app and follow its steps. They undo your node config changes and lift the kill switch. If you skip them after activating a subscription, your node stays off clearnet until you restart your Runtipi. Uninstalling also deletes your WireGuard config, so download a backup in the app first if you want to restore your subscription later.

TunnelSats connects your Runtipi to a TunnelSats server over WireGuard and sends only your Lightning node's traffic through it. Other nodes reach you on the server's public IP address, so you get the speed and reliability of clearnet without revealing your home IP. The rest of your Runtipi's traffic is not touched.

It works with Lightning Node (LND) and Core Lightning, and is useful if you have a dynamic home IP, are behind CGNAT, or want clearnet peering without the latency of Tor. If the tunnel goes down, your node's traffic is blocked instead of falling back to your home connection.

- Buy and renew in the app with Lightning, or renew automatically with Nostr Wallet Connect
- Choose from exit servers around the world
- Home screen widgets for tunnel status, data used and days left

## Links
- **Upstream Version**: `3.6.4`
- **Website**: https://tunnelsats.com
- **Source Repository**: https://github.com/Tunnelsats/ts-umbrel-app
- **Support**: https://tunnelsats.com/join-telegram
