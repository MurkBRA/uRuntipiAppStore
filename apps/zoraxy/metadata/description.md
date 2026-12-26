# Zoraxy

> Put your apps online with your own domain, HTTPS and live traffic

Zoraxy gives the apps on your Runtipi their own web addresses, such as photos.yourdomain.com, with HTTPS. It sits between your router and your apps, sends each visitor to the right app, and shows you the traffic as it happens.

You set everything up from one dashboard, without editing config files. It works for apps on your Runtipi and for anything else on your network.

What you can do:
- Point a domain or subdomain at any app, with WebSockets supported automatically
- Get free Let's Encrypt certificates that can renew automatically, or upload your own
- Watch requests flow to each app, and see how many visitors you have and which countries they come from
- Allow or block visitors by country or IP address, with different rules for different apps
- Limit how fast someone can send requests, show a CAPTCHA, or block AI crawlers
- Ask for a password before an app opens, or connect a login service such as Authelia or Authentik
- See when an app went offline and how quickly it responds
- Share traffic between several servers, with a fallback if one stops responding
- Redirect one address to another, or host a simple static website

Setting it up:
1. Point your domain to your home's public IP address.
2. On your router, forward external port 80 to port 41080 on your Runtipi, and external port 443 to port 41443.
3. Create a proxy rule for each app. As the target, enter your Runtipi's local IP address and the app's port.

Anything you add here can be reached from the public internet once those ports are open. Only expose apps that have their own login, or protect them with a password or an access rule.

## Links
- **Upstream Version**: `3.3.5`
- **Website**: https://zoraxy.aroz.org/
- **Source Repository**: https://github.com/tobychui/zoraxy
- **Support**: https://github.com/tobychui/zoraxy/issues
