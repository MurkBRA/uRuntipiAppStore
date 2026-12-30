# HermitStash

> Send and collect files with post-quantum encryption

HermitStash is encrypted file sharing, for sending files and collecting them. Upload files or whole folders, get a share link, and add a password or an expiry date. Every file is encrypted before it is written to disk.

Make an upload page for each client, with your own title, logo, color and message. What they send is grouped by client in your admin panel, ready to download one file at a time or as a ZIP.

To let people without your Runtipi password open your share links and upload pages, right-click HermitStash on your Runtipi home screen, open Settings and turn off "Require Runtipi login". Anyone who can reach the app's address can then also upload files and create an account, unless you turn those off in HermitStash under Admin, Settings.

Each file has its own XChaCha20-Poly1305 key, protected by ML-KEM-1024 and ECDH P-384 together, a post-quantum design meant to hold up against future computers. Names, emails and other personal details in the database are encrypted too. The keys are kept on your Runtipi, so this protects stored data and is not end-to-end encryption. The project has not had an independent security audit.

The admin panel covers users, teams, upload limits, branding, webhooks, API keys and a searchable audit log. Files are stored on your Runtipi by default, or in any S3-compatible bucket. Sign in with a password and an authenticator app, or connect an OpenID Connect provider such as Keycloak, Authentik or Authelia.

Passkeys, the end-to-end encrypted Personal Vault and the separate desktop sync client need an HTTPS address.

For your first sign-in, use admin@hermitstash.com and the password in data/db/initial-admin-password.txt in the app's data folder. You then choose your own email and password.

## Links
- **Upstream Version**: `1.16.2`
- **Website**: https://hermitstash.com
- **Source Repository**: https://github.com/dotCooCoo/hermitstash
- **Support**: https://github.com/dotCooCoo/hermitstash/issues
