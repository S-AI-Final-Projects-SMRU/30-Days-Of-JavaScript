# R54-T008 Verification Evidence

- **Task:** `R54-T008` — Day 9: higher-order pipeline — failure-and-recovery lab
- **Branch:** `R54-T008` (from `master` at `b143737586aa17d7afc2e31d0b257c40512913d7`)
- **Prerequisites:** Node.js (`node:test` and `node:assert/strict`, no external dependencies)
- **Example Command:** `node 09_Day_Higher_order_functions/applied-labs/r54-t008/example.js`
- **Test Command:** `node --test 09_Day_Higher_order_functions/applied-labs/r54-t008/example.test.mjs`
- **Exit Code:** `0`

## Tool Versions

- **Node.js:** `v24.18.0`
- **npm:** `11.16.0`
- **OS:** macOS (`arm64`)

## Inputs, Expected vs Actual Results

| Check | Inputs | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| 1. Core filter/map/reduce contract | `paid 10, unpaid 20, paid 5`; `unpaid 20`; `[]` | `15`; `0`; `0` | `15`; `0`; `0` | PASS |
| 2. Session empty/error & recovery | `[unpaid 20]`, `null`, `[paid 10, unpaid 20, paid 5]` | Empty (`0`), Error (`orders must be an array`), Recovered (`15`) | Exact match for all 3 batches in one session | PASS |
| 3. Recovery after invalid order total | `[{ id: 'ord-x', status: 'paid', total: NaN }]`, then valid mixed orders | Error (`state: 'error'`), then Recovered (`grandTotal: 15`, history length `2`) | Exact match | PASS |

## Raw Command Output

```text
{"batch":1,"label":"empty-no-paid-orders","ok":true,"state":"empty","paidCount":0,"grandTotal":0}
{"batch":2,"label":"error-invalid-batch","ok":false,"state":"error","error":"orders must be an array"}
{"batch":3,"label":"recovery-valid-orders","ok":true,"state":"recovered","paidCount":2,"grandTotal":15}
✔ paid 10, unpaid 20, paid 5 gives 15 and no paid orders gives 0 (0.289166ms)
✔ demonstrates empty state, error state, and recovery without restarting the session (0.665333ms)
✔ session recovers cleanly after an invalid order total as well (0.075ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 34.090166
```
