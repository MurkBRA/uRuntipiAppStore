# OpenResty Manager

> Reverse proxy that gives your apps their own web addresses

OpenResty Manager gives your apps their own web addresses, such as photos.yourdomain.com, so you can open them from anywhere. It's a reverse proxy: it receives each visitor, sends them to the right app and handles HTTPS.

You set everything up in your browser, with no NGINX config files to write.

With OpenResty Manager you can:
- Point domains and subdomains at your apps, host a static website or redirect one address to another
- Get free Let's Encrypt certificates that renew automatically, or upload your own
- Limit how many requests a visitor can make, then show a quick puzzle, block them or disconnect them
- Allow visitors only from the countries you choose, and block IP addresses
- Add a login in front of any app, with a username and password or OpenID Connect
- See requests and visitor countries on a live dashboard

To reach your apps from the internet, forward two ports on your router to your Runtipi: external port 80 to 3080 for HTTP, and external port 443 to 3443 for HTTPS. When you add an app, use your Runtipi's IP address instead of <IP-DO-SERVIDOR>.

Anything you expose can be reached by anyone on the internet, so make sure each app has a login.

## Default Credentials
- **Username**: `admin`
- **Password**: `#Passw0rd`

## Links
- **Upstream Version**: `2.4.8`
- **Website**: https://om.uusec.com/
- **Source Repository**: https://github.com/Safe3/openresty-manager
- **Support**: https://github.com/Safe3/openresty-manager/issues
