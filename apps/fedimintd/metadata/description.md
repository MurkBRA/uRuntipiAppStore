# Fedimint

> Run a bitcoin bank with people you trust

Fedimint is an ecash mint. It lets people who trust each other look after bitcoin together for a community, such as a family, a local meetup or a savings group. Each person who helps run it is called a guardian and runs this app. Together, the guardians hold the bitcoin and issue digital cash (ecash) that members keep in a wallet app on their phones.

# What It Does
- No one can move the money alone. With 4 guardians, any 3 must agree, so one can be offline and everything keeps working. You can have up to 20 guardians.
- Guardians can't see who paid whom. They see how much ecash is in use, along with deposits and withdrawals.
- Members join with one invite code, using a wallet app that supports Fedimint. [See the list of wallets](https://fedimint.org/wallets).
- Guardians can connect from home, with no domain name or port forwarding.
- The dashboard shows the bitcoin you hold together and whether each guardian is connected. Guardians also use it to agree on changes, such as the welcome message.

Members trust the guardians with their bitcoin. If enough guardians act dishonestly together, or lose their keys, members can lose funds.

# Set Up a Federation
1. Choose your guardians. You need at least 4, all on the same version of this app. A single guardian also works, but only use it for testing.
2. Each guardian enters a name. One guardian also sets the federation's name, size and fees.
3. Guardians exchange setup codes, add everyone else's code and confirm. The app then creates the shared keys, which can take a few minutes.
4. Download your guardian backup from the dashboard and keep it safe.
5. Share the invite code with your members.

# Add Lightning Payments
Members need a Lightning gateway to pay and get paid over Lightning. You can run one with the [Fedimint Lightning Gateway](https://apps.umbrel.com/app/fedimint-gateway) app, or [ask on Discord](https://chat.fedimint.org) to use an existing one. The guardians then add the gateway's address under Lightning V2 in their dashboards.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `v0.13.1`
- **Website**: https://fedimint.org/
- **Source Repository**: https://github.com/fedimint/fedimint
- **Support**: https://github.com/fedimint/fedimint/issues
