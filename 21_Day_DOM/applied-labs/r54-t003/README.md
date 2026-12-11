# Day 21 Applied Lab (`R54-T003`): DOM List Rendering & Reference Comparison

Added applied lab demonstrating safe DOM list rendering with `textContent`, a visible empty state (`No items`), and an independent reference model + expected-result table comparison.

## Files

- `index.html`: Minimal local UI with preset triggers (`Load 3 records`, `Load []`, `Load <script> string`), empty-state banner, and target `<ul>`.
- `example.js`: Renders supplied arrays using `document.createElement('li')` and `li.textContent = String(record)`, toggling `[data-testid="empty-state"]` when the list is empty.
- `reference.js`: Independent simpler reference implementation (`referenceRenderModel`) and `EXPECTED_RESULT_TABLE` for comparing against the live DOM output.
- `check.mjs`: Automated Playwright verification script (serves the lab locally over HTTP, compares live DOM output against `referenceRenderModel` and `EXPECTED_RESULT_TABLE`, rejects console/page errors, and exits non-zero on failure).

## Contract

- Three records (`['Alpha', 'Beta', 'Gamma']`) produce three `<li>` items with exact text.
- An empty list (`[]`) shows the visible `No items` empty state and renders zero `<li>` items.
- A `<script>` string is displayed literally as text via `textContent` without injecting child elements or executing scripts.

## Run Checks

In a clean environment, install the locked `@playwright/test` dependency and Chromium browser before running the published check command from the repository root:

1. Install dependencies and Chromium:
   ```bash
   cd 21_Day_DOM/applied-labs/r54-t003 && npm ci && npx playwright install chromium
   ```
2. Run the published check command from the repository root:
   ```bash
   node 21_Day_DOM/applied-labs/r54-t003/check.mjs
   ```
