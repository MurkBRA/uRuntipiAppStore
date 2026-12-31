# LeafWiki

> A real wiki app without the heavy stack

LeafWiki is a home for everything you want to find again: how-to guides, house notes, recipes, project docs, a team handbook. Pages live in a tree of sections in the sidebar, and you arrange them by dragging.

Write in Markdown with the finished page beside your text. Tables, checklists, code, callouts, math and Mermaid diagrams appear as you type, and you can attach images and files to any page.

Search the full text of every page, filter by tag, or jump straight to a page by name. Each page shows which other pages link to it, and links that lead nowhere are pointed out.

Give each person their own login as an admin, an editor or a viewer who can only read.

Every page is saved as a plain Markdown file on your Runtipi, so you can read your writing in any text editor, with or without LeafWiki. A full backup is made every day and the last 10 are kept. Already have notes? Import a zip of Markdown files, including an Obsidian vault. Importing is still an early feature, and you review the plan before anything is added.

## Default Credentials
- **Username**: `admin`
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `0.15.2`
- **Website**: https://leafwiki.com/
- **Source Repository**: https://github.com/perber/leafwiki
- **Support**: https://github.com/perber/leafwiki/issues
