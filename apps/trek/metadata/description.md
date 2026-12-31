# TREK

> Plan trips together, from itinerary to budget

TREK is a travel planner that keeps your whole trip in one place: the day-by-day itinerary, an interactive map, bookings, shared costs, packing lists, and a travel journal. Everyone you invite works on the same plan in real time, so there's no more juggling spreadsheets, screenshots, and group chats.

On first launch, sign in with the username and password shown by Runtipi. TREK will then ask you to choose a new password. From then on only your new password works, so keep it safe.

TREK has its own login page, which is not behind your Runtipi login. Anyone who can open TREK's address can create their own account there, but they can't see your trips unless you invite them. To choose who gets an account, turn off Password Registration under Admin → Settings → Authentication Methods in TREK and send invite links from Admin → Users instead.

- Day-by-day itineraries with drag-and-drop, times, notes, and automatic route sorting
- Interactive map with place search, weather forecasts, and imports from Google Maps, GPX, and KML
- Tours for planning hikes, bike rides, runs, paddling trips, and ski days, with an elevation profile for each route
- Bookings for flights, trains, hotels, restaurants, and tours, with confirmation codes and import from booking emails, PDFs, and wallet passes
- Shared budget with expense splitting, multiple currencies, and settle-up suggestions
- Packing lists and to-dos with templates, assignees, and reminders
- Real-time collaboration with roles and permissions, invite links, public sharing, and a group chat with polls
- Journey for a photo journal of your travels, Atlas for mapping the countries you've visited, and Vacay for planning time off around public holidays
- PDF and calendar export, an installable mobile web app that works offline, and more than 20 languages
- Two-factor authentication, plus passkeys and single sign-on if you set them up in the admin settings

Place search, address search and route calculation are answered by online services run by the TREK project, so what you search for and the locations involved are sent to their servers. On Runtipi 2 you can use public OpenStreetMap services instead: open TREK's app settings in Runtipi → Advanced → Environment variables, then set TREK_SERVICES to off and TREK_PLACES_ENABLED to false.

## Default Credentials
- **Username (Email)**: Optional during installation via `ADMIN_EMAIL`. If left blank, defaults to `tipi@tipi.local`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `5.3.1`
- **Website**: https://liketrek.com
- **Source Repository**: https://github.com/liketrek/TREK
- **Support**: https://github.com/liketrek/TREK/issues
