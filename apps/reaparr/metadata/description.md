# Reaparr

> Download movies and shows from Plex servers

Reaparr downloads movies and TV shows from any Plex server you can access with your Plex account, such as one a friend shares with you, so you can keep a copy on your Runtipi. Browse each server's libraries in one place, choose what you want, and Reaparr downloads it in the background and sorts it into folders.

**Getting started**

Sign in to Reaparr with the default username and password shown by Runtipi. The setup then asks you to choose your own username and password (at least 8 characters each), and to enter your Plex username and password so Reaparr can find your servers.

**Where your media is saved**

Movies are saved to Downloads/movies and TV shows to Downloads/shows on your Runtipi, where apps like Plex and Jellyfin can find them. Downloads that are still in progress are kept in Downloads/reaparr. You can change these folders in Reaparr under Settings > Paths.

**Sonarr and Radarr (optional)**

If you use Sonarr or Radarr, they can search for and download media through Reaparr. For Sonarr or Radarr on the same Runtipi, first enter `http://reaparr:7000` as the Reverse Proxy URL in Reaparr under Settings > Advanced. Then add each one under Settings > Integrations with its address, `http://sonarr:8989` or `http://radarr:7878`, and its API key, found in Sonarr or Radarr under Settings > General. Reaparr sets up the rest for you.

## Default Credentials
- **Username**: `ReaparrRocks`
- **Password**: `R€Aℙℙ@rr69`

## Links
- **Upstream Version**: `0.40.0`
- **Website**: https://www.reaparr.rocks/
- **Source Repository**: https://github.com/Reaparr/Reaparr
- **Support**: https://discord.com/invite/Qa3BtxN77g
