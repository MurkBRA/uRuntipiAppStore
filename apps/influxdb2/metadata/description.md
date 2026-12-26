# InfluxDB 2

> Store, chart and get alerts on anything you measure

InfluxDB 2 is a time series database, made for numbers that change over time, such as room temperatures, solar output, power use or server load. It saves every reading with its time, so you can chart it today and compare it with last year.

**Collect from almost anything**
Devices and programs on your network can send readings with an API token. The app includes setup steps for Python, Node.js, Go, Arduino and other languages, plus Telegraf, a separate collector with plugins for MQTT, Modbus, Docker, SNMP and much more.

**See what is going on**
Pick a sensor and a time range to get a chart, then save it to a dashboard next to your other graphs, gauges and tables. For more detailed questions, write queries in Flux, the built-in query language.

**Keep what matters**
Choose how long each bucket of data is kept, from an hour to forever. Scheduled tasks can turn detailed readings into hourly or daily averages, so years of history take up little space.

**Get told when something is off**
Set limits on any reading, and have alerts sent to Slack, PagerDuty or a webhook when a limit is crossed.

To send readings from another device, use http://<IP-DO-SERVIDOR>:8886 as the address, with a token from Load Data > API Tokens.

## Links
- **Upstream Version**: `2.10.3`
- **Website**: https://www.influxdata.com/
- **Source Repository**: https://github.com/influxdata/influxdb
- **Support**: https://support.influxdata.com/s/
