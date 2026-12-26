# BFFless

> Static site hosting, backend included

BFFless is web hosting for websites and apps you build, on your own domain. Push from GitHub or drop in a folder, and the site is live.

It also gives a simple site the parts that normally need a server, set up from a dashboard instead of in code:
  - Forms that save what people send
  - Logins, with users and groups
  - Stored data you can search, edit and export
  - File uploads, emails and scheduled jobs
  - Connections to outside APIs, with your keys kept off the page
  - AI chat using your own OpenAI, Anthropic or Google key


Every version you publish gets its own link, so you can check it before it goes live. If something breaks, point your live address back at an earlier version. You can also split visitors between two designs, or keep a site private and open it only to people with a login or a share link.

Ready-made apps can be installed from inside BFFless too, such as Handoff for sharing files and Rivulet for reading RSS feeds.

You'll need a domain on Cloudflare and the Cloudflare Tunnel app. After installing, open BFFless to see the setup steps, which include running one command over SSH.

## Inter-App Connections

This package integrates with **cloudflared** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.4.15`
- **Website**: https://docs.bffless.app/deployment/umbrel/
- **Source Repository**: https://github.com/bffless/ce
- **Support**: https://github.com/bffless/ce/issues
