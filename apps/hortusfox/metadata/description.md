# HortusFox

> A shared plant tracker for your home and garden

HortusFox is a shared notebook for the plants in your home and garden. Give every plant a page of its own, sort your plants by room, and let everyone you live with help look after them.

Each plant's page holds its photo, species, location, light level, health and notes, along with the dates it was last watered, repotted and fertilised. Add your own details if you want to track something else. A labelled photo gallery and a log on the same page show how the plant has changed over the years.

Watered the whole balcony? Mark every plant in a location as watered, repotted or fertilised at once. The dashboard lists any plant that is wilting, sunburnt, infested or otherwise in trouble, so it doesn't get forgotten.

HortusFox is made for sharing. Give each person their own account, write down tasks with due dates, and talk things over in the built-in group chat. A calendar shows what is planned, and an inventory keeps count of your pots, soil, fertiliser and tools.

Print a QR code for a pot and scan it to open that plant's page. Plants you no longer have can move to a history instead of being deleted. You can also change the look with downloadable themes and export your plants, photos and tasks as a backup.

Local weather and identifying plants from a photo are optional. They need your own API keys from OpenWeatherMap and Pl@ntNet.

## Default Credentials
- **Username (Email)**: Optional during installation via `APP_ADMIN_EMAIL`. If left blank, defaults to `tipi@tipi.local`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `6.6`
- **Website**: https://www.hortusfox.com/
- **Source Repository**: https://github.com/danielbrendel/hortusfox-web
- **Support**: https://github.com/danielbrendel/hortusfox-web/issues
