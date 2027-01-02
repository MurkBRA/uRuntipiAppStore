# ROMarr

> The *arr for games

Request a title and ROMarr searches your indexers through Prowlarr, hands the winner to your download client, verifies what arrived and files the game into your library where it can actually be played. If you run Radarr for films and Sonarr for TV, this is the missing one.

With No-Intro or Redump DAT files loaded, every download is matched by checksum and given its proper name. Collections compares a DAT with your library, shows which games of the set you have, which are missing and which are bad dumps, and requests the missing ones in one go.

Releases are scored for games rather than video: region, revision and verified dumps count, prototypes, hacks and cross-console mismatches are rejected, and every score shows its reasoning so a wrong pick is a click to correct.

ROMarr is not tied to one library. RomM, Gaseous, Retrom, GameVault, Gameyfin and Jellyfin are supported, and you can add more than one to send some platforms elsewhere. There is also a folder mode that writes a plain directory tree laid out by platform, which is what Batocera, RetroPie, ES-DE, EmuDeck, Pegasus, muOS and LaunchBox all read, with no URL and no account needed.

ROMarr finds releases through Prowlarr. For downloads, connect qBittorrent, Transmission, SABnzbd or NZBGet from the Runtipi App Store, or use ROMarr's built-in Usenet downloader. Finished games are filed into a roms folder in your Runtipi downloads storage, so they show up in the Files app.

ROMarr includes no games or BIOS files, and it is not affiliated with RomM, Gaseous or Retrom.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **prowlarr** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.32.7`
- **Website**: https://romarr.app
- **Source Repository**: https://github.com/BlizzHacker/romarr
- **Support**: https://github.com/BlizzHacker/romarr/issues
