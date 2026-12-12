# Day 4 Applied Lab (R54-T010): Score Classification (Regression-Focused)

Added applied lab for [04_Day_Conditionals/04_day_conditionals.md](../../04_day_conditionals.md) practicing `if / else if / else` conditionals and boundary regression testing.

## Contract

- `0..39` -> `'fail'` (`39` -> `'fail'`)
- `40..74` -> `'pass'` (`40` -> `'pass'`, `74` -> `'pass'`)
- `75..100` -> `'distinction'` (`75` -> `'distinction'`)
- Scores outside `0..100` or non-finite/non-numeric inputs throw `RangeError` / `TypeError`.

## Regression Focus

The decisive condition `else if (score < 75)` separates `'pass'` from `'distinction'`. A temporary one-line mutant (`else if (score <= 75)`) is caught by the focused regression test asserting `classifyScore(74) === 'pass'` and `classifyScore(75) === 'distinction'`.

## Run

```sh
node 04_Day_Conditionals/applied-labs/r54-t010/example.js
node --test 04_Day_Conditionals/applied-labs/r54-t010/example.test.mjs
```
