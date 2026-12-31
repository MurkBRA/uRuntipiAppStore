# Lightning Terminal

> Balance liquidity across your Lightning channels

Lightning Terminal shows how much each of your Lightning channels can send and receive, and gives you the tools to fix the ones that are out of balance. It's made by Lightning Labs, the team behind LND.

Balance your channels with Loop
- Loop Out moves sats from full channels to an on-chain address, so you have room to receive again
- Loop In refills a channel from your on-chain wallet, so you can keep sending
- Your channels stay open, which saves the cost of closing and reopening them
- Review the fee before you confirm, and export your history as a CSV

Rent channels with Pool
- Place a bid to have another node open a channel to you for a set time
- Place an ask to offer your own bitcoin as a channel for a premium
- Orders are matched in batches, so a channel can take time to open and a match isn't guaranteed

Connect apps to your node with Lightning Node Connect
- Pair a wallet or web app with a pairing phrase or QR code
- Choose what each one can do, from read-only to full access, and when its access expires
- Create a custodial account with its own balance
- Revoke access at any time
- Connect to Lightning Labs' Terminal on the web for more tools, such as Autoloop and automatic fees

⚠️ If you use Taproot Assets, back up before you uninstall
Uninstalling this app permanently deletes its data, including your Taproot Assets and bitcoin funds. Back up the app's .tapd data folder regularly, and always before you uninstall or reinstall. Without that backup, those funds are lost for good.
How to back up: https://community.umbrel.com/t/backing-up-taproot-assets-tapd-data-in-lightning-terminal/14360

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.18.0`
- **Website**: https://lightning.engineering
- **Source Repository**: https://github.com/lightninglabs/lightning-terminal
- **Support**: https://github.com/lightninglabs/lightning-terminal/issues/new
