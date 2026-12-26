# BTCPay Server

> Accept Bitcoin with no processing fees or middleman

BTCPay Server is a free, open-source payment processor for Bitcoin and Lightning. Customers scan a QR code and the payment goes straight to your own wallet. No processor holds your money, takes a cut or has to approve your account. Bitcoin and Lightning network fees still apply.

- Point of Sale: sell in person from a product catalog or a simple keypad, in the browser of any phone or tablet, with tips and discounts.
- Invoices and payment requests: bill a client, accept partial payments and see what's still due.
- Crowdfunding and donations: set a goal, offer perks and track progress, or add a pay button to your website.
- Refunds and payouts: refund a customer, or let people claim money you owe them with a link.
- Reports: follow sales, payments and wallet activity, and export them for your accountant.
- Multiple stores: run as many as you like, each with its own wallet and team, or process payments for others.
- Plugins: add more features and integrations.

Every on-chain invoice gets a new address. Bring an existing wallet by connecting its public key or a hardware wallet, so its private keys stay off the server, or create a new one in BTCPay Server.

Please note: BTCPay Server is only reachable on your local network by default. For customers elsewhere to open your invoices, or to connect an online store such as WooCommerce, it needs a public HTTPS address, for example through a reverse proxy or a tunnel. To receive Lightning payments, your Lightning Node needs channels with inbound liquidity.

## Inter-App Connections

This package integrates with **bitcoin, lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `2.5.1`
- **Website**: https://btcpayserver.org
- **Source Repository**: https://github.com/btcpayserver/btcpayserver
- **Support**: https://chat.btcpayserver.org
