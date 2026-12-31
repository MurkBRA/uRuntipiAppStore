# Syslog-ng

> Collect logs from every device on your network

Syslog-ng is a syslog server that collects the logs from your router, switches, access points, NAS, servers and other network gear, and shows them together in one live list in your browser. When something drops out or restarts, you can look back at what happened, even if the device has wiped its own log.

To connect a device, find its syslog or remote logging setting and enter your Runtipi's IP address with UDP port 514.

Features:
  - Works with devices that send standard syslog, in both the older BSD format (RFC 3164) and the newer IETF format (RFC 5424)
  - See new messages the moment they arrive
  - Search the messages from every device at once
  - Set up your own columns, then filter by device or program
  - Export messages as JSON or CSV
  - Also accepts TCP on port 601, from senders that use octet-counted framing (RFC 6587)

Every message is saved to log files on your Runtipi. The viewer shows up to 1,000 of the messages received since it last started.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `4.10.2-1-patch.1`
- **Website**: https://www.syslog-ng.com/
- **Source Repository**: https://github.com/syslog-ng/syslog-ng
- **Support**: https://github.com/syslog-ng/syslog-ng/issues
