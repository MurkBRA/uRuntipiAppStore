# Technitium DNS Server

> Block ads & malware at the DNS level for your entire network

Technitium DNS Server is a complete DNS server for your home or office network. It blocks ads, trackers and malware on every device that uses it, gives your own devices names, and shows you what your network is looking up.

Block lists: add well-known lists such as Steven Black, OISD and HaGeZi from a menu, or paste in your own. They refresh every 24 hours. No list is on until you add one, under Settings > Blocking.

Lookups: by default it finds each site by asking that site's own name servers, with no public DNS service in between. If you would rather use Cloudflare, Google or Quad9, it can reach them over encrypted DNS (HTTPS, TLS or QUIC).

Names at home: create a zone and point names such as nas.home or printer.home at the right addresses. It can also be your network's DHCP server and name devices for you.

Add-ons: a built-in store has free DNS apps, including Advanced Blocking for different rules per device and Query Logs for a searchable record of every lookup.

To cover the whole network, set your router's DNS server to your Runtipi's IP address. Only one app can answer DNS on your Runtipi, so stop Pi-hole or AdGuard Home before you use this one.

## Default Credentials
- **Username**: `admin`
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `15.6.2`
- **Website**: https://technitium.com/dns/
- **Source Repository**: https://github.com/TechnitiumSoftware/DnsServer
- **Support**: https://github.com/TechnitiumSoftware/DnsServer/discussions
