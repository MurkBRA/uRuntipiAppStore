# tela

> A team wiki you and your AI agents write together, in plain markdown

tela is a team wiki where every page is plain markdown. Your team writes together in real time, and AI agents such as Claude Code or Cursor can read, create and edit pages too.

What you can do:

- Write together live, with each person's cursor on the page, comments and @mentions.
- Build pages from blocks such as callouts, stat tiles, kanban boards, timelines, charts and diagrams. Each one is still plain markdown, and any page can be edited as raw markdown.
- Connect AI agents to the built-in MCP server with a personal API key. Pages and comments written by an agent are labelled, so you always know who wrote what.
- Find anything with full-text search across all your spaces, and see how pages link together in the graph view.
- Mount your spaces as a folder on your computer with rclone over WebDAV and edit pages in any app. Changes sync both ways.
- Keep pages in spaces with their own members.

Ask, Atlas and semantic search need a separate AI model that tela on Runtipi isn't set up to use, so they stay switched off.

All your pages stay on your Runtipi. tela is open source (AGPL-3.0).

## Default Credentials
- **Username**: Optional during installation via `TELA_ADMIN_USERNAME`. If left blank, defaults to `tipi`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `0.12.6`
- **Website**: https://telawiki.com
- **Source Repository**: https://github.com/zcag/tela
- **Support**: https://github.com/zcag/tela
