# R54-T005 Verification Evidence

- **Task:** `R54-T005` — Day 27: local portfolio navigation — deterministic fixture lab
- **Branch:** `R54-T005` (from `master` at `b143737586aa17d7afc2e31d0b257c40512913d7`)
- **Prerequisites:** `cd 27_Day_Mini_project_portfolio/applied-labs/r54-t005 && npm ci && npx playwright install chromium`
- **Command:** `node 27_Day_Mini_project_portfolio/applied-labs/r54-t005/check.mjs`
- **Exit Code:** `0`

## Tool Versions

- **Node.js:** `v24.18.0`
- **npm:** `11.16.0`
- **Playwright (`playwright` / `@playwright/test`):** `1.65.2`
- **OS:** macOS (`arm64`)

## Inputs, Expected vs Actual Results

| Check | Inputs | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| 1. Pure fixture helpers | `FIXTURE_PROJECTS` (4 items), tag `'dom'`, cleared `null` | Tags sorted; `'dom'` returns `['proj-1', 'proj-3']`; `null` returns all 4 | Exact match on tags, filtered IDs, and cleared IDs | PASS |
| 2. Run 1 (isolated context) | Injected `now` (`2026-01-15T10:00:00.000Z`), in-memory `storage`, `emitEvent`; keyboard `Tab`/`ArrowRight`/`Enter` on nav, `dom` tag, and `Clear filter` | `aria-current="page"` on `projects`; `dom` filters to `['proj-1', 'proj-3']`; clear restores all 4; visible focus outline on every step; 0 console/page errors | Exact match; visible focus confirmed; 0 console/page errors | PASS |
| 3. Run 2 (isolated context) | Fresh browser context with identical injected `now`, `storage`, `emitEvent` and keyboard sequence | Identical DOM, storage, event, and focus behavior with 0 console/page errors | Exact match; visible focus confirmed; 0 console/page errors | PASS |
| 4. Two isolated runs agree | `run1` snapshot vs `run2` snapshot | `assert.deepStrictEqual(run1, run2)` passes | Run 1 and Run 2 snapshots agreed identically | PASS |

## Raw Command Output

```text
PASS: pure fixture helpers filter and collect tags deterministically
PASS: Run 1 keyboard navigation, tag filter, clear, visible focus, and zero errors
PASS: Run 2 keyboard navigation, tag filter, clear, visible focus, and zero errors
PASS: two isolated runs agree identically (clock, storage, events, and DOM state)
ALL 4 CHECKS PASSED
```
