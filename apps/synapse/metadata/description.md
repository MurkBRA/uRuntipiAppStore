# Synapse

> Matrix homeserver

Synapse is an open source Matrix homeserver implementation, written and maintained by Element. Matrix is the open standard for secure and interoperable real time communications.

ℹ️ Good to know

Synapse on Runtipi is a private chat server for you and the people you invite, such as family, friends or a team. Everyone creates an account on your Runtipi and chats with the other accounts on it. It doesn't connect to other Matrix servers, so you can't chat with people on matrix.org or join public rooms hosted elsewhere.

💡 How It Works

To chat using Matrix, you'll need a client. You can find a list of popular clients here: https://matrix.org/ecosystem/clients/

In Matrix, each user operates one or more Matrix clients, which connect to a Matrix homeserver. The homeserver stores all personal chat history and user account information, similar to how a mail client connects to an IMAP/SMTP server. Like email, you can either run your own Matrix homeserver to control and own your communications and history, or use a hosted server (e.g., matrix.org). Matrix has no single point of control or mandatory service provider, unlike WhatsApp, Facebook, Hangouts, etc.

🛠️ Connecting a Client

To get started, install the "Element" app on your Runtipi, or install any other Matrix client on a device of your choice. When you register or login through the client, you will need to change the address of the homeserver you are logging into from the default matrix.org to http://<IP-DO-SERVIDOR>:20060 for local access. 

For seamless connection even when your client isn't connected to the same network as your Runtipi, simply install the "Tailscale" app on your Runtipi and your client device, and use http://runtipi:20060 as the address of your server.

## Links
- **Upstream Version**: `1.167.0-patch.1`
- **Website**: https://element-hq.github.io/synapse/latest/
- **Source Repository**: https://github.com/element-hq/synapse
- **Support**: https://github.com/element-hq/synapse/issues
