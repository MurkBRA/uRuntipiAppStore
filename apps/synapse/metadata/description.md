# Synapse

> Your own private Matrix chat server

Synapse turns your Runtipi into a private chat server for your family, friends or team. Everyone gets an account with a username and password, no phone number needed. Messages, photos and files are kept on your Runtipi.

Synapse is the server behind the chats, so you'll also need a chat app. It uses Matrix, an open standard that many apps support, and people using different apps can still chat with each other. Element, Cinny and FluffyChat are good places to start, and there are more at https://matrix.org/ecosystem/clients/

Getting started

1. Install Element from the Runtipi App Store and open it at https://<IP-DO-SERVIDOR>:8088
2. Choose "Create account" and change the server from matrix.org to https://<IP-DO-SERVIDOR>:20060
3. Pick a username and password. Everyone else can create their account the same way.
4. To use another chat app, sign in there with the same username and password, and use http://<IP-DO-SERVIDOR>:20060 as the server.

To chat away from home, install Tailscale on your Runtipi and on your devices, then use http://runtipi:20060 as the server.

Good to know

- You can chat with everyone who has an account on your Runtipi, but not with people on matrix.org or other Matrix servers.
- Anyone who can reach your Runtipi can create an account.
- Private chats started in Element are end-to-end encrypted. Save the recovery key it gives you: without it, you could lose access to your encrypted messages.
- Files can be up to 50 MB each.
- Voice and video calls need extra setup.

## Links
- **Upstream Version**: `1.167.1`
- **Website**: https://element-hq.github.io/synapse/latest/
- **Source Repository**: https://github.com/element-hq/synapse
- **Support**: https://github.com/element-hq/synapse/issues
