# R54-T006 Verification Evidence

- **Task:** `R54-T006` — Day 12: regex extraction — refactor an applied example
- **Branch:** `R54-T006` (from `master` at `b143737586aa17d7afc2e31d0b257c40512913d7`)
- **Prerequisites:** Node.js (`node:test` and `node:assert/strict`, no external dependencies)
- **Example Command:** `node 12_Day_Regular_expressions/applied-labs/r54-t006/example.js`
- **Test Command:** `node --test 12_Day_Regular_expressions/applied-labs/r54-t006/example.test.mjs`
- **Exit Code:** `0`

## Tool Versions

- **Node.js:** `v24.18.0`
- **OS:** macOS (`arm64`)

## Inputs, Expected vs Actual Results

| Check | Inputs | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| 1. Named capture groups | `'2024-02-29'` | `match.groups` equals `{ year: '2024', month: '02', day: '29' }` | Exact match `{ year: '2024', month: '02', day: '29' }` | PASS |
| 2. Baseline vs refactored parity across fixtures | `'2024-02-29'`, `'2023-02-29'`, `'1900-02-29'`, `'2000-02-29'`, `'2024-13-01'`, `'2024-04-31'`, `'not-a-date'`, `'2024/02/29'`, `20240229` | `2024-02-29` valid, `2023-02-29` rejected, non-matches `null`, and `parseCalendarDate` matches `parseCalendarDateBaseline` on all 9 fixtures | Exact match on all 9 fixtures for both baseline and refactored functions | PASS |
| 3. Extracted responsibility (`isValidCalendarDate`) | `(2024, 2, 29)`, `(2023, 2, 29)`, `(2024, 0, 10)`, `(2024, 4, 31)` | `true`, `false`, `false`, `false` | Exact match `true`, `false`, `false`, `false` | PASS |

## Raw Command Output

```text
2024-02-29 => { valid: true, year: 2024, month: 2, day: 29 }
2023-02-29 => {
  valid: false,
  year: 2023,
  month: 2,
  day: 29,
  reason: 'invalid calendar date'
}
not-a-date => null
✔ regex uses named year, month, and day capture groups (0.748458ms)
✔ baseline and refactored implementations match every fixture result (0.151208ms)
✔ extracted isValidCalendarDate responsibility validates dates directly (0.052416ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 37.786167
```
