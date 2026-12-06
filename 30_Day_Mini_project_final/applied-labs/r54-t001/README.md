# Day 30 Applied Lab (`R54-T001`): Capstone Task Board

Added applied lab implementing the smallest useful complete example of a local task board with versioned `localStorage` restoration and corrupt-storage recovery.

## Files

- `index.html`: Minimal local UI for adding, completing, and filtering tasks.
- `example.js`: Task board controller with versioned `localStorage` (`r54_t001_task_board`, `version: 1`) and safe fallback when stored data is invalid JSON, has an unsupported version, or has malformed task entries.
- `check.mjs`: Automated Playwright verification script (serves the lab locally over HTTP, runs contract assertions in Chromium, and exits non-zero on failure or console/page errors).

## Contract

- Add two tasks, complete one, reload the page, and filter by `Completed`: only the completed task appears.
- Corrupt `localStorage` payloads (invalid JSON, wrong schema version, malformed task items) reset cleanly to an empty v1 board without uncaught errors and allow new tasks to be saved normally.

## Run Checks

```bash
cd 30_Day_Mini_project_final/applied-labs/r54-t001 && npm ci && npx playwright install chromium
cd ../../..
node 30_Day_Mini_project_final/applied-labs/r54-t001/check.mjs
```
