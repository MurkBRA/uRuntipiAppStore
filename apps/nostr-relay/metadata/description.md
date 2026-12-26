# Nostr Relay

> Back up everything you post on Nostr

Nostr is a social network that no single company runs. Your posts live on servers called relays, and public relays can shut down, block you or delete old posts. Nostr Relay is a relay of your own, so there's always a copy at home.

Save new posts: add your Relay URL to a Nostr app such as Damus or Amethyst, then keep posting as usual.

Bring back old posts: tap the globe icon and enter your public Nostr ID (your npub or NIP-05 address). Nostr Relay copies what you've already posted from public relays, and keeps collecting new posts from them in case your app can't reach your relay.

See it all in one place: your total posts, reactions, reposts and encrypted DMs, and a list of the latest ones. Two widgets put your newest activity on your Runtipi home screen.

Photos and videos in your posts are saved as links, not as files.

To stay connected away from home, install Tailscale on your Runtipi and your phone, turn on MagicDNS, and use ws://Runtipi:4848 as your Relay URL.

Powered by the open source nostr-rs-relay project. Supports NIPs 1, 2, 9, 11, 12, 15, 16, 20, 22, 33 and 40.

## Links
- **Upstream Version**: `1.2.1-patch.1`
- **Website**: https://umbrel.com
- **Source Repository**: https://github.com/getumbrel/umbrel-nostr-relay
- **Support**: https://community.getumbrel.com
