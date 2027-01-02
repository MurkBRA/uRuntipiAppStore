# LibreDB Studio

> Query and explore PostgreSQL, MySQL, MongoDB and many more databases

LibreDB Studio is a database IDE that runs on your Runtipi and opens in your browser. There's nothing to install on your computer, and your databases never need to be reachable from the internet.

Connect to PostgreSQL, MySQL, MariaDB, SQLite, MongoDB, Redis, ClickHouse, SQL Server, DuckDB and many more. Write queries with autocompletion, read EXPLAIN plans, and chart or pivot results without leaving the tab. Browse tables and indexes, compare schemas, see how tables relate in an ER diagram, and keep an eye on sessions and slow queries. A sample database is included so you can try it right away.

Your saved connections and query history are stored in the app's own data folder on your Runtipi.

AI features are optional and work with Gemini, OpenAI, the Ollama app on your Runtipi, or any OpenAI-compatible endpoint. To set one up, right-click LibreDB Studio on your home screen and open Settings > Advanced > Environment variables. With a local model, your prompts, schema and data stay on your network.

## Default Credentials
- **Username**: `admin@libredb.org`
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Links
- **Upstream Version**: `2.9.0`
- **Website**: https://libredb.org
- **Source Repository**: https://github.com/libredb/libredb-studio
- **Support**: https://github.com/libredb/libredb-studio/issues
