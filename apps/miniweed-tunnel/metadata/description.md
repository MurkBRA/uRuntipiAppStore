# Tunnel

> Expose your services to the world without touching your router

Connect your Runtipi to your own VPS and expose services to the internet without opening ports on your router. A 100% self-hosted alternative to Cloudflare Tunnel. Works behind CGNAT. Uses WireGuard for end-to-end encryption and Caddy for automatic public HTTPS with Let's Encrypt on your own domain.

The app generates a one-command script that not only sets up the tunnel on your VPS but also hardens it: a restrictive firewall (with rollback) and SSH hardening with lockout protection. Use a VPS dedicated to the tunnel, since the script replaces its existing firewall rules.

You'll need a small VPS and a domain. Full step-by-step setup guide (renting the VPS and the required DNS records, including the wildcard): https://github.com/miniweed/umbrel-app-store/blob/main/miniweed-tunnel/README.md

## Links
- **Upstream Version**: `1.7.4`
- **Website**: https://github.com/miniweed/umbrel-app-store
- **Source Repository**: https://github.com/miniweed/umbrel-app-store
- **Support**: https://github.com/miniweed/umbrel-app-store/issues
