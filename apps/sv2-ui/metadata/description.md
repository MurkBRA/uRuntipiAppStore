# Stratum V2 UI

> Set up and monitor Stratum V2 mining

Stratum V2 UI moves the miners you already own to Stratum V2, the newer and more secure way for miners and pools to talk. Your miners keep their current firmware and connect to your Runtipi, which translates for them and speaks encrypted Stratum V2 to your pool.

A setup wizard takes you through your options:
- Mine solo with a built-in solo pool such as Public Pool, CKPool or Blitzpool, or with Braiins Pool for regular payouts
- Add any other Stratum V2 pool yourself, and line up backup pools that take over if one stops responding
- Let your own Bitcoin node build the blocks you mine, so it picks the transactions, not the pool. Do this fully solo with no pool at all, or with a pool that accepts your own block templates

When setup is done, point your miners at the address shown in the app.

The dashboard shows your total hashrate, best difficulty, blocks found and accepted shares, along with your pool connection. For supported miners, it also lists model, firmware, temperature, power use and efficiency. You can turn on Telegram alerts for found blocks, pool changes and miners that drop off.

To build your own blocks, turn on the IPC mining interface in the Bitcoin Node app's settings, under Interfaces, and let the node finish syncing.

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.8.2-patch.1`
- **Website**: https://stratumprotocol.org/
- **Source Repository**: https://github.com/stratum-mining/sv2-ui
- **Support**: https://github.com/stratum-mining/sv2-ui/issues
