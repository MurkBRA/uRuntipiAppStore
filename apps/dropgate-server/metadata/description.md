# Dropgate Server

> Encrypted file sharing with single-use links

Dropgate Server lets you send files from your own server instead of a file sharing website. Drop them in, get a link or QR code, and the other person downloads them in their browser. They don't need an app or an account.

There are two ways to send:
  - **Standard:** your Runtipi holds the files until they are downloaded. They are encrypted in your browser first, and the key is part of the link, so your Runtipi only stores scrambled data.
  - **Direct Transfer:** the files go from your browser to theirs and are never stored on your Runtipi. Share a short code, link or QR code, and keep the page open until it finishes.


Uploads can be up to 100 MB in total. Anything bigger switches to Direct Transfer by itself.


  - Links work for one download and expire after 24 hours at most
  - Send several files under one link, to download one by one or as a ZIP
  - The other person sees the file name, size and encryption before they download
  - No analytics or tracking


The upload page and the links open without your Runtipi password, for anyone who can reach your Runtipi. To send to people outside your home, make Dropgate reachable to them first, for example with the Cloudflare Tunnel app.

## Links
- **Upstream Version**: `3.0.14`
- **Website**: https://diamonddigital.dev/projects/dropgate
- **Source Repository**: https://github.com/diamonddigitaldev/Dropgate
- **Support**: https://github.com/diamonddigitaldev/Dropgate/issues
