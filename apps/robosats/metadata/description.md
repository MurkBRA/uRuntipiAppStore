# RoboSats

> Buy and sell bitcoin privately with other people

RoboSats is a P2P exchange for buying and selling bitcoin directly with other people over the Lightning Network. There is no account and no ID check. You trade as a robot, with a name and a face the app makes for you.

How a trade works:
- Browse the offers or post your own, with a payment method such as Revolut, Instant SEPA, PayPal, PIX or cash in person.
- Both sides lock a small bond, usually 3% of the trade. Cheat or walk away and you can lose it.
- The seller's bitcoin is locked in escrow before the buyer pays.
- You sort out the payment in an end-to-end encrypted chat. Once the seller confirms it has arrived, the bitcoin is released.

What you get:
- A new robot for every trade, all restored from one Garage Key
- 78 national currencies and more than 90 payment methods
- Trading fees of about 0.2% in total, shared between the two sides
- Offers from several independent coordinators in one order book, reached over Tor
- Payouts over Lightning, or on-chain for an extra fee

You need a Lightning wallet that supports hold invoices. Each trade is hosted by a coordinator, who runs the escrow and settles disputes, so check its ratings before you trade.

⚠️ Back up your Garage Key. Without it you can't get back to your robots or a trade in progress.

## Links
- **Upstream Version**: `v0.8.9-alpha`
- **Website**: https://learn.robosats.org
- **Source Repository**: https://github.com/RoboSats/robosats
- **Support**: https://t.me/robosats
