# Questarr

> Discover, track and download your video games

Questarr does for video games what Sonarr and Radarr do for shows and films. Add the games you want by searching IGDB, syncing your Steam wishlist, or picking from RSS and xREL release feeds. Questarr checks your Torznab and Newznab indexers on a schedule and scores each release, so it picks the full game and not a demo or a patch. It can send the best one straight to your download client, or let you choose first.

You can add games before they come out. Questarr shows them in a release calendar and starts looking for them once they are released.

It also helps you get through your backlog: mark what you're playing or have finished, time your play sessions, and when you can't decide, let Backlog roulette pick tonight's game.

Questarr does not download games by itself. It needs at least one indexer (a site it searches for releases) and one download client: Transmission, qBittorrent or SABnzbd from the Runtipi App Store.

**1. Connect IGDB**

The setup page asks for an IGDB Client ID and Client Secret along with your username and password, and will not continue without them. Questarr uses them to get game details and cover art. They are free but need a Twitch account: click the question mark next to "IGDB Configuration" and follow the steps.

A setup wizard then walks you through the rest. It has buttons that open the Indexers and Downloaders pages, where you can use the values below.

**2. Add indexers**

On the Indexers page, click Add Indexer to add your Torznab or Newznab indexers. If you use Prowlarr, click Sync Prowlarr instead, enter `http://prowlarr:9696` as the Prowlarr URL and your Prowlarr API key (in Prowlarr under Settings > General), and turn on "Allow insecure LAN connection". Despite its name, this is fine here: the apps only talk to each other inside your device.

**3. Connect a download client**

On the Downloaders page, click Add Downloader, choose the type and give it a name. Type the host exactly as shown, including `http://`:

- Transmission: host `http://transmission` and port `9091`, with username and password left empty
- qBittorrent: host `http://qbittorrent` and port `8080`, with username and password left empty
- SABnzbd: host `http://sabnzbd` and port `8080`, with your SABnzbd API key (in SABnzbd under Config > General) and "Allow insecure LAN" turned on

**4. Import finished downloads (optional)**

Questarr can sort finished downloads into a library folder for you. This is off by default. Go to Settings > Import, turn on Enable Post-Processing and click Save Changes. Then open the Path Mappings tab, click Add Mapping, and enter Remote Path `/downloads` and Local Path `/data`. Imported games appear in your Runtipi's Downloads folder, in a folder per platform such as Downloads/PC.

## Links
- **Upstream Version**: `1.7.3`
- **Website**: https://github.com/Doezer/Questarr
- **Source Repository**: https://github.com/Doezer/Questarr
- **Support**: https://github.com/Doezer/Questarr/issues
