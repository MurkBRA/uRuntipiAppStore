# Element

> Private Matrix chat for family, friends and teams

Element is a chat app and Matrix client for groups and one-to-one conversations. Use it with the Synapse app on your Runtipi, and your family, friends or team get a private place to talk, with every message and photo kept on your Runtipi. You can also sign in with an account from any other Matrix server, such as matrix.org.

What you can do

- Sort your rooms into spaces, such as one for family and one for work.
- Keep side topics tidy with threads, and settle plans with polls.
- Send photos and voice messages, react with emoji and pin what matters.
- Keep private chats private. Direct messages and new private rooms are end-to-end encrypted, so only the people in them can read the messages.
- Compare seven emoji with someone to check it's really them.

Getting started

1. Install Synapse from the Runtipi App Store. It's the server that stores your accounts and messages.
2. Open Element from your Runtipi home screen, or at https://<IP-DO-SERVIDOR>:25597
3. Choose "Create account" and change the server from matrix.org to https://<IP-DO-SERVIDOR>:8008
4. Pick a username and password. Everyone else can create their account the same way.

Your browser may show a security warning, because your Runtipi makes its own certificate. If it does, open both addresses once and continue.

Good to know

- Save the recovery key Element gives you. Without it, you could lose access to your encrypted messages.
- People with an account on your Runtipi can chat with each other, but not with people on matrix.org or other Matrix servers.
- On a phone, use a Matrix app such as FluffyChat. Sign in with the same username and password, and use http://<IP-DO-SERVIDOR>:8008 as the server. Away from home, install Tailscale on your Runtipi and your phone, then use http://runtipi:8008
- Voice and video calls need extra setup.

## Links
- **Upstream Version**: `1.12.38-patch.1`
- **Website**: https://element.io
- **Source Repository**: https://github.com/element-hq/element-web
- **Support**: https://matrix.to/#/#element-web:matrix.org
