# LazyLibrarian

> Find, download and organize your ebooks, audiobooks and magazines

LazyLibrarian keeps track of the books you want and fetches them for you. Follow your favourite authors to see everything they have written, mark the ebooks and audiobooks you want, and LazyLibrarian searches your providers, sends each one to your download client and files it in your library. It can also follow magazines and comics and pick up new issues as they come out.

Setup

**1. Install a download client**

Install Transmission, qBittorrent, or SABnzbd from the Runtipi App Store. LazyLibrarian comes with their connection details pre-filled.

Turn on the client you want in LazyLibrarian's Downloaders settings. If you install SABnzbd after LazyLibrarian, restart LazyLibrarian once so it picks up SABnzbd's API key.

**2. Add providers**

Add providers in LazyLibrarian so it can search for releases. To use Prowlarr, add its Torznab or Newznab feed URLs as providers in LazyLibrarian.

**Where files are stored**

LazyLibrarian organizes your library inside Runtipi's shared Downloads folder:

- Ebooks: `Downloads/books`
- Audiobooks: `Downloads/audiobooks`
- Magazines: `Downloads/magazines`
- Comics: `Downloads/comics`

Completed downloads are read from `Downloads/complete`. Audiobookshelf on Runtipi reads the same audiobooks folder, so finished audiobooks show up there too.

**Access and security**

LazyLibrarian is protected by Runtipi authentication. If you expose it outside Runtipi's protected app proxy, enable LazyLibrarian's own authentication in its Interface settings.

## Links
- **Upstream Version**: `0079ba73`
- **Website**: https://lazylibrarian.gitlab.io/
- **Source Repository**: https://gitlab.com/LazyLibrarian/LazyLibrarian
- **Support**: https://gitlab.com/LazyLibrarian/LazyLibrarian/-/issues
