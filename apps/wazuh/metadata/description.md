# Wazuh

> Unified XDR and SIEM protection for endpoints and cloud workloads

Wazuh is a free and open source security platform that unifies XDR and SIEM protection for endpoints and cloud workloads.

On your Runtipi, Wazuh becomes the security hub for your home or small business. Install the lightweight Wazuh agent on your computers and servers, point it at your Runtipi, and they report back here for monitoring, alerting, and analysis.

- Intrusion and threat detection, with a rule set mapped to MITRE ATT&CK
- Log data analysis and file integrity monitoring
- Vulnerability detection on monitored endpoints
- Security configuration assessment against CIS benchmarks
- Regulatory compliance reports for PCI DSS, GDPR, HIPAA, and NIST 800-53

This app runs the full single-node stack: the Wazuh indexer, server, and dashboard. Agents connect to your Runtipi on ports 1514 and 1515.

⚠️ Wazuh needs at least 4 GB of free RAM. The first start takes a few minutes while the indexer sets itself up.

## Default Credentials
- **Username**: `admin`
- **Password**: Generated automatically via the `APP_PASSWORD` field in your Runtipi app configuration.

## Links
- **Upstream Version**: `4.14.11`
- **Website**: https://wazuh.com
- **Source Repository**: https://github.com/wazuh/wazuh
- **Support**: https://wazuh.com/community/
