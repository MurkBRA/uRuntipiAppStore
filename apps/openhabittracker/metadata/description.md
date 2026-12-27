# OpenHabitTracker

> Take notes, plan tasks and track habits

OpenHabitTracker is a free, ad-free, open source app for Markdown notes, tasks and habits - with no third-party account and no telemetry. This app is the self-hosted sync server: native OpenHabitTracker apps for Windows, Linux, Android, iOS and macOS log into it and keep all devices in sync, with all data on your Runtipi.

Habits work without streak guilt: instead of a streak that resets to zero, each habit shows how overdue it is compared to your desired interval. Streaks exist as opt-in extra information, off by default.

- Markdown notes with categories, priorities and colors
- Tasks with checklists and time tracking
- Habits with flexible intervals, statistics and calendar backfill
- Advanced search, filter and sort
- Import your notes from Google Keep
- Data export and import: JSON, YAML, TSV, Markdown
- REST API with OpenAPI UI at /scalar/v1
- 26 themes with dark and light modes, localized to 20 languages

## Default Credentials
- **Username**: Configured via `AppSettings__UserName` in your Runtipi app settings (default: `admin`).
- **Email**: Configured via `AppSettings__Email` in your Runtipi app settings (default: `admin@tipi.local`).
- **Password**: Defined during installation via the `APP_PASSWORD` field in your Runtipi app settings.
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `1.2.6`
- **Website**: https://openhabittracker.net
- **Source Repository**: https://github.com/Jinjinov/OpenHabitTracker
- **Support**: https://github.com/Jinjinov/OpenHabitTracker/issues
