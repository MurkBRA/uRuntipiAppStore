# Monize

> Track every account, bill and investment in one place

Monize is a personal finance manager built as a replacement for Microsoft Money and Quicken. It keeps your full financial picture on your own Runtipi: checking and savings accounts, credit cards, loans, mortgages, brokerage accounts, crypto wallets and assets, in any mix of currencies.

Record transactions by hand or import them from QIF and CSV files, with splits, transfers, tags and rules that categorise for you. Schedule bills and deposits and see your balances forecast months ahead. Set budgets, follow your net worth over time, and build custom reports.

Investments are tracked with daily prices and exchange rates fetched automatically. You can also link bank accounts through SimpleFIN or Enable Banking, attach receipts, and connect an AI provider of your choice to ask questions about your finances. Monize also has a built-in MCP server, so AI assistants can work with your data using an access token you create in Monize's settings. These are optional and off until you set them up.

The first account created in Monize becomes the administrator. Open Monize at your Runtipi's .local address or IP address. To use another address, such as a Tailscale name or your own domain, enter it in the app's settings on Runtipi first, otherwise signing in fails. If your Runtipi's IP address changes, restart Monize.

Monize sends no telemetry. To do its job it fetches exchange rates and prices from public sources such as Frankfurter and Yahoo Finance, checks new passwords against Have I Been Pwned without revealing them, and fetches logos for payee and bank websites you enter from Google's favicon service.

Please note that Monize's developer states the app is written entirely with AI coding tools. Keep backups of anything important.

## Links
- **Upstream Version**: `1.24.3`
- **Website**: https://www.monize.net
- **Source Repository**: https://github.com/kenlasko/monize
- **Support**: https://github.com/kenlasko/monize/issues
