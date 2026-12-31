# Wazuh

> Know when something's wrong on any of your computers

Wazuh is a free and open source security platform that watches over your computers and servers. Install its small agent on each Windows, macOS or Linux machine, and they all report to your Runtipi, where one dashboard shows you what needs attention.

- See failed logins, suspicious activity and signs of an attack, mapped to MITRE ATT&CK
- Find installed software with known vulnerabilities, and how serious each one is
- Know which important files changed, when, and on which computer
- Check each computer's settings against CIS benchmarks and learn how to fix the weak ones
- Look through the software, running processes and open ports on every computer
- Review your setup against standards such as PCI DSS, GDPR, HIPAA, ISO 27001 and NIST 800-53

To add a computer, open Agents management > Summary in Wazuh and click "Deploy new agent". For the server address, choose <IP-DO-SERVIDOR> or your Runtipi's IP address. Wazuh then gives you the commands to run on that computer, which must be able to reach your Runtipi on port 1517.

This app includes the full single-node setup: the Wazuh indexer, server and dashboard. Ports 1514 and 1515 stay open for older 4.x agents.

Wazuh needs at least 4 GB of free RAM. The first start takes a few minutes while the indexer sets itself up.

## Default Credentials
- **Username**: `admin`
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `5.0.0`
- **Website**: https://wazuh.com
- **Source Repository**: https://github.com/wazuh/wazuh
- **Support**: https://wazuh.com/community/
