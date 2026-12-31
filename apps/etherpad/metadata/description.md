# Etherpad

> Write documents together in real time

Etherpad is a collaborative text editor that everyone can type in at the same time.

To let people without your Runtipi password join in or open a read-only link, right-click Etherpad on your Runtipi home screen, open Settings and turn off "Require Runtipi login". Etherpad has no accounts of its own, so anyone who can reach it can then create documents, and open and edit any document whose name they know or guess. The admin panel still asks for its own password.

Each person picks a color, and everything they write is highlighted in it, so you can always see who wrote what. It works well for meeting notes, plans, shopping lists, agendas and first drafts.

Etherpad keeps the whole history of every document. Press play to watch it being written from the first word, drag the slider to any moment, and star the versions you want to find again.

What you can do:
- Write together live, on a computer or a phone
- Chat right next to the text
- Share a read-only link when people should read but not edit
- Import text and HTML files, and export to Word, HTML or plain text
- Switch to dark mode, and change the language or font
- Install plugins from the admin panel to add things like headings

The admin panel is at http://<IP-DO-SERVIDOR>:9002/admin/. To see its login, right-click Etherpad on your Runtipi home screen, open Settings and find "Default credentials".

## Default Credentials
- **Username**: `admin`
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `3.4.0`
- **Website**: https://etherpad.org/
- **Source Repository**: https://github.com/ether/etherpad
- **Support**: https://github.com/ether/etherpad/issues
