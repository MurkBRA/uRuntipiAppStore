# RustDesk Server

> A fast and reliable solution for remote access

See and control your other computers from your own computer or phone, much like TeamViewer or AnyDesk, but through a server that belongs to you.

RustDesk Server is the part that introduces your devices to each other. You control them with RustDesk's free, open-source apps for Windows, macOS, Linux, iPhone and Android. Open RustDesk Server on your Runtipi to get its address and key, then add both to the RustDesk app on each device under Settings > Network > ID/Relay Server.

- Control the screen, keyboard and mouse of a Windows, Mac or Linux computer, or an Android phone
- Send files both ways, and copy and paste between devices
- Chat, hear the other computer's sound, and switch between its displays
- Set a permanent password for computers you want to reach when nobody is there

Devices connect directly to each other whenever they can. When they can't, your Runtipi passes the session along. Sessions are end-to-end encrypted, so your Runtipi can't see your screen, keystrokes or files. There is no account to create, no device limit and no session time limit.

The <IP-DO-SERVIDOR> address works on your home network. To connect from elsewhere, install Tailscale on your Runtipi and your devices, and use your Runtipi's Tailscale address in the RustDesk apps instead. You can also use your public IP address or domain, with TCP ports 21115 to 21117 and UDP port 21116 forwarded to your Runtipi.

iPhones and iPads can control other devices, but can't be controlled themselves.

## Links
- **Upstream Version**: `1.1.16-patch.1`
- **Website**: https://rustdesk.com
- **Source Repository**: https://github.com/rustdesk/rustdesk-server
- **Support**: https://github.com/rustdesk/rustdesk/issues
