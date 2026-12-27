# tela

> Markdown-native team wiki with live collaboration and first-class AI agents

tela is a self-hostable, markdown-native team wiki. The backend is Go + PostgreSQL; the editor is a React app with live Yjs collaborative editing, so teammates write together in real time. Every page is canonical markdown.

Sign in with the username and password shown in Runtipi.

Highlights:

- Real-time collaborative markdown editor with a rich block palette (callouts, tabs, collapsibles, diagrams, decks).
- Ranked full-text search built in, plus optional semantic search and "ask your docs" when you point tela at an embedding/LLM endpoint.
- A built-in MCP server so AI agents are first-class editors and readers of your wiki, alongside Atlas agent workflows.
- WebDAV sync to edit pages as files from your machine, public/blog spaces, Slidev decks, and PDF export.
- Email-first accounts with self-registration, granular space permissions, and SSO options.

All data stays on your server in PostgreSQL. tela is open source (AGPL-3.0).

## Default Credentials
- **Username**: Configured via `TELA_ADMIN_USERNAME` in your Runtipi app settings (default: `admin`).
- **Password**: Defined during installation via the `APP_PASSWORD` field in your Runtipi app settings.
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `0.12.2`
- **Website**: https://telawiki.com
- **Source Repository**: https://github.com/zcag/tela
- **Support**: https://github.com/zcag/tela
