# TokenMap Index

> How many tokens do popular open-source repos weigh, and how much of that is noise?

![The TokenMap Index leaderboard](./docs/leaderboard.png)

**Live:** https://lucarovito60.github.io/tokenmap-index/

A weekly scan of popular repositories with [repo-tokenmap](https://github.com/LucaRovito60/repo-tokenmap). For each one: estimated total tokens, the share taken by lockfiles and generated files, the heaviest files, and an interactive treemap.

## Why

AI coding agents work inside a limited context window. This index shows, with real numbers, where the weight sits in the codebases many of us work on, and how much of it is files an agent rarely needs to read.

## Add the badge to your README

[![Estimated tokens](https://lucarovito60.github.io/tokenmap-index/badges/facebook__react.svg)](https://lucarovito60.github.io/tokenmap-index/repo/facebook/react/) ← the badge for `facebook/react`.

If your repository is in the index, its page has a ready-made snippet:

```md
[![Estimated tokens](https://lucarovito60.github.io/tokenmap-index/badges/<owner>__<name>.svg)](https://lucarovito60.github.io/tokenmap-index/repo/<owner>/<name>/)
```

The badge is a static SVG refreshed by the weekly scan.

## How the numbers are produced

1. Every Monday a GitHub Action shallow-clones each repo in [`repos.config.ts`](./repos.config.ts) at its latest commit.
2. It runs `repo-tokenmap <dir> --json` (pinned in `package.json`), which counts every text file the repo's `.gitignore` keeps with the `o200k_base` tokenizer and tags lockfiles, SVGs and similar files as noise.
3. A small summary per repo is committed to [`data/summaries/`](./data/summaries); the site is built from those and deployed to GitHub Pages.

Each repo page shows the scan date, the commit SHA and the tool version, so any number can be reproduced with `npx repo-tokenmap`. Other models' tokenizers count differently.

All figures are **estimates**. A large number is not a judgement of a project: big repos are big.

## Suggest a repository

Open a pull request that adds one line to [`repos.config.ts`](./repos.config.ts).

## Run it locally

Requires Node.js 22.23 or later.

```sh
npm install
npm run scan -- pallets/flask   # scan one repo (or: npm run scan:all)
npm run dev                     # http://localhost:4321/tokenmap-index/
npm test
npm run build
```

Cloned repos, full JSON reports, treemaps and badges are build artefacts and stay out of git.

## License

[MIT](./LICENSE)
