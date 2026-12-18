# TokenMap Index

A static site that ranks popular open-source repositories by estimated token weight, using [repo-tokenmap](https://github.com/LucaRovito60/repo-tokenmap). For each repo: total tokens, share of noise (lockfiles, generated files), heaviest files, the interactive treemap, and a README badge.

## How it works

1. A scheduled GitHub Action reads `repos.config.ts`.
2. For each repo: shallow clone into `.cache/`, run `npx repo-tokenmap <dir> --json <file> --out <file> --no-open`.
3. `scripts/` reduces each full JSON report to a small summary in `data/summaries/<owner>__<name>.json` and writes a badge SVG.
4. Astro builds the static site from the summaries; the Action deploys it.
5. The Action commits only the changed summaries.

## Stack

- Astro (static output) + Tailwind CSS + TypeScript (strict)
- Node.js >= 22 (required by repo-tokenmap)
- Scripts in TypeScript, run with Node; no extra runtime
- CI and hosting: GitHub Actions + GitHub Pages (decided in M0)

## Hard rules

- **Zero cost, zero maintenance.** No backend, no database, no paid service, no API keys beyond the Action's built-in `GITHUB_TOKEN`.
- **repo-tokenmap is the only source of numbers.** Never recount tokens here. Read its JSON (`schemaVersion: 1`), ignore unknown fields, fail loudly on a different `schemaVersion`.
- **Commit small files only.** Cloned repos, full JSON reports, treemap HTML and badges are build artefacts and are gitignored. Only `data/summaries/*.json` is committed.
- **Honest numbers.** Every figure is an estimate: show "~" and the tokenizer name, and the scan date and commit SHA on each repo page.
- **Neutral tone.** This is a measurement, not a ranking of quality. No "worst repos", no shaming copy. A large repo is not a bad repo.
- **One failing repo must not break the run.** Log it, keep the previous summary, continue.
- No client-side framework. Sorting and filtering the table is plain TypeScript.
- `_claude/` is private and gitignored: read it (`ROADMAP.md` sets the milestones and their checks), but never edit or commit it.

## Summary file (committed)

Keep it small and stable: `repo`, `category`, `commit`, `scannedAt`, `toolVersion`, `tokenizer`, `totals`, `contextWindows`, `folders`, `insights`, and the top 25 `files`. Stars and description may be added from the GitHub API.

## Conventions

- Language: English for code, identifiers, comments, commits, site copy and README.
- Commits: Conventional Commits, small and focused. Data updates by the Action use `chore(data): ...`.
- Pure functions for reducing reports and rendering badges, with tests; side effects (git, fs, network) at the edges.
- Accessibility: semantic table markup, visible focus, contrast AA, dark mode only.

## Structure

```
repos.config.ts        # the list of repos to scan
scripts/               # scan, reduce, badge generation
data/summaries/        # committed, one small JSON per repo
src/
  lib/                 # load and type the summaries
  components/
  layouts/
  pages/               # index (leaderboard), repo/[owner]/[name]
public/                # static assets; treemaps/ and badges/ are generated
.github/workflows/     # scheduled scan + deploy
```

## Commands

- `npm run scan -- <owner/name> [...]`: scan some repos (`--keep`, `--concurrency n`, `--timeout min`)
- `npm run scan:all`: scan everything in `repos.config.ts`
- `npm run dev` / `npm run build` (build also writes badges via `scripts/assets.ts`)
- `npm test`: Node's built-in test runner on `*.test.ts` (native type stripping, no tsx)
- `npm run check`: `astro check`

## Working style

- Explain non-obvious choices briefly when you make them.
- Test the scan on one small repo before running the full list.
- Run tests and the build before declaring a task done.
