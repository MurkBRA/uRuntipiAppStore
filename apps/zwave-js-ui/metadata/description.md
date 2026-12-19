# Z-Wave JS UI

> Use Z-Wave devices with Home Assistant

Z-Wave JS UI connects your Runtipi to Z-Wave devices such as locks, sensors, switches and thermostats through a Z-Wave USB stick. It runs the Z-Wave JS server that Home Assistant's Z-Wave integration connects to, and gives you a control panel for your Z-Wave network: add and remove devices, change their settings, see how they are connected, update their firmware and troubleshoot problems.

You need a Z-Wave USB stick plugged into your Runtipi.

**Setup**

1. Plug in your Z-Wave stick and open Z-Wave JS UI.
2. Go to Settings > Z-Wave and choose your stick under Serial Port. Prefer the entry that starts with /dev/serial/by-id/.
3. Click the button next to each security key to generate it, and choose your RF Region.
4. Unless you use MQTT, turn off MQTT Gateway further down the same page.
5. Click Save and confirm the restart.

**Connect Home Assistant**

In the Home Assistant app on your Runtipi, go to Settings > Devices & services > Add integration and choose Z-Wave. Replace the suggested URL with ws://127.0.0.1:13000 and submit.

This connection has no password, so it is not exposed to your network: other devices can't use it to control your Z-Wave devices. A Home Assistant running on another device can't connect to it.

**Good to know**

- Your security keys are saved with the app's data. Devices paired securely must be paired again if the keys are lost, so keep a backup of your Runtipi.
- Z-Wave JS UI checks online for firmware updates for your devices, which sends their model and firmware version to the Z-Wave JS project. You can turn this off under Settings > Z-Wave.

## Links
- **Upstream Version**: `11.28.0`
- **Website**: https://zwave-js.github.io/zwave-js-ui
- **Source Repository**: https://github.com/zwave-js/zwave-js-ui
- **Support**: https://github.com/zwave-js/zwave-js-ui/discussions
