# ErsatzTV Legacy

> Build your own live TV channels

ErsatzTV Legacy turns your movies, shows and music videos into live TV channels that play around the clock. Turn on the TV, pick a channel and watch whatever is on.

Add media from your Runtipi folders, or connect Plex, Jellyfin or Emby. Then program each channel like a real station: set what plays and when, slip in commercials and bumpers between shows, and put your channel's logo in the corner of the screen.

Watch in Plex, Jellyfin, Kodi, TiviMate, Channels or any other IPTV player, with a full TV guide.

To connect a player, use these addresses:
- Channels (M3U): http://<IP-DO-SERVIDOR>:8409/iptv/channels.m3u
- TV guide (XMLTV): http://<IP-DO-SERVIDOR>:8409/iptv/xmltv.xml
- Plex: add <IP-DO-SERVIDOR>:8409 as an HDHomeRun tuner. Live TV in Plex needs a Plex Pass.

If a player can't reach <IP-DO-SERVIDOR>, use your Runtipi's IP address instead.

To add media from your Runtipi, go to Media Sources > Local in ErsatzTV and pick a folder inside /media.

If your device has a supported GPU, you can turn on hardware acceleration in the FFmpeg profile your channels use.

## Links
- **Upstream Version**: `26.17.0`
- **Website**: https://ersatztv.org
- **Source Repository**: https://github.com/ErsatzTV/legacy
- **Support**: https://discuss.ersatztv.org
