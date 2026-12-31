# Wanderer

> Keep your hiking and biking trails on a map of your own

Wanderer is a home for your hikes, walks and bike rides. Every trail gets its own page with a map, an elevation profile, photos, waypoints and notes.

To let people without your Runtipi password open your share links, right-click Wanderer on your Runtipi home screen, open Settings and turn off "Require Runtipi login". Anyone who can reach the app's address can then also create an account.

Add a trail from a GPX, FIT, TCX or KML file, or draw one on the map and let it follow real paths and roads. Mark huts, lakes and viewpoints along the way, and log each time you go in the summit book.

Find your next trip by searching, or filter by activity, difficulty, distance, elevation and place. Group trails into lists, see your totals in statistics, and switch between street, topographic, hiking and cycling maps.

Share a trail with other people or with a link, print it as a PDF map, or export everything as GPX or GeoJSON.

Map tiles, route drawing and place search use online services, so they need an internet connection.

## Default Credentials
- **Username**: Optional during installation via `UPLOAD_USER`. If left blank, defaults to `tipi`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `0.21.2`
- **Website**: https://wanderer.to/
- **Source Repository**: https://github.com/Flomp/wanderer
- **Support**: https://github.com/Flomp/wanderer/issues
