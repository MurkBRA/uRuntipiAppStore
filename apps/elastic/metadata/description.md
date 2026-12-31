# Elastic

> Search, logs and security monitoring with Elasticsearch and Kibana

Elastic is the home of Elasticsearch and Kibana. Elasticsearch stores and searches your logs, metrics and other data. Kibana is the web interface where you explore that data, build dashboards and investigate security events.

On your Runtipi, this app runs a single Elasticsearch node, Kibana and a Fleet Server. Open Kibana, sign in, and add Elastic Agent to the computers and servers you want to keep an eye on. They send their logs and metrics to your Runtipi, where you can search them, chart them and check them against Elastic Security's detection rules.

- Collect logs and metrics from Linux, Windows and macOS with Elastic Agent or Beats
- Ready-made integrations for common systems, network devices and services
- Search and chart your data with Discover and dashboards
- Detection rules, alerts and investigations with Elastic Security
- Use Elasticsearch directly as a search engine for your own projects

**Adding agents**

In Kibana, go to Fleet and choose Add agent. In the commands Kibana shows, add `--insecure` to the end of the `elastic-agent install` or `elastic-agent enroll` line, because the Fleet Server on your Runtipi uses a self-signed certificate. Agents connect to your Runtipi on ports 8220 (Fleet Server) and 9200 (Elasticsearch).

If a computer can't find your Runtipi by name, go to Fleet, Settings. Edit the Elasticsearch output to use your Runtipi's IP address, then add a Fleet Server host with the IP address and make it the default.

Port 9200 is password-protected but not encrypted, so only send data to it over a network you trust.

This app runs Elastic's free Basic tier. Some features, such as machine learning and sending alerts by email or Slack, need a paid Elastic subscription.

Elastic needs at least 4 GB of free RAM, and the first start takes a few minutes. Collected data is kept until you delete it or set up a retention policy in Kibana, and Elasticsearch stops storing new data when the drive is almost full.

## Default Credentials
- **Username**: `elastic`
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `9.6.0`
- **Website**: https://www.elastic.co
- **Source Repository**: https://github.com/elastic/elasticsearch
- **Support**: https://discuss.elastic.co
