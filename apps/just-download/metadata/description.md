# Just. Download.

> Search and download torrents from one page

Just. Download. is a torrent search box. Type a name and it searches every torrent source you've added, then lists what it finds with the size and the number of seeders and peers. Press Download, and Transmission saves it to your Runtipi. You can follow the progress on the same page.

It's a simpler choice than Sonarr or Radarr when you just want to find something and download it. There's no library to set up and there are no rules to learn.

To set it up with Jackett:

1. Install Jackett from the Runtipi App Store and add the torrent sites you want to search.

2. In Just. Download., press Configure, then Add.

3. Paste this as the Torznab URL, including the last slash: http://jackett:9117/api/v2.0/indexers/all/results/torznab/

4. Paste the API key shown at the top of Jackett's page, then press Save.

Transmission is already connected.

## Inter-App Connections

This package integrates with **transmission** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.0.9-patch.1`
- **Website**: https://codeberg.org/highghlow/just-download
- **Source Repository**: https://codeberg.org/highghlow/just-download/
- **Support**: https://codeberg.org/highghlow/just-download/issues
