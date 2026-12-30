# Portainer Business

> Manage Docker containers as a team, with roles and activity logs

Portainer Business Edition needs a license key from Portainer. You'll be asked for it after you sign in for the first time. Portainer offers a free license for up to 3 nodes at portainer.io/take-3. It lasts a year and can be renewed for free.

⚠️ Make sure to only use named Docker volumes for your stacks and containers. Data in bind-mounted volumes will be lost when the Portainer app is restarted or updated.

Watch out for port conflicts between your custom Docker containers and your Runtipi apps.

Portainer Business Edition lets you run Docker containers and Docker Compose stacks from your browser, and share that work with other people without giving everyone full control. It does everything the free Portainer app does, and adds:

- Roles: choose what each person or team can do, from full control to read-only access.

- Image update indicators: see which containers and stacks have a newer image available.

- Activity and login logs: see who changed what and when, and export it as CSV.

- Alerts: hear about failed logins or a failed settings backup through Slack, Microsoft Teams, email or a webhook.

- Webhooks: use a private link to pull the latest image and redeploy a container or stack.

- Scheduled backups: save Portainer's own settings on a schedule. This does not back up your containers or volumes.

If you don't need these features, install the free Portainer app instead. It doesn't need a license.

Portainer on Runtipi is for power users, follow these best practices to avoid issues:

1. Data persistence: Make sure to only use named Docker volumes for your stacks and containers. Data in bind-mounted volumes will be lost when the Portainer app is restarted or updated.

2. Port management: Watch out for potential port conflicts between your custom containers and Runtipi' service containers, apps you have installed from the Runtipi App Store or Community App Stores, and any apps you go to install in the future.

3. Container restart policy: Set your containers to "unless-stopped" or "always" restart policies. This will allow your containers to restart automatically when the Portainer app is restarted or updated.

4. Web access to containers: Access your custom containers in your browser at <IP-DO-SERVIDOR>, followed by the container's port. For example, for a container with a web UI running on port 4545, navigate to <IP-DO-SERVIDOR>:4545 to access it.

5. To use external API clients or incoming webhooks, first set a strong, unique Portainer admin password. Then turn off “Require Runtipi login” in the app’s settings on Runtipi.

## Default Credentials
- **Username**: `admin`
- **Password**: `changeme`

## Links
- **Upstream Version**: `2.45.6`
- **Website**: https://www.portainer.io
- **Source Repository**: https://www.portainer.io
- **Support**: https://www.portainer.io/resources/get-support
