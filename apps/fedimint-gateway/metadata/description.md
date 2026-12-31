# Fedimint Lightning Gateway

> Connect Fedimint communities to Lightning

Fedimint communities use their own digital cash, called ecash. This app connects them to the Lightning Network through your Lightning node, so their members can pay and get paid anywhere Lightning is accepted.
When a member pays a Lightning invoice, your node sends the payment and you receive their ecash. When a member gets paid, your node receives the payment and you hand over ecash. You can charge a fee both ways.

# What It Does
- Serves several communities from one gateway, each with its own balance and fees. Payments between two communities you serve don't need to go through Lightning.
- Shows the last 24 hours of payments, with successes, failures, fees and speed.
- Manages your node's channels: open and close them, set routing fees and see your liquidity.
- Moves bitcoin in and out of each community, and sends or receives ecash.

You don't need to be a guardian to run a gateway. You do need to trust each community you serve, because its guardians hold the bitcoin behind your ecash balance. As the gateway, you can see the Lightning payments you handle.

# Set Up Your Gateway
1. Make sure your Lightning node has channels with enough liquidity to send and receive.
2. Create a new wallet or recover one from its 12 words.
3. Connect to a community with its invite code.
4. Deposit bitcoin to get ecash. You need an ecash balance before members can receive Lightning payments.
5. Give your gateway's Iroh address to the community's guardians. They add it under Lightning V2 in their dashboards.

If you also use Lightning Terminal, keep it stopped while this app is running to avoid a connection conflict.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **bitcoin, lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `v0.13.1`
- **Website**: https://fedimint.org/
- **Source Repository**: https://github.com/fedimint/fedimint
- **Support**: https://github.com/fedimint/fedimint/issues
