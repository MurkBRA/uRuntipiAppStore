# Jam

> A bitcoin wallet with coinjoin for private payments

⚠️ Jam runs on JoinMarket software that is no longer maintained. Its developers advise against using it because it has known security flaws that won't be fixed. Don't keep more in Jam than you can afford to lose.

⚠️ Jam doesn't work with Bitcoin Core v30 or later. Pin Bitcoin Core to v29.2 in your Bitcoin Node app first: https://github.com/joinmarket-webui/jam/issues/983#issuecomment-3437241631

Jam is a bitcoin wallet that makes your payments harder to trace. It combines your payment with other people's coins in one shared transaction, known as a coinjoin, so it's hard to tell which coin was yours. There is no company in the middle, and your keys stay on your Runtipi.

- Send privately: pay someone together with a group of other JoinMarket users, or send a normal transaction when you don't need the privacy.
- Keep coins apart: five jars, from Apricot to Elderberry, stop one payment from revealing the rest of your balance.
- Earn sats: offer your coins for other people's shared transactions and collect a small fee when you're picked. You set the fee, but being picked isn't guaranteed.
- Sweep your wallet: move everything to new addresses in a series of shared transactions spread over hours or days. This feature is experimental.
- Stay in control: freeze single coins, cap the fees you pay and browse every offer in the order book.

Private payments cost more than normal ones, because you pay the people who join in as well as the mining fee. Received coins need 5 confirmations before you can use them in one.

⚠️ Write down your seed phrase and password. Without them you can't recover your wallet.

## Default Credentials
- **Username**: Optional during installation via `APP_USER`. If left blank, defaults to `tipi`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.4.1-patch.2`
- **Website**: https://jamapp.org
- **Source Repository**: https://github.com/joinmarket-webui/jam
- **Support**: https://github.com/joinmarket-webui/jam/issues
