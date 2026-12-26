# Reaparr

> Download movies, shows, music and photos from Plex servers

Reaparr downloads movies, TV shows, music, photos and other videos from any Plex server you can access with your Plex account, such as one a friend shares with you, so you can keep your own copy on your Runtipi. Browse each server's libraries in one place, choose a whole show, a season or single episodes, and Reaparr downloads them in the background and sorts them into folders. It can also compare a server's library with your own Plex server, to show what you don't have yet and where a better quality copy is available.

**Getting started**

During setup, Reaparr asks you to replace the default login with your own username and password, and to sign in with your Plex account so it can find your servers.

**Where your media is saved**

Movies are saved to Downloads/movies, TV shows to Downloads/shows, music to Downloads/music, photos to Downloads/photos and other videos to Downloads/videos on your Runtipi, where apps like Plex and Jellyfin can find them. Downloads that are still in progress are kept in Downloads/reaparr. You can change these folders in Reaparr under Settings > Paths.

**Sonarr and Radarr (optional)**

If you use Sonarr or Radarr, they can search for and download media through Reaparr. For Sonarr or Radarr on the same Runtipi, first enter `http://reaparr:7000` as the Reverse Proxy URL in Reaparr under Settings > Advanced > Network & Reverse Proxy. Then add each one under Settings > Integrations with its address, `http://sonarr:8989` or `http://radarr:7878`, and its API key, found in Sonarr or Radarr under Settings > General. Reaparr sets up the rest for you.

## Default Credentials
- **Username**: `ReaparrRocks`
- **Password**: `R€Aℙℙ@rr69`

## Links
- **Upstream Version**: `1.0.0`
- **Website**: https://www.reaparr.rocks/
- **Source Repository**: https://github.com/Reaparr/Reaparr
- **Support**: https://discord.com/invite/Qa3BtxN77g
