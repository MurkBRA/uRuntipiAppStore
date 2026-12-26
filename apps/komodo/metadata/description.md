# Komodo

> Deploy and manage Docker apps on all your servers

Komodo is a web panel for running Docker apps on one server or many. Deploy apps, keep them up to date, and see how every machine is doing from one place. There is no limit on how many servers you can connect.

- Deploy Docker Compose stacks you write in the browser or keep in a Git repo
- Check for newer images, and redeploy automatically if you want
- Build your own images from a Dockerfile or a Git repo
- Chain tasks such as backups, updates and clean-ups, and run them on a schedule you write in plain English
- See CPU, memory and disk use for each server, and get alerts through Discord, Slack, ntfy, Pushover or a webhook
- Read logs and open a terminal on your servers and containers
- Add other users and choose what each of them can see and do

Komodo has its own Docker engine, so it doesn't show or change the apps you installed from the Runtipi App Store. To manage another machine, install Komodo's small Periphery agent on it, then add it as a server using its address.

Keep your apps' data in named Docker volumes. Folders mapped from the host may not survive a restart.

## Links
- **Upstream Version**: `2.4.0-1`
- **Website**: https://komo.do/
- **Source Repository**: https://github.com/moghtech/komodo
- **Support**: https://github.com/moghtech/komodo/issues
