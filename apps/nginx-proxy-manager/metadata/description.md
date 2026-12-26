# Nginx Proxy Manager

> Expose your services easily and securely

Nginx Proxy Manager gives the apps on your Runtipi their own web addresses, such as photos.yourdomain.com, with HTTPS. You fill in a short form for each app and never have to touch an Nginx config file.

It sits between your router and your apps. When someone opens one of your addresses, it sends them to the right app, whether that app runs on your Runtipi or on another device on your network.

What you can do:
- Point a domain or subdomain at any app
- Get free Let's Encrypt certificates that renew automatically, including wildcard certificates, or upload your own
- Ask for a username and password before an app opens, or only allow certain IP addresses
- Redirect one address to another
- Send different paths on the same address to different apps
- Add other users, choose what each one can see or change, and review every change in the audit log
- Add your own Nginx settings to any address

Setting it up:
1. Point your domain to your home's public IP address.
2. On your router, forward external port 80 to port 40080 on your Runtipi, and external port 443 to port 40443.
3. Add a proxy host. For an app on your Runtipi, enter <IP-DO-SERVIDOR> as the forward hostname and the app's port as the forward port.

Anything you add here can be reached from the public internet once those ports are open. Only expose apps that have their own login, or protect them with an access list.

## Links
- **Upstream Version**: `2.17.1`
- **Website**: https://nginxproxymanager.com/
- **Source Repository**: https://github.com/NginxProxyManager/nginx-proxy-manager
- **Support**: https://github.com/NginxProxyManager/nginx-proxy-manager/issues
