# MinerSentinel

> Multi-make Bitcoin mining monitor for home ASIC fleets

MinerSentinel is a self-hosted monitoring solution for Bitcoin home miners. It unifies Bitaxe, Avalon, NMAxe, NerdNOS, and other makes into one device registry and dashboard for fleet performance, hardware health, pool stats, cost analysis, Activity alerts, and per-device Controls—with all data stored locally.

**Real-Time Device Monitoring**
Monitor hashrate, temperature, power consumption, and efficiency (J/TH) for each device. Visual status indicators show online, stale, offline, and inactive state.

**Unified Multi-Make Fleet**
Add miners of any supported make through a single Settings registry without restarting services. One detail view covers mining stats, hardware logs, system information, and Controls per device.

**Pool Integration**
Native support for CKPool, Public Pool, BTC PoW Lab, and Parasite Pool solo mining statistics. Track best shares, workers, and pool-side hashrate, plus solo-mining probability estimates.

**Analytics and Cost Analysis**
Interactive charts for hashrate and hardware trends over selectable time ranges. Configure energy rate and currency to estimate power cost; optional revenue-style stats use cached network data.

**Activity, Controls, and Alerts**
In-app Activity journal plus Telegram, Discord, ntfy, Gotify, or webhook notifications for offline devices, hashrate stagnation, new best difficulty, and more. Remote Controls for reboot, fans, and make-specific presets; LAN discovery to find miners on your network.

**Built for Self-Sovereignty**
Runs entirely on your own hardware. All metrics stay in your PostgreSQL database. Packaged for Runtipi with multi-architecture Docker images.

## Default Credentials
- **Username**: Configured via `DJANGO_SUPERUSER_USERNAME` in your Runtipi app settings (default: `admin`).
- **Email**: Configured via `DJANGO_SUPERUSER_EMAIL` in your Runtipi app settings (default: `admin@tipi.local`).
- **Password**: Defined during installation via the `APP_PASSWORD` field in your Runtipi app settings.
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `1.2.0-patch.1`
- **Website**: https://github.com/dcbert/miner-sentinel
- **Source Repository**: https://github.com/dcbert/miner-sentinel
- **Support**: https://github.com/dcbert/miner-sentinel/issues
