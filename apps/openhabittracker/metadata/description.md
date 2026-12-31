# OpenHabitTracker

> Take notes, plan tasks and track habits

OpenHabitTracker is a free, ad-free, open source app for Markdown notes, tasks and habits, with no third-party account and no telemetry. On your Runtipi it is the full web app, ready to use in any browser, and also the sync server: the native OpenHabitTracker apps for Windows, Linux, Android, iOS and macOS log into it and keep all your devices in sync, with all data on your Runtipi.

Habits work without streak guilt: instead of a streak that resets to zero, each habit shows how overdue it is compared to the interval you chose. Streaks exist as opt-in extra information, off by default.

- Markdown notes with categories, priorities and colors
- Tasks with checklists, planned dates and a timer
- Habits on flexible schedules: every few days, on chosen weekdays, on days of the month or in months of the year
- Habit statistics and charts, with calendar backfill
- Advanced search, filter and sort
- Import from Google Keep, Loop Habit Tracker, HabitNow, Habitica and Habitify
- Data export and import: JSON, YAML, TSV, Markdown
- REST API with OpenAPI UI at /scalar/v1
- 26 themes with dark and light modes, localized to 20 languages

## Default Credentials
- **Username**: Optional during installation via `AppSettings__UserName`. If left blank, defaults to `tipi`.
- **Email**: Optional during installation via `AppSettings__Email`. If left blank, defaults to `tipi@tipi.local`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `1.2.7-patch.1`
- **Website**: https://openhabittracker.net
- **Source Repository**: https://github.com/Jinjinov/OpenHabitTracker
- **Support**: https://github.com/Jinjinov/OpenHabitTracker/issues
