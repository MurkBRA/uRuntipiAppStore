# Lightning Mate

> Profit-aware management & autopilot for your Lightning node

Lightning Mate shows you what your Lightning node earns and what it needs, and can handle the routine work for you. It works with the LND node in Runtipi's Lightning Node app.

The overview tells you if anything needs your attention, scores the health of your node, and shows your real profit: routing and lease income minus the cost of opening, closing and rebalancing channels.

**Autopilot**

Nothing runs until you switch it on. You can automate each part separately, pick a strategy, set limits and pause them all at once.

- Fees: adjusts what each channel charges
- Rebalancing: refills channels only when the profit check passes, within a daily budget
- New channels: opens channels to well-placed peers with your on-chain funds, up to a fee rate you set
- Selling: fulfils orders for channels you sell on Amboss Magma

**Also included**

- Every channel at a glance, with your side, their side, fees and earnings
- Scored suggestions for channels to open, and channels that earn too little to keep
- Earnings trends and routing reports
- A Lightning and on-chain wallet
- Buying and selling of channel liquidity on the Amboss Magma marketplace

**Good to know**

- Magma needs an Amboss account and API key, and Amboss decides which seller gets an order
- The developer takes a 1% service fee on completed channel sales. Routing and purchases have no service fee
- LSP mode, which sells channels directly to compatible wallets, is experimental and off by default

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.10.1`
- **Website**: https://opensourceminers.de
- **Source Repository**: https://github.com/opensourceminers/lightningmate
- **Support**: https://github.com/opensourceminers/lightningmate/issues
