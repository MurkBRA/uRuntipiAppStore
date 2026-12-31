# Dockhand

> Manage Docker containers and Compose stacks from one place

Dockhand is a web interface for managing Docker. Start, stop and inspect containers, follow logs in real time, open a terminal inside any container, and browse or edit the files in containers and volumes. Deploy multi-container apps as Compose stacks with a built-in editor, or pull stacks straight from a Git repository and keep them in sync.

It also tracks image updates, runs scheduled clean-up and update tasks, and can manage other Docker hosts alongside the one built into this app. To scan images for known vulnerabilities, choose a scanner in the environment's settings first.

Dockhand on Runtipi runs its own separate Docker engine, already added as the "Runtipi" environment. It does not show or control your Runtipi apps, and containers you create here are independent of them.

You can change the password and add more users under Settings > Authentication.

A few things to know when running containers on Runtipi:

- Keep data in named volumes, or in folders relative to the stack (for example ./config). Data stored at other host paths is lost when the app restarts or updates.
- Choose ports that are not used by your Runtipi apps. A container that publishes port 5050 is reachable at http://<IP-DO-SERVIDOR>:5050.
- Set a restart policy of "unless-stopped" or "always" so your containers come back after Dockhand restarts or updates.
- If you back up to a local folder, choose one under /app/data, such as /app/data/backups. Backups stored at other local paths are lost when the app restarts or updates.

Dockhand is free for personal and home use. Businesses need a commercial licence from the developer.

## Default Credentials
- **Username**: Optional during installation via `APP_ADMIN_USERNAME`. If left blank, defaults to `tipi`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `1.0.62`
- **Website**: https://dockhand.pro
- **Source Repository**: https://github.com/Finsys/dockhand
- **Support**: https://github.com/Finsys/dockhand/issues
