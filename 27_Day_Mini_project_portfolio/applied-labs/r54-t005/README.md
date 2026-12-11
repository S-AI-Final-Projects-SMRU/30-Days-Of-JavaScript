# Day 27 Applied Lab (`R54-T005`): Local Portfolio Navigation — Deterministic Fixture Lab

> Added applied lab activity for Day 27 (`27_Day_Mini_project_portfolio`). This is not an original numbered exercise.

## Contract

- Keyboard-accessible section navigation (`Tab`, `ArrowLeft`/`ArrowRight`, `Enter`) with visible `:focus-visible` outlines.
- Local fixture project list (`FIXTURE_PROJECTS` in `example.js`, 4 projects, no live network calls).
- Selecting a tag button filters the list to only matching fixture projects and updates `aria-pressed="true"`.
- Activating **Clear filter** restores all 4 fixture projects and resets `aria-pressed="false"`, while keeping focus visible.
- Dependency injection for `now` (clock), `storage` (adapter), `emitEvent` (event recorder), and `projects` (local fixtures), verified across two isolated browser runs that must agree.

## Files

- `index.html` — Portfolio page with semantic landmarks, `:focus-visible` styles, and toolbar/list containers.
- `example.js` — Local fixtures (`FIXTURE_PROJECTS`), pure helpers (`filterProjectsByTag`, `collectTags`), and `initPortfolioApp(...)` with injected `now`, `storage`, and `emitEvent`.
- `check.mjs` — Playwright verification suite running a local HTTP server and comparing two isolated browser contexts.
- `package.json` / `package-lock.json` — Locked Playwright dependency set.

## Run Checks

```bash
cd 27_Day_Mini_project_portfolio/applied-labs/r54-t005
npm ci
npx playwright install chromium
```

Then from the repository root:

```bash
node 27_Day_Mini_project_portfolio/applied-labs/r54-t005/check.mjs
```
