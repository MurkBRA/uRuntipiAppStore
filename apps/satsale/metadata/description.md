# SatSale

> Bitcoin point of sale and payment processor

Take Bitcoin payments and donations yourself. SatSale gives you a simple checkout and a donation page, and Lightning payments go straight into your own node, with no payment company in between.

How it works:
- Add the things you sell, with prices and pictures, one at a time or from a spreadsheet
- Tap up a cart at the checkout and see the total in dollars, sats and BTC
- Show your customer the QR code, which they scan with a Lightning wallet
- Take 5% off with one key for customers who pay in Bitcoin
- Share the donation page with supporters, who choose how much to give

Your checkout is at /store, your donation page at / and your settings at /admin. Developers can also create and check payments through the API at /docs/, and SatSale's GitHub page has a WooCommerce plugin.

Keep a copy of your item spreadsheet: restarting the app clears the item list, and you can upload it again in the settings.

⚠️ SatSale is early software, and its checkout can miss a payment that has already arrived. This includes every on-chain payment and some Lightning payments. Always check your Lightning node before you ask someone to pay again, and don't use SatSale for large amounts.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.1.13-build-1-patch.1`
- **Website**: https://satsale.org
- **Source Repository**: https://github.com/nickfarrow/SatSale/
- **Support**: https://github.com/nickfarrow/SatSale/issues
