# Executor

> Connect any AI agent to every tool

Executor is an open-source integration layer for AI agents. Configure MCP servers, OpenAPI specifications, GraphQL APIs, authentication, and per-tool policies once, then share the resulting tool catalog with any MCP-compatible agent.

Open Executor after installation and create the owner account. The first account becomes the owner; after setup, new users can only join with single-use invite links created from the Admin page.

Executor runs as a single container with an embedded SQLite database and QuickJS sandbox. Sandboxed tools cannot access loopback or private network addresses by default. All application data, credentials, encryption keys, and policies remain on your Runtipi.

## Links
- **Upstream Version**: `1.6.11-patch.1`
- **Website**: https://executor.sh
- **Source Repository**: https://github.com/UsefulSoftwareCo/executor
- **Support**: https://github.com/UsefulSoftwareCo/executor/issues
