# Arcane

> Run and manage your own Docker containers

Arcane is a web app for running and managing your own Docker containers. Use it for anything that isn't in the Runtipi App Store: a game server, a Discord bot, your own website, or a project you're still building.

Arcane on Runtipi has its own Docker engine, kept separate from Runtipi. It only manages the containers you create in it, and doesn't see your other Runtipi apps.

- Start, stop, restart and update containers, with live logs, CPU and memory use, and a shell for each one
- Write Compose files in a built-in editor, or paste a docker run command and let Arcane convert it
- See which images have updates, then update one project or all of them
- Browse and edit the files inside your volumes
- Manage images, networks and ports, and see how your containers connect on a map
- Get notified about image updates through Discord, Telegram, Slack, ntfy, email and more

⚠️ Keep your data in named Docker volumes. Anything stored in a bind mount is lost when Arcane restarts or updates.

Good to know:

- Set each container's restart policy to "unless-stopped" or "always", so it comes back after Arcane restarts or updates.
- Open a container's web page at <IP-DO-SERVIDOR> followed by its port, for example http://<IP-DO-SERVIDOR>:5050.
- Pick ports that your Runtipi apps don't already use.

## Default Credentials
- **Username**: `arcane`
- **Password**: `arcane-admin`

## Links
- **Upstream Version**: `2.17.3-patch.2`
- **Website**: https://getarcane.app/
- **Source Repository**: https://github.com/getarcaneapp/arcane
- **Support**: https://github.com/getarcaneapp/arcane/issues
