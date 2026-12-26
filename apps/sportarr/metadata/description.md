# Sportarr

> Sports event manager for Usenet and BitTorrent

Sportarr is an event manager for sports fans. It monitors the leagues and events you follow, grabs broadcasts through your Usenet and BitTorrent download clients, then sorts and renames them into a clean season/episode layout that Plex, Emby, Jellyfin and Kodi understand. Quality profiles, a calendar of upcoming events, automatic upgrades and DVR-style IPTV recording are built in.

Follow a whole league or only your teams, and pick just the parts you want, such as a fight night's main card or a race weekend's qualifying and race.

**Setup**

**1. Connect a download client**

Install Transmission, qBittorrent, or SABnzbd from the Runtipi App Store, then add it under Settings > Download Clients in Sportarr. Use host `transmission` and port `9091` for Transmission, `qbittorrent` and port `8080` for qBittorrent, or `sabnzbd` and port `8080` with your SABnzbd API key.

**2. Add a root folder**

Create a `sports` folder in Downloads using the Files app, then add `/downloads/sports` as a root folder in Sportarr.

**3. Add indexers**

Add indexers directly within Sportarr, or install Prowlarr from the Runtipi App Store to manage them across apps. In Prowlarr, add Sportarr as a Sonarr app with Prowlarr Server `http://prowlarr:9696`, Sonarr Server `http://sportarr:1867`, and Sportarr's API key.

**Usage data**

Sportarr sends anonymous usage data to sportarr.net by default to improve its shared sports metadata. You can turn this off under Settings > General.

## Links
- **Upstream Version**: `4.1.17.1127`
- **Website**: https://sportarr.net
- **Source Repository**: https://github.com/Sportarr/Sportarr
- **Support**: https://github.com/Sportarr/Sportarr/issues
