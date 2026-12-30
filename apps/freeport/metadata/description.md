# Freeport

> A peer-to-peer marketplace for rides, services and goods

Freeport is a peer-to-peer marketplace for rides, services and goods. Post what you need or what you offer, set your own price and deal directly with people in your area. Freeport takes no commission, and you pay each other directly, in cash or by instant transfer.

Neighbors answer a request with offers you can accept, counter or decline. Once a deal is agreed you can chat and call each other, and both sides sign a receipt, so every reputation is built on deals that really happened.

Your Runtipi serves the Freeport web app to any browser on your network. It also runs a Nostr relay on port 1989 that other Freeport users and Nostr clients can add. The relay keeps events in memory only and clears them when the app restarts, so use it alongside public relays.

Freeport on Runtipi can also send push notifications for new matching posts and direct messages, and it offers a read-only MCP endpoint at http://<IP-DO-SERVIDOR>:1988/mcp that lets AI agents search Freeport's requests, offers, reputation and profiles.

By default the web app connects to Freeport's public relays and hosted notification service, so it works right away.

Privacy: analytics and crash reporting are off by default and can be turned on in Settings > About. If location access is off, the app looks up your approximate region once from your IP address (via ipwho.is or ipapi.co), and area names come from OpenStreetMap's Nominatim.

## Links
- **Upstream Version**: `0.7.1`
- **Website**: https://freeport.network
- **Source Repository**: https://github.com/ptrinh/freeport
- **Support**: https://github.com/ptrinh/freeport/issues
