# Gitingest

> Turn any Git or GitHub repo into text your AI can read

Gitingest turns a Git repository into one plain text digest you can give to ChatGPT, Claude, a local model or any other AI. Paste a link, press Ingest, and get the codebase in one place instead of copying files one by one.

What you get:
- A summary with the number of files and an estimated token count
- The directory tree
- The contents of the files, one after another
- A single text file to download

The Copy buttons work when you open Gitingest at https://<IP-DO-SERVIDOR>:8895, where your browser may show a privacy warning the first time. At the usual http address, select the text and copy it by hand.

Leave out what your AI doesn't need. Click files in the tree to exclude them, include or exclude by pattern such as *.md or src/, and set a maximum file size from 1 kB to 100 MB. Ingest again to see the new token count.

There's a shortcut for GitHub too. On any public repository's page, replace https://github.com with http://<IP-DO-SERVIDOR>:8895 in the address bar and Gitingest starts on its own. Links from GitLab and Codeberg also work, and so do GitHub links to a specific branch or folder.

Gitingest needs an internet connection to fetch repositories, and its web page includes the developer's usage analytics.

## Links
- **Upstream Version**: `0.3.1`
- **Website**: https://gitingest.com/
- **Source Repository**: https://github.com/cyclotruc/gitingest
- **Support**: https://github.com/cyclotruc/gitingest/issues
