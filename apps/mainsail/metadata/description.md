# Mainsail

> Control your Klipper 3D printers from any browser

Mainsail is a control panel for 3D printers that run Klipper. Start a print, watch it on camera, change the temperature, and pause or cancel from any browser on your network.

**All your printers on one page.** See the progress, temperatures and camera of each one, and switch between them.

**A 3D view of every print.** Step through a G-code file layer by layer before you start it.

**A map of your bed.** A 3D heightmap shows where the bed is high and where it is low.

**A record of every print.** Look back at how long each one took and how much filament it used.

**Klipper's settings, too.** Edit config files, run macros and use the console without connecting over SSH.

**Connecting a printer**

Your printer needs Klipper and Moonraker, and it must be on the same network. In its moonraker.conf file, add http://<IP-DO-SERVIDOR>:8070 on its own indented line under cors_domains in the [authorization] section, then restart Moonraker. If you open Mainsail at another address, add that one as well.

Then add the printer in Mainsail by its hostname or IP address. Printers are saved in the browser, so add them again on each device you use.

## Links
- **Upstream Version**: `2.20.0`
- **Website**: https://docs.mainsail.xyz/
- **Source Repository**: https://github.com/mainsail-crew/mainsail
- **Support**: https://docs.mainsail.xyz/faq/getting-help
