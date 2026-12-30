# OpenThread Border Router

> Thread border router for Home Assistant and Matter

Thread is the low-power wireless network inside many newer smart home devices, such as locks, sensors, lights, plugs and thermostats. These devices can't join your Wi-Fi by themselves. They need a Thread border router to reach the rest of your home.

This app turns your Runtipi and a USB Thread radio into that border router. Your devices connect to Home Assistant over a Thread network you own, with no HomePod, Nest Hub or other vendor hub in between. A built-in dashboard shows a map of the network and how strong each link is.

## What you need

- A USB Thread radio with OpenThread RCP firmware, such as a Home Assistant Connect ZBT-2 or ZBT-1 set up for Thread.
- The Home Assistant app. To add Matter devices, you also need the Matter Server app and the Home Assistant app on your phone.
- IPv6 turned on in your router. Setup checks this for you.

## Setup

1. Plug the radio into your Runtipi and open the app.
2. Choose the radio, check that the IPv6 tests pass, and save. The border router starts by itself.
3. In Home Assistant, add the OpenThread Border Router integration and enter the REST API address shown in the app.
4. In Home Assistant's Thread settings, make this your preferred network, then add your devices from the phone app.

## Good to know

Home Assistant connects to the REST API without a password. Anyone on your local network who can open that address can see your Thread network's credentials and change its settings.

OPENTHREAD and related marks are trademarks of the Thread Group.

## Links
- **Upstream Version**: `0.5.0-patch.1`
- **Website**: https://github.com/ownbee/hass-otbr-docker
- **Source Repository**: https://github.com/ownbee/hass-otbr-docker
- **Support**: https://github.com/ownbee/hass-otbr-docker/issues
