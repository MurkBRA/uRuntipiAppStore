# Nostr VPN

> Your own mesh VPN, no account, no company

Nostr VPN is a private network for your Runtipi, computers and phones. It works like Tailscale, but there's no account to create and no company running your network.

Once a device is connected, it can open your Runtipi and its apps from anywhere, using your Runtipi's private address. Only devices you approve can join, and traffic between them is encrypted.

It's powered by Nostr. Each device has its own Nostr key instead of a login, and Nostr relays help your devices find each other. Your traffic doesn't go through those relays. When two devices can't connect directly, other nodes can pass the encrypted traffic along.

To add a device:

1. Install Nostr VPN on it. There are apps for iPhone, Android, macOS, Windows and Linux.

2. Choose Join on that device and copy the join request link it shows.

3. On your Runtipi, open Nostr VPN, select Add Device, paste the link and confirm.

4. On the new device, open your Runtipi's private address in a browser. You'll find it in Nostr VPN on your Runtipi.

You can also send files between your devices, and share your Runtipi's internet connection so they can go online through your home when you're away.

Before updating or uninstalling this app, turn VPN off using the switch inside Nostr VPN and wait until it shows "VPN off". Otherwise your Runtipi may not be able to access the internet. Use a local connection to your Runtipi for these steps, and turn VPN back on after an update.

## Links
- **Upstream Version**: `v4.1.27`
- **Website**: https://github.com/mmalmi/nostr-vpn
- **Source Repository**: https://github.com/mmalmi/nostr-vpn
- **Support**: https://github.com/mmalmi/nostr-vpn/issues
