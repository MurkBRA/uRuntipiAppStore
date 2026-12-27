#!/usr/bin/env sh

# Update configs
/filebrowser config init
/filebrowser config set --branding.name "Agora Admin File Browser"
/filebrowser users add "${APP_ADMIN_USERNAME:-admin}" "${APP_PASSWORD}"

exec /filebrowser -p 8080 --baseurl "/admin/files"
