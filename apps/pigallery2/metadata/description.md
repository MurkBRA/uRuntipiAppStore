# PiGallery2

> Fast photo gallery for the folders you already have

PiGallery2 is a fast, lightweight photo gallery that shows your existing folder structure as it is. It can only read your photos, never change or delete them, so it suits a library you already keep in folders. It was built to run well on a Raspberry Pi.

- Browse your folders as albums, with thumbnails generated on the fly
- Search by keyword, date, place, person, camera and more, and save searches as albums
- Map of your geotagged photos and GPX tracks
- Faces already tagged in your photos (e.g. in digiKam or Lightroom)
- Videos with optional transcoding, live photos, HEIC and RAW (DNG, ARW)
- Share folders with a link, optionally with a password and expiry date
- Multiple users, each with their own allow and block lists of folders
- Photo frame and slideshow mode
- Extensions, e.g. the official Smart search: find photos by what they show, with an AI model that runs on your Runtipi

To get started, choose your photo folder: right-click the PiGallery2 icon on your Runtipi, open Settings > Storage > Access to your folders, and connect a folder under Photos.

Search and faces only cover folders you have already opened. To include everything at once, run the Indexing job in PiGallery2's settings (Advanced mode).

Sharing links open without a Runtipi login, but only for people who can reach your Runtipi, for example on your home network.

## Default Credentials
- **Username**: Optional during installation via `APP_ADMIN_USERNAME`. If left blank, defaults to `tipi`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `4.0.0`
- **Website**: https://bpatrik.github.io/pigallery2/
- **Source Repository**: https://github.com/bpatrik/pigallery2
- **Support**: https://github.com/bpatrik/pigallery2/discussions
