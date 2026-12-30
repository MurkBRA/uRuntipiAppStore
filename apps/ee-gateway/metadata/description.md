# EE Gateway

> Self-hosted Bluetooth gateway for open BLE networks

EE Gateway lets your Runtipi listen for small Bluetooth tags nearby, the kind fitted to parcels, pallets, tools and sensors, and pass their messages on so their owners know where they are.

Tags like these can't reach the internet by themselves. When one comes within about 300 feet, EE Gateway picks up its message over Bluetooth, adds your gateway's location and sends it on through encryptedenergy.com. Hubble Network is supported today, with more networks planned.

Messages are encrypted before they leave the tag. You see an anonymous ID, its signal strength and when it was heard, never who owns the tag or what it says.

The first gateway to relay a tag earns 1 sat for that tag that day. Encrypted Energy pays out over Lightning once you reach 1,000 sats, and your earnings appear in your encryptedenergy.com account rather than in the app.

To set it up, paste an API token from a free encryptedenergy.com account and set your gateway's location by address, map pin or USB GPS dongle. That location is shared with encryptedenergy.com and the network, and the right block is accurate enough. In quiet areas the first tag can take days, so the dashboard tells you when the radio is working and simply waiting.

EE Gateway needs a device with Bluetooth. It only picks up tags from supported networks, not AirTags or your own smart home sensors.

EE Gateway is free and open source (GPL-3.0-only), built by encryptedenergy.com.

## Links
- **Upstream Version**: `0.10.8-patch.1`
- **Website**: https://encryptedenergy.com
- **Source Repository**: https://github.com/Encrypted-Energy/gateway
- **Support**: https://github.com/Encrypted-Energy/gateway/issues
