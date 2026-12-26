# Tunnel

> Expose your services to the world without touching your router

Make your Runtipi apps reachable from the internet on your own domain, without opening any ports on your router. Your Runtipi connects out to a small VPS you rent, and visitors reach your apps through it, so it also works behind CGNAT. It's a self-hosted alternative to Cloudflare Tunnel.

Traffic between the VPS and your Runtipi travels through an encrypted WireGuard tunnel. HTTPS is handled on your Runtipi by Caddy with free Let's Encrypt certificates, so connections are decrypted only on your Runtipi, never on the VPS.

Give each app its own subdomain, such as photos.yourdomain.com, and see at a glance whether each one is reachable.

The app generates a one-command script that sets up the tunnel on your VPS and hardens it: a strict firewall that rolls itself back if setup doesn't finish, SSH limited to public keys (only when a key is already in place, so you aren't locked out), fail2ban and automatic security updates. Use a VPS dedicated to the tunnel, since the script replaces its existing firewall rules.

You'll need a small VPS and a domain. The full setup guide, including renting the VPS and the DNS records you need (with the wildcard), is here:
https://github.com/miniweed/umbrel-app-store/blob/main/miniweed-tunnel/README.md

## Links
- **Upstream Version**: `1.7.4`
- **Website**: https://github.com/miniweed/umbrel-app-store
- **Source Repository**: https://github.com/miniweed/umbrel-app-store
- **Support**: https://github.com/miniweed/umbrel-app-store/issues
