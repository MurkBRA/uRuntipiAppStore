# Akaunting

> Simple bookkeeping for small businesses and freelancers

Akaunting is accounting software for small businesses and freelancers. Send invoices, record bills and expenses, and see who owes you, what you owe and how much you've made, all on one dashboard.

To let customers without your Runtipi password open the invoice links you share, right-click Akaunting on your Runtipi home screen, open Settings and turn off "Require Runtipi login". Akaunting's own login still protects everything else.

Choose from three invoice templates, set your own color, and download invoices as PDFs or share them by email. Record full or partial payments, set up invoices and bills that repeat, and keep each customer's and vendor's history in one place.

Track your bank, cash and credit card accounts, move money between them, and reconcile them against your statements. Reports cover profit and loss, income, expenses and taxes, by month, quarter or year. You can work in several currencies, with exchange rates you enter yourself, and import or export your records as spreadsheets.

The free plan covers one company, two users and 1,000 invoices. Akaunting's own app store sells extras such as double-entry accounting, inventory, estimates and card payments through Stripe.

You need an API key to create invoices and other records. Get one with a free account at https://akaunting.com and enter it during setup. Akaunting checks your plan with akaunting.com when you add new records, so your Runtipi needs to be online.

## Default Credentials
- **Username (Email)**: Optional during installation via `ADMIN_EMAIL`. If left blank, defaults to `tipi@tipi.local`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `3.3.3`
- **Website**: https://akaunting.com/
- **Source Repository**: https://github.com/akaunting/akaunting
- **Support**: https://github.com/akaunting/akaunting/issues
