# ROMarr

> The *arr for games

Request a title and ROMarr searches your indexers through Prowlarr, hands the winner to your download client, verifies what arrived and files the game into your library where it can actually be played. If you run Radarr for films and Sonarr for TV, this is the missing one.

ROMarr is not tied to one library. RomM, Gaseous and Retrom are all supported and chosen with a single setting. There is also a folder mode that writes a plain directory tree laid out by platform, which is what Batocera, RetroPie, ES-DE, EmuDeck, Pegasus, muOS and LaunchBox all read, with no URL and no account needed.

Releases are scored for games rather than video: region, revision and verified No-Intro and Redump dumps count, prototypes, hacks and cross-console mismatches are rejected, and every score shows its reasoning so a wrong pick is a click to correct.

🛠️ SETUP INSTRUCTIONS

ROMarr needs a Prowlarr instance and at least one download client (qBittorrent, Transmission, SABnzbd or NZBGet). Install them from the Runtipi App Store first, then open ROMarr, sign in with the password shown in Runtipi and fill in the Settings page.

Finished games are filed into the "roms" folder inside your Downloads storage, so they show up in the Files app and over the network.

⚠️ ROMarr includes no games or BIOS files. It is not affiliated with RomM, Gaseous or Retrom.

## Default Credentials
- **Password**: Generated automatically via the `APP_PASSWORD` field in your Runtipi app configuration.

## Inter-App Connections

This package integrates with **prowlarr** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.24.0`
- **Website**: https://romarr.app
- **Source Repository**: https://github.com/BlizzHacker/romarr
- **Support**: https://github.com/BlizzHacker/romarr/issues
