# Day 7 Applied Lab (`R54-T004`): Function Defaults — State & Invariant Lab

Added applied lab demonstrating JavaScript function default parameters (`language = 'en'`), explicit rejection of blank names, and a state-to-output invariant verified across a short sequence of operations.

## Files

- `example.js`: Implements `greet(name, language = 'en')` and `createGreetingSession(defaultLanguage = 'en')` with local greeting templates (`en`, `es`, `fr`).
- `example.test.mjs`: `node:test` + `node:assert/strict` test suite verifying every fixture case and the state/invariant across a sequence of valid and rejected operations.

## Contract

- `name = 'Ada'`, `language = 'en'` returns `'Hello, Ada!'`.
- Omitted `language` defaults to `'en'` (`greet('Ada')` returns `'Hello, Ada!'`).
- Blank `name` (`''`, `'   '`, or non-string) is rejected by throwing an `Error`.

## Invariant

Across any sequence of operations on `createGreetingSession`:
1. `state.history.length === state.acceptedCount` and `state.totalAttempts === state.acceptedCount + state.rejectedCount`.
2. A rejected (blank-name) call throws an `Error` and leaves `state.history` and `state.lastGreeting` unchanged.
3. Every recorded entry's `output` matches `greet(entry.name, entry.language)`.

## Run Checks

Run the example in a fresh process:

```bash
node 07_Day_Functions/applied-labs/r54-t004/example.js
```

Run the automated test suite from the repository root:

```bash
node --test 07_Day_Functions/applied-labs/r54-t004/example.test.mjs
```
