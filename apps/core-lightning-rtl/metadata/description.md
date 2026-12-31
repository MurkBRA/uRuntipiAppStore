# Ride The Lightning (Core Lightning)

> Manage your CLN Lightning node's channels, payments and routing

Ride The Lightning (RTL) is a web interface for running your Core Lightning node day to day. Open and manage channels, send and receive payments, follow every payment you route, and manage your on-chain funds, all from one place.

- Pick a dashboard for node operators, with channels and routing fees, or one for merchants, focused on balances and payments
- Open and close channels, with a balance score that shows which ones need attention
- Create invoices with QR codes, pay invoices, and send or receive on-chain
- Create reusable BOLT12 offers that can be paid again and again, and bookmark the offers you pay. Turn on offers in Node Config, under Experimental
- See the payments you route, including the ones that failed
- Track routing fees and payments with monthly and yearly reports
- Look up nodes, channels and routes on the network
- Sign and verify messages with your node's key
- Choose from five color themes in light or dark

This version works with your Core Lightning app. If you run LND, install Ride The Lightning instead.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **core-lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.15.19-beta`
- **Website**: https://github.com/Ride-The-Lightning/RTL
- **Source Repository**: https://github.com/Ride-The-Lightning/RTL
- **Support**: https://github.com/Ride-The-Lightning/RTL/issues/new
