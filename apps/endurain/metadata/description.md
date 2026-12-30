# Endurain

> Private fitness tracking for every run, ride and swim

Endurain keeps your training history on your own server. Upload activity files or sync them from Garmin Connect and Strava, then see every run, ride, swim and workout in one place, with no ads and no subscription.

What you can do:
- **Relive every activity** - See the route on a map with charts for pace, heart rate, power, cadence and elevation, plus laps, photos and notes
- **See the bigger picture** - Set goals, compare weeks, months and years, and view all your routes on one heatmap
- **Track gear wear** - Log the distance on your bikes and shoes, set an expected life for parts like chains, tires and brake pads, and see how worn each one is
- **Follow your health** - Log sleep, resting heart rate, weight, steps, water and fasting next to your training
- **Share on your terms** - Activities are private by default. Create accounts for friends and family, follow each other, and like and comment on activities
- **Bring your history** - Import FIT, GPX, TCX and GZ files one at a time or in bulk, or start from a Garmin or Strava export

Good to know:
- Garmin sync uses an unofficial connection that Garmin could change at any time
- Strava sync needs your own Strava API app and a public HTTPS address for Endurain. You can import a Strava export without either

## Default Credentials
- **Initial Setup**: On fresh installs (v0.21+), Endurain prints a one-time `setup_token` in the container console/logs on first launch (`docker logs endurain` or check the Runtipi logs viewer) to complete onboarding and create your administrator account (recommended username: `admin`).
- **Existing Installations**: Accounts and passwords from earlier versions remain unchanged.
- **Session Secret Key**: Configured automatically via the `APP_SECRET_KEY` field in your Runtipi app configuration.

## Links
- **Upstream Version**: `0.22.4`
- **Website**: https://docs.endurain.com/
- **Source Repository**: https://github.com/endurain-project/endurain
- **Support**: https://github.com/endurain-project/endurain/issues
