# ioBroker

> Connect everything. Automate anything.

ioBroker is open source home automation that makes devices from different brands work together. It brings your lights, heating, solar, sensors, and online services into one place, where you can see, control, and automate them.

Choose from more than 700 adapters, including Philips Hue, KNX, tado, Daikin, Fronius, WLED, and Telegram. Each adapter connects a brand, protocol, or service, so a sensor from one maker can switch a light from another.

Build automations by snapping blocks together in Blockly, set up simple if-then rules, or write JavaScript and TypeScript. For example:

- Turn on the lights and heating when you come home
- Get a message when the washing machine has finished
- Record readings from sensors and energy meters over time

After installing, open ioBroker and follow the setup wizard. The admin interface is protected by your Runtipi login.

On Runtipi, ioBroker runs on an isolated network: add devices by their IP address, as automatic discovery can't see your home network. Devices that need to connect to ioBroker themselves, such as Shelly devices or anything using ioBroker as its MQTT broker, can't reach it. Adapters that serve their own web pages on other ports, such as vis dashboards, can't be opened from other devices. USB devices such as Zigbee or Z-Wave sticks aren't passed through, so use network-based gateways instead.

## Links
- **Upstream Version**: `12.0.0`
- **Website**: https://www.iobroker.net/
- **Source Repository**: https://github.com/ioBroker/ioBroker
- **Support**: https://forum.iobroker.net
