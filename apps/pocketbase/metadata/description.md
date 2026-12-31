# PocketBase

> Open source backend for your next web or mobile app

PocketBase gives the app you're building everything it needs behind the scenes: a database, user sign-in, file storage and a ready-made API. It's all one small program with one dashboard, so there is very little to set up or look after.

Create collections in the dashboard and choose their fields, from text, numbers and dates to photos, map locations and links between records. Every collection gets its own API right away, with sample code for JavaScript and Dart, and your app can subscribe to changes as they happen.

People can sign in to your app with an email and password, a one-time code, or providers such as Google, Apple, GitHub and Microsoft. Rules on each collection decide who can view, add, edit or delete its records.

Files are kept on your Runtipi or in S3 storage, with image thumbnails made on the fly. The dashboard also has scheduled backups, request logs and an SQL console. When you need more, add your own routes and scheduled jobs in JavaScript, or host your app's website from the same address.

PocketBase is a tool for developers. It hasn't reached version 1.0 yet, so read the release notes before you update an app that people rely on.

## Default Credentials
- **Username (Email)**: Optional during installation via `PB_ADMIN_EMAIL`. If left blank, defaults to `tipi@tipi.local`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `0.40.6-patch.1`
- **Website**: https://pocketbase.io/
- **Source Repository**: https://github.com/pocketbase/pocketbase
- **Support**: https://github.com/pocketbase/pocketbase/discussions
