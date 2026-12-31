# Manifold Fedimint Guardian

> Run guardian seats across many federations from one machine.

Manifold Fedimint Guardian lets one machine help many communities look after their bitcoin.

A community keeps its bitcoin in a Fedimint federation: a shared wallet held by a group of guardians who act together. This app fills guardian seats in many of those federations at once. Each seat runs as a separate guardian, with its own fedimintd instance and key.

There are two ways to get a seat. Get verified by Fedi, so communities setting up a federation can choose your guardian. Or share a guardian code with a community you know. Each code is free and works once.

- Set a one-time price for your seats, then earn a share of the fees each federation’s members pay
- Withdraw over Lightning or as ecash
- Seat capacity is worked out for you, and the app stops offering seats when your machine is full
- No public IP address or port forwarding needed
- Restore your guardians on a new machine with a 12-word recovery phrase

No guardian controls a federation’s funds alone or sees users’ holdings.

Manifold Fedimint Guardian is part of Manifold, Fedi’s protocol for setting up Fedimint federations with independent guardians.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.1.28`
- **Website**: https://manifold.fedi.xyz/
- **Source Repository**: https://github.com/fedibtc/manifold
- **Support**: https://support.fedi.xyz/
