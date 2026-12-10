# R54-T006: Day 12 — Regex Date Extraction & Validation

An added applied lab for [Day 12: Regular Expressions](../../12_day_regular_expressions.md). This is an original applied activity, not an original numbered exercise.

## Goal

Extract named `year`, `month`, and `day` capture groups from a `YYYY-MM-DD` string and validate the resulting calendar date:

- `2024-02-29` → valid (`{ valid: true, year: 2024, month: 2, day: 29 }`)
- `2023-02-29` → rejected (`{ valid: false, year: 2023, month: 2, day: 29, reason: 'invalid calendar date' }`)
- Non-matching input (e.g., `'not-a-date'`, `'2024/02/29'`) → `null`

## Contribution Focus

Start from a working version (`parseCalendarDateBaseline`), capture its behavior across local fixtures, and extract one clearly named responsibility (`isValidCalendarDate`) in `parseCalendarDate` without changing the contract.

## Run

Run the example in a fresh Node.js process:

```sh
node 12_Day_Regular_expressions/applied-labs/r54-t006/example.js
```

Run the automated test suite (`node:test` and `node:assert/strict`, no external dependencies):

```sh
node --test 12_Day_Regular_expressions/applied-labs/r54-t006/example.test.mjs
```
