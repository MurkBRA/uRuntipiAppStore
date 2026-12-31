# PeerLoom Seeder

> Keeps your PeerLoom apps in sync while your phones sleep

PeerLoom apps (PearList for lists, PearCal for calendars, PearCircle for location sharing, PearOffice for documents) sync directly from phone to phone, with no server in between. When everyone's phones are asleep or out of signal, nothing moves until two of them are online together. PeerLoom Seeder fixes that: pair your phones with it once, and your Runtipi keeps a copy of your shared lists, calendars, circles and files for them. A phone that wakes up catches up from the seeder, even if the person who made the change is offline.

One seeder serves all of your PeerLoom apps. You decide who pairs with it, and how much each device may store (25 GB by default).

It stores your data scrambled and cannot read it: it never gets the keys to your data. The seeder cannot add people: a new member or a new phone still needs an existing member to be online once to let them in.

To pair a phone: open PeerLoom Seeder from your Runtipi home screen, copy the password Runtipi shows you and use it to sign in, then choose Pair a device. In your PeerLoom app's seeder settings, scan the code shown (or paste the link) within 5 minutes.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `1.0.2`
- **Website**: https://peerloomllc.com/seeder/
- **Source Repository**: https://github.com/peerloomllc/peerloom-seeder
- **Support**: https://github.com/peerloomllc/peerloom-seeder/issues
