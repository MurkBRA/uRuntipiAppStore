# Neko

> A web browser you share with friends

Neko is a web browser that several people can use at once. Everyone sees the same page live, with sound, and anyone can take the mouse and keyboard when it's their turn. Friends open it in the browser they already have, so there is nothing to install.

Use it to watch something together, plan a trip, solve a puzzle, teach a class, or show someone how a website works. Chat while you browse, and send reactions that float over the screen.

The host decides who is in control, and can mute or remove a guest or lock the room so nobody new can join.

It is handy on your own too. Pages open in Firefox on your Runtipi instead of on your computer, with uBlock Origin and SponsorBlock already installed.

To sign in, pick a display name and use the password shown in Neko's app settings. To invite guests, set a guest password in Neko's settings under Advanced → Environment variables (Runtipi 2.0 or later). Everyone shares the same browser, so guests can use any website you are signed in to. Bookmarks and sign-ins are not kept when the app updates.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## WebRTC Networking
- **LAN access**: Out of the box, Neko configures `NEKO_WEBRTC_UDPMUX=52000` (matching the single exposed `52000/udp` port) and `NEKO_WEBRTC_NAT1TO1=${INTERNAL_IP}` so WebRTC works directly on your local network.
- **Multiple clients**: No extra host ports are needed when multiple people connect simultaneously — `NEKO_WEBRTC_UDPMUX=52000` multiplexes all WebRTC clients over the same UDP port.
- **External access (WAN / domain)**: When exposing Neko over the internet, override `NEKO_WEBRTC_NAT1TO1` with your public IP address (for example, via Runtipi's user compose override) and forward UDP port `52000` to your server.

## Links
- **Upstream Version**: `3.2.0-patch.1`
- **Website**: https://neko.m1k1o.net/
- **Source Repository**: https://github.com/m1k1o/neko
- **Support**: https://github.com/m1k1o/neko/issues
