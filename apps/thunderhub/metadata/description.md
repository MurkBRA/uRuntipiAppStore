# ThunderHub

> Manage your Lightning node's channels, fees and payments

ThunderHub is a control panel for your Lightning node. It brings your channels, fees, payments and earnings together, so you can see how your node is doing and make changes without the command line.

See how much you can send and receive on every channel. Open and close channels, set fees on one channel or on all of them at once, and buy inbound liquidity from the Amboss marketplace when you need more room to receive.

Track what your node earns by day, week, month and year, and see which peers bring in the most.

Send and receive over Lightning or on-chain, pay Lightning Addresses, and split larger payments across several paths.

You can also:

  - Build a dashboard from the widgets you use most
  - Download, verify and restore channel backups
  - View your on-chain transactions and coins
  - Sign and verify messages with your node
  - Create macaroons to give other apps limited access
  - Turn on two-factor sign-in

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.19.1`
- **Website**: https://github.com/apotdevin/thunderhub
- **Source Repository**: https://github.com/apotdevin/thunderhub
- **Support**: https://t.me/thunderhub
