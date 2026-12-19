# Questarr

> Discover, track and download your video games

Questarr is a video game manager inspired by the *Arr apps (Sonarr, Radarr, Prowlarr). Track your collection, discover new releases through IGDB, RSS feeds and xREL, sync your Steam wishlist, search your Torznab and Newznab indexers, and send releases straight to your download client.

🛠️ SETUP INSTRUCTIONS

Questarr does not download games by itself. It needs at least one indexer (a site it searches for releases) and one download client: Transmission, qBittorrent or SABnzbd from the Runtipi App Store.

**1. Create your account**

The setup page asks for a username and password, plus an IGDB Client ID and Client Secret, and will not continue without them. Questarr uses them to get game details and cover art. They are free but need a Twitch account: click the question mark next to "IGDB Configuration" and follow the steps.

A setup wizard then walks you through the rest. It has buttons that open the Indexers and Downloaders pages, where you can use the values below.

**2. Add indexers**

On the Indexers page, click Add Indexer to add your Torznab or Newznab indexers. If you use Prowlarr, click Sync Prowlarr instead, enter `http://prowlarr:9696` as the Prowlarr URL and your Prowlarr API key (in Prowlarr under Settings > General), and turn on "Allow insecure LAN connection". Despite its name, this is fine here: the apps only talk to each other inside your device.

**3. Connect a download client**

On the Downloaders page, click Add Downloader, choose the type and give it a name. Type the host exactly as shown, including `http://`:

- Transmission: host `http://transmission` and port `9091`, with username and password left empty
- qBittorrent: host `http://qbittorrent` and port `8080`, with username and password left empty
- SABnzbd: host `http://sabnzbd` and port `8080`, with your SABnzbd API key (in SABnzbd under Config > General) and "Allow insecure LAN" turned on

**4. Import finished downloads (optional)**

Questarr can sort finished downloads into a library folder for you. This is off by default. Go to Settings > Import, turn on Enable Post-Processing and click Save Changes. Then open the Path Mappings tab, click Add Mapping, and enter Remote Path `/downloads` and Local Path `/data`. Imported games appear in your Downloads folder in the Files app, in a folder per platform such as Downloads/PC.

## Links
- **Upstream Version**: `1.7.1`
- **Website**: https://github.com/Doezer/Questarr
- **Source Repository**: https://github.com/Doezer/Questarr
- **Support**: https://github.com/Doezer/Questarr/issues
