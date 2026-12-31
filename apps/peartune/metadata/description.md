# PearTune

> Your music, playable anywhere and shareable with friends

Play the music on your Runtipi from anywhere, without exposing your server to the internet.

You listen in the PearTune app on your phone. The iPhone app is on the App Store. The Android app is not on the Play Store yet: for now you install it from PearTune's GitHub releases page.

PearTune connects your phone to your Runtipi over an encrypted connection. No router setup, no account, and no copy of your library in anyone's cloud. If a mobile network blocks a direct connection, the app can pass the still-encrypted stream through a relay run by PeerLoom, which you can turn off in the app.

It reads your existing library. By default it looks in the "music" folder inside your Runtipi's Downloads folder and reads the tags itself (artist, album, track number, year and embedded cover art), so a folder is a real library, not a list of filenames. Or point it at the Navidrome or Jellyfin you already run (for Navidrome, choose Subsonic) and it uses that, with your tags and your artwork. You choose the source when you first open PearTune, and can change it later.

You decide who gets in. Every phone that pairs is a device on the dashboard, with a name it chose and a person it belongs to. Revoke a device and the music stops within a second, mid-song - not "on next login". Revoke a person and every device they hold is cut off at once. There are no passwords to share: each phone is recognised by its own key.

That is what makes sharing safe. Your library is not only for your own phones: let a friend or a family member in and they get their own place here, with their own devices, their own favourites and their own resume points. Hand out a guest pass that expires by itself, or cut someone off the moment you want to.

To get started, open PearTune from your Runtipi home screen, copy the password Runtipi shows you and use it to sign in. Follow the short setup, then scan the QR code it shows with the PearTune app.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `1.1.15`
- **Website**: https://peerloomllc.com/peartune/
- **Source Repository**: https://github.com/peerloomllc/peartune
- **Support**: https://github.com/peerloomllc/peartune/issues
