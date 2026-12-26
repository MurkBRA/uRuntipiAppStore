# Alby Hub ✨

> Self-custodial Lightning wallet for you, your family and your apps

Alby Hub is a self-custodial Bitcoin Lightning wallet with its own Lightning node built in. Because it runs on your Runtipi, it stays online to send and receive payments around the clock, and only you hold the keys.

It also works as the wallet behind other apps. Alby Hub uses Nostr Wallet Connect (NWC), an open standard for linking a wallet to an app, so you can zap posts in Damus, support podcasts in Fountain, take payments with BTCPay Server, or pay from your phone with Alby Go. Each app gets its own permissions and spending limit, and you can disconnect it at any time.

What you can do with it:

  - Send and receive bitcoin over Lightning and on-chain
  - Connect dozens of apps from the built-in directory, each with a daily, weekly, monthly or yearly budget
  - Create up to three free sub-wallets for family and friends, each with its own balance
  - Give an AI agent such as Claude or Codex its own wallet and budget
  - Swap between Lightning and on-chain bitcoin
  - Open and manage your own Lightning channels

Choosing a Lightning node:

  - To use the built-in node (LDK), install Alby Hub on its own.
  - To use the Lightning Node app (LND), install and set it up first. Alby Hub then connects to it automatically.

Good to know: opening Lightning channels and swapping both carry fees. A Lightning address needs a free Alby account, and more than three sub-wallets needs Alby Pro.

⚠️ If you use the built-in node without an Alby account, your 12-word recovery phrase alone won't restore your Lightning balance. You also need a backup of your channels, made again each time you open one: https://guides.getalby.com/user-guide/alby-hub/backups-and-recover

Useful links:

  - Guides: https://guides.getalby.com
  - Feature requests and feedback: https://feedback.getalby.com
  - Community: https://discord.getalby.com
  - Apps that work with NWC: https://github.com/getAlby/awesome-nwc

## Links
- **Upstream Version**: `1.24.11`
- **Website**: https://albyhub.com
- **Source Repository**: https://github.com/getAlby/hub
- **Support**: https://support.getalby.com
