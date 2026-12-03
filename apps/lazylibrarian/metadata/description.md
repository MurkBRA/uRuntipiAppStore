# LazyLibrarian

> Manage and automate your digital reading library

LazyLibrarian is a self-hosted collection manager for ebooks, audiobooks, magazines, and comics. Follow authors, track wanted titles, search for releases, and organize your digital reading library.

🛠️ SETUP INSTRUCTIONS

**1. Install a download client**

Install Transmission, qBittorrent, or SABnzbd from the Runtipi App Store. LazyLibrarian comes with their connection details pre-filled.

If you have one torrent client installed, it is selected automatically. If you have both Transmission and qBittorrent installed, choose your preferred client in LazyLibrarian's Downloaders settings.

**2. Add providers**

Add providers in LazyLibrarian so it can search for releases. To use Prowlarr, add its Torznab or Newznab feed URLs as providers in LazyLibrarian.

**Where files are stored**

LazyLibrarian organizes your library inside Runtipi's shared Downloads folder:

- Ebooks: `Downloads/books`
- Audiobooks: `Downloads/audiobooks`
- Magazines: `Downloads/magazines`
- Comics: `Downloads/comics`

Completed downloads are read from `Downloads/complete`.

**Access and security**

LazyLibrarian is protected by Runtipi authentication. If you expose it outside Runtipi's protected app proxy, enable LazyLibrarian's own authentication in its Interface settings.

## Links
- **Upstream Version**: `c537b374`
- **Website**: https://lazylibrarian.gitlab.io/
- **Source Repository**: https://gitlab.com/LazyLibrarian/LazyLibrarian
- **Support**: https://gitlab.com/LazyLibrarian/LazyLibrarian/-/issues
