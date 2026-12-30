# NetBird

> Reach your Runtipi from anywhere on a private network

NetBird puts your Runtipi, phone, laptop and other devices on one private network, so you can open Runtipi and your apps from anywhere as if you were at home. There are no ports to open on your router, and nothing is put on the public internet.

Devices connect to each other with WireGuard encryption, directly whenever possible. When a direct connection can't be made, traffic goes through a relay and stays encrypted.

What you can do with it:
- Open your Runtipi at http://umbrel.netbird.cloud from any device on your network
- Invite family and choose which devices and ports each group can reach
- Reach devices at home that can't run NetBird, such as a printer or NAS, through your Runtipi
- Use your Runtipi as an exit node, so your phone or laptop browses through your home connection

To get started, open this app, follow the activation link and sign in to NetBird. Then install NetBird on your phone or laptop and sign in with the same account. If the link has expired, restart the app to get a new one.

Good to know: this app is the NetBird client. You manage devices and access rules at https://app.netbird.io, and NetBird's service coordinates the connections. The free plan covers up to 5 users and 100 devices.

NetBird signs devices out after 24 hours by default. To keep your Runtipi connected, open it under Peers in the NetBird dashboard and turn off Session Expiration.

A new NetBird network lets all of your devices reach each other. If you invite other people, replace the default rule first so they only reach what you choose.

## Links
- **Upstream Version**: `0.86.0`
- **Website**: https://netbird.io/
- **Source Repository**: https://github.com/netbirdio/netbird
- **Support**: https://github.com/netbirdio/netbird/issues
