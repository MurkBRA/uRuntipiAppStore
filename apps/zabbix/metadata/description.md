# Zabbix

> Monitor your servers, network and websites in one place

Zabbix is network and server monitoring software. It watches your servers, network devices, apps and websites, shows their health on one dashboard and lets you know when something needs attention.

It collects numbers such as CPU load, disk space, temperature, network traffic and response times, and keeps the history so you can see trends over weeks and months. When a value crosses a limit, Zabbix opens a problem and ranks it by severity, all the way up to Disaster, so you know what to fix first.

390 templates are included, so you don't have to start from scratch. They cover Linux, Windows, macOS, Proxmox VE, Docker, Nextcloud, TrueNAS CORE, OPNsense, pfSense, MikroTik, APC UPS and many more. Zabbix reads devices through its own small agent, SNMP, HTTP or a simple ping.

You can also:
  - Build dashboards from graphs, gauges, maps and honeycomb views
  - Scan your network to find devices
  - Send alerts to Telegram, Discord, Slack, Pushover, email and other services
  - Set uptime targets for the services you rely on and report on them


Setting up:
  - The first start can take a few minutes while the database is prepared.
  - To get data from the built-in agent, go to Data collection > Hosts and open "Zabbix server". Set the agent's DNS name to zabbix-zabbix-agent, choose DNS under "Connect to" and click Update. This agent can't see your Runtipi's disks or Docker containers.
  - Alerts are off at first. Enable a channel under Alerts > Media types, add it to your user, then enable the action under Alerts > Actions > Trigger actions.

## Default Credentials
- **Username**: `Admin`
- **Password**: `zabbix`

## Links
- **Upstream Version**: `8.0.1`
- **Website**: https://www.zabbix.com/
- **Source Repository**: https://github.com/zabbix/zabbix
- **Support**: https://www.zabbix.com/support
