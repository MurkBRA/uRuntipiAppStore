# Ente Photos

> Automatic backup for your photos and videos

Ente Photos automatically backs up the photos and videos on your phone and computer, and lets you browse them, organize them into albums and share them with your household. Everything is encrypted on your device before it is stored, and search and face recognition run in Ente's apps on your own devices. There is no storage limit other than the free space on your Runtipi.

**Getting started**

Open the app and sign up with any email address ending in **@Runtipi.local**, such as you@Runtipi.local. It doesn't need to be a real address. Whenever Ente asks for a verification code, enter **123456**. The code is the same for everyone, so your password is the only thing protecting your account: choose a strong one.

Ente then shows you a recovery key. Save it somewhere safe. If you forget your password, this key is the only way to get your photos back.

**Phone and desktop apps**

Install the Ente Photos app on your phone or computer. On its first screen, tap or click 7 times to open the server settings, enter **http://<IP-DO-SERVIDOR>:4281**, then sign in with your account. Your device needs to be on the same network as your Runtipi.

If a device can't connect, which happens on some Android phones, open Ente Photos' app settings in Runtipi → Advanced → Environment variables and set `SERVER_ADDRESS` to your Runtipi's IP address, such as 192.168.1.50. Then use that address in the apps, such as http://192.168.1.50:4281.

**Turn off sign-ups**

Until you do, anyone on your network can create an account. Once everyone in your household has one, set `ENTE_INTERNAL_DISABLE_REGISTRATION` to true in the same settings.

**Good to know**

- Backups and shared album links only work on your home network. To use Ente away from home, connect your Runtipi and every device to Tailscale, and set `SERVER_ADDRESS` to your Runtipi's Tailscale IP address.
- To sign up with real email addresses, fill in the settings that start with `ENTE_SMTP` with your email provider's details.

## Links
- **Upstream Version**: `b8e87d0`
- **Website**: https://ente.com
- **Source Repository**: https://github.com/ente/ente
- **Support**: https://github.com/ente/ente/discussions
