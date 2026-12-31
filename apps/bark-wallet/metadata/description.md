# Bark Wallet

> One bitcoin wallet for Lightning, Ark, and on-chain

Bark Wallet is a simple, self-custodial bitcoin wallet for sending and receiving over Lightning, Ark, and on-chain. Use it as your everyday Lightning wallet, with no channels to open and no liquidity to manage.

Powered by Bark, Second's implementation of the Ark protocol. Your Ark balance can be spent instantly over Ark or Lightning, or sent on-chain.

- **One QR code to get paid:** Share a single code for Ark and on-chain, and enter an amount to include Lightning.
- **Pays almost anything:** Lightning invoices and addresses, LNURL, BOLT 12 offers, BIP 321 links, and Ark and on-chain addresses.
- **Free Ark payments:** Send as little as a single sat over Ark for free.
- **Clear Lightning fees:** Pay a small percentage with a 20 sat minimum, routing included. You see the fee before you send.
- **Verified recipients:** When a recipient is registered with Branta, you see their name before you pay, and a warning if the details don't match.
- **Automatic refreshes:** Ark balances need periodic refreshes, and Bark Wallet handles them in the background.
- **Always in control:** Start an emergency exit to move your balance on-chain, even if the Ark server is offline. On-chain fees apply.
- **Organized and private:** Add labels and tags to payments, and hide your balances with discreet mode.

Proudly open source, built as a reference implementation for developers. Fork the code and ship your own.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `0.14.1`
- **Website**: https://second.tech
- **Source Repository**: https://gitlab.com/ark-bitcoin/bark-web
- **Support**: https://gitlab.com/ark-bitcoin/bark-web/-/issues
