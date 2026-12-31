# AdventureLog

> Self-hostable travel tracker and trip planner

AdventureLog is a travel log and trip planner in one. Pin the places you've been and the places you want to go, and see your whole world on one map.

Log your travels
- Save places with photos, notes, ratings, dates and tags
- See your countries, regions and cities add up as you go
- Import activities from GPX, FIT, TCX, KML or KMZ files

Plan the next trip
- Build an itinerary day by day, with places, transport, lodging, notes and checklists
- Follow the route of the whole trip on a map
- Invite friends and family to edit or just view, or send them a guest link

Share the story
- Turn a finished trip into a travel story anyone with the link can read
- Costs, bookings and exact addresses stay hidden unless you choose to show them
- Download a printable Trip Book

AdventureLog can also pick photos straight from your Immich library.

## Default Credentials
- **Username**: Optional during installation via `DJANGO_ADMIN_USERNAME`. If left blank, defaults to `tipi`.
- **Email**: Optional during installation via `DJANGO_ADMIN_EMAIL`. If left blank, defaults to `tipi@tipi.local`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `v0.14.0`
- **Website**: https://adventurelog.app/
- **Source Repository**: https://github.com/seanmorley15/AdventureLog
- **Support**: https://github.com/seanmorley15/AdventureLog/issues
