# R54-T008: Day 9 Higher-Order Pipeline (Failure-and-Recovery Lab)

## Goal

Filter paid orders, map their totals, and reduce to a grand total using JavaScript higher-order array methods (`filter`, `map`, `reduce`).

- `paid 10, unpaid 20, paid 5` → `15`
- `no paid orders` → `0`

## Failure-and-Recovery Focus

The pipeline session in [`example.js`](./example.js) processes batches sequentially without restarting:

1. **Empty state:** A batch with no paid orders evaluates to `0` (`state: 'empty'`).
2. **Error state:** An invalid batch (e.g., `null` or a non-finite `total`) is caught and recorded (`ok: false, state: 'error'`) without terminating the session.
3. **Recovery:** The next valid batch (`paid 10, unpaid 20, paid 5`) succeeds in the same session (`state: 'recovered'`, `grandTotal: 15`).

## Prerequisites

- Node.js (uses built-in `node:test` and `node:assert/strict`; no external dependencies).

## Run

From the repository root:

```sh
node 09_Day_Higher_order_functions/applied-labs/r54-t008/example.js
node --test 09_Day_Higher_order_functions/applied-labs/r54-t008/example.test.mjs
```
