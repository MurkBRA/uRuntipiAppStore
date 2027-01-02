# Gitea Mirror

> GitHub backup that mirrors your repos to Gitea

Gitea Mirror copies your GitHub repositories to Gitea or Forgejo on your Runtipi and keeps them in sync, so you still have them if a project disappears or you lose access to your account. It can also mirror from GitLab, Gitea, Forgejo and Codeberg.

Mirror your public and private repositories, whole organizations and starred projects. From GitHub it can also copy issues, pull requests (saved as issues), releases and wikis. Turn on Automatic Syncing to keep everything current and find new repositories. If a force push rewrites history on GitHub, it can save a snapshot first, so you can restore the old version.

Install Gitea or Forgejo first. For the Gitea app, use `http://gitea:8085` as the server URL. For Forgejo, use `http://forgejo:8101`.

Your Gitea or Forgejo access token needs:
  - write:repository
  - read:user
  - write:organization (to create organizations, including the one for starred projects)
  - write:issue (for issues and pull requests)


For GitHub, use a classic token with the repo and read:org scopes.

## Links
- **Upstream Version**: `3.102.2`
- **Website**: https://github.com/raylabshq/gitea-mirror
- **Source Repository**: https://github.com/raylabshq/gitea-mirror
- **Support**: https://github.com/raylabshq/gitea-mirror/issues
