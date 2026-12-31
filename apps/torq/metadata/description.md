# Torq

> Lightning node management and automation

Torq helps you run a Lightning node without checking on it all day. See every channel in one place, find out which ones earn, and let workflows do the routine work.

Workflows are rules you draw. Choose what starts one, such as a schedule or a change in a channel's balance, then add filters and connect the actions you want. Torq can change fees, rebalance, tag, open or close channels, or send you a message. Do a dry run first, then switch it on.

You can also:

- See the balance, fees and tags of every channel in one table
- See which channels your payments come in and go out through, and what each one earns
- Get alerts on Telegram, Discord, Slack or by email, in your own words
- Tag channels and peers, then use those tags in your workflows
- Filter and sort any table, and save the views you use most
- Look back over any period since you installed Torq
- Send payments, create invoices and manage your on-chain coins

The free plan covers one node with up to 300 channels and 10 BTC of capacity. Larger setups need a paid plan from Torq.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `v2.2.9`
- **Website**: https://torq.co
- **Source Repository**: https://torq.co
- **Support**: https://github.com/lncapital/torq/issues/new
