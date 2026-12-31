# GitLab

> Git hosting, code review and CI/CD in one place

GitLab is a complete home for software projects that you host yourself. Git repositories, issues, code review and CI/CD pipelines share one workflow, so a piece of work can go from first idea to release without switching tools.

Features:

- Public and private repositories with branches, tags, forks and releases
- Issues with labels, milestones and time tracking, plus boards to plan the work
- Merge requests with line-by-line review, suggested changes and discussions
- A full code editor in the browser
- CI/CD pipelines that build, test and deploy your code. They need a separate GitLab Runner, which this app does not include
- Package registry for npm, PyPI, Maven, NuGet and more
- A wiki and snippets for each project
- Groups and roles to control who can see and change each project
- Mirroring to push a copy of a repository to another Git server
- REST and GraphQL APIs, and webhooks for connecting other tools
- Push and pull over HTTP or SSH (port 2424)

GitLab needs a lot of memory. Plan for at least 8 GB of RAM. The first start can take 15 to 20 minutes on slower devices.

## Default Credentials
- **Username**: `root`
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- **SSH Port**: `2424` (mapped to container port `22`)

## Links
- **Upstream Version**: `19.7.0`
- **Website**: https://about.gitlab.com
- **Source Repository**: https://gitlab.com/gitlab-org/omnibus-gitlab/tree/master/docker
- **Support**: https://gitlab.com/gitlab-org/omnibus-gitlab/-/issues
