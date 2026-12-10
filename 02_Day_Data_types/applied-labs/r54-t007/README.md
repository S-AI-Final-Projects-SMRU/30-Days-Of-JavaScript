# R54-T007: Day 2 Explicit Type Conversion — Numeric Form Value

This applied lab demonstrates explicit string-to-number casting (`Number()`) for form inputs without falling into JavaScript's `Number("") === 0` trap.

## Worked Explanation (Input → Intermediate State → Output)

| Input | Intermediate: `trimmed` | Intermediate: `isEmptyAfterTrim` | Intermediate: `Number(trimmed)` | Output |
| --- | --- | --- | --- | --- |
| `" 12 "` | `"12"` | `false` | `12` (`isFinite: true`) | `{ ok: true, value: 12 }` |
| `""` | `""` | `true` | skipped (would coerce to `0`) | `{ ok: false, value: null, reason: "empty string" }` |
| `"hello"` | `"hello"` | `false` | `NaN` (`isFinite: false`) | `{ ok: false, value: null, reason: "not a finite number" }` |
| `"0"` | `"0"` | `false` | `0` (`isFinite: true`) | `{ ok: true, value: 0 }` |

### Why this works

1. `rawInput.trim()` removes surrounding whitespace so `" 12 "` normalizes to `"12"`.
2. Checking `trimmed === ''` before calling `Number(trimmed)` rejects `""` and `"   "` explicitly instead of letting `Number("")` produce `0`.
3. `Number.isFinite(numberCast)` rejects `NaN` (such as `"hello"`) as well as non-finite values like `"Infinity"`, while accepting `"0"` as `0`.

## Run Locally

```sh
node 02_Day_Data_types/applied-labs/r54-t007/example.js
node --test 02_Day_Data_types/applied-labs/r54-t007/example.test.mjs
```
