# InfluxDB

> Save readings over time and query them like SQL

InfluxDB is a time series database, made for numbers that change over time, such as room temperatures, solar output, power use or server load. It saves every reading with its time, so you can look back on a day or a year. Chronograf, its official web interface, is included and already connected.

**Ask in a language you may already know**
InfluxDB 1 uses InfluxQL, which reads like SQL. Ask for the average temperature per hour, the highest power use this month or the last value from any sensor.

**Build dashboards**
Turn queries into graphs, gauges, tables and single numbers, and arrange them on dashboards in Chronograf.

**Decide how long to keep things**
Each database can keep data for a day, a few years or forever. Scheduled queries can store hourly or daily averages for the long run, while detailed readings are cleared out.

**Use it with your other apps**
Other apps on your Runtipi can save readings here and read them back. For example, collect data with Node-RED and chart it in Grafana. Connect them to http://influxdb-influxdb-sidecar:8086 with the username and password shown when you right-click InfluxDB on your Runtipi home screen, open Settings and find "Default credentials".

To send readings straight from other devices on your network, or to get alerts, choose InfluxDB 2 instead.

## Default Credentials
- **Username**: Optional during installation via `INFLUXDB_ADMIN_USER`. If left blank, defaults to `tipi`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `1.13.2`
- **Website**: https://www.influxdata.com/
- **Source Repository**: https://github.com/influxdata/influxdb
- **Support**: https://support.influxdata.com/s/
