# R54-T009: Destructured Configuration — Input-Scale Experiment

Added applied lab for **Day 11: Destructuring and spreading**.

## Goal

Merge configuration `defaults` with explicit `overrides` using destructuring and object spreading while preserving explicit falsy values (`0` and `false`):

- `defaults`: `{ limit: 10, enabled: true }`
- `overrides`: `{ limit: 0, enabled: false }`
- Expected result: `{ limit: 0, enabled: false }`

## Contribution Focus

- Checks three bounded input sizes (`10`, `100`, and `500` repeated configuration merges).
- Asserts correctness for every merged configuration and reports exact operation counts (`mergeCalls`, `keysProcessed`, `preservedFalsyCount`, `fallbackCount`) instead of imposing a wall-clock speed threshold.

## Run

```sh
node 11_Day_Destructuring_and_spreading/applied-labs/r54-t009/example.js
node --test 11_Day_Destructuring_and_spreading/applied-labs/r54-t009/example.test.mjs
```
