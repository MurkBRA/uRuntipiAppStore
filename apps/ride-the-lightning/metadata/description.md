# Ride The Lightning

> Manage your LND Lightning node's channels, payments and routing

Ride The Lightning (RTL) is a dashboard for running your Lightning node day to day. Open and balance channels, send and receive payments, follow what you earn from routing, and manage your on-chain funds, all from one place.

- Pick a dashboard for node operators, with channels and routing fees, or one for merchants, focused on balances and payments
- Open and close channels, with a balance score that shows which ones need attention
- Rebalance a channel by moving funds through another one
- Create invoices with QR codes and see when they settle
- Pay invoices, and send or receive on-chain
- Track routing fees and payments with monthly and yearly reports
- Verify, download and restore channel backups
- Look up nodes, channels and routes on the network
- Sign and verify messages with your node's key
- Choose from five color themes in light or dark

Ride The Lightning works with your Lightning Node app (LND). If you run Core Lightning, install Ride The Lightning (Core Lightning) instead.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.15.19-beta`
- **Website**: https://github.com/Ride-The-Lightning/RTL
- **Source Repository**: https://github.com/Ride-The-Lightning/RTL
- **Support**: https://github.com/Ride-The-Lightning/RTL/issues/new
