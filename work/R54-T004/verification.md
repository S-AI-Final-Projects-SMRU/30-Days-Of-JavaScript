# R54-T004 Verification Evidence

- **Task:** `R54-T004` — Day 7: function defaults — state/invariant lab
- **Branch:** `R54-T004` (from `master` at `b143737586aa17d7afc2e31d0b257c40512913d7`)
- **Prerequisites:** Node.js with built-in `node:test` and `node:assert/strict` (no extra dependencies)
- **Example Command:** `node 07_Day_Functions/applied-labs/r54-t004/example.js`
- **Automated Check Command:** `node --test 07_Day_Functions/applied-labs/r54-t004/example.test.mjs`
- **Exit Code:** `0`

## Tool Versions

- **Node.js:** `v24.18.0`
- **OS:** macOS (`arm64`)

## Inputs, Expected vs Actual Results

| Check | Inputs | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| 1. Explicit language greeting | `greet('Ada', 'en')` | `'Hello, Ada!'` | `'Hello, Ada!'` | PASS |
| 2. Default language when omitted | `greet('Ada')`, `greet('Ada', undefined)` | Uses `DEFAULT_LANGUAGE = 'en'` and returns `'Hello, Ada!'` | `'Hello, Ada!'` for both calls | PASS |
| 3. Blank / non-string name rejection | `''`, `'   '`, `'\t\n'`, `null`, `undefined` | Throws `Error` matching `/Blank name is rejected/` | Throws `Error('Blank name is rejected: name must be a non-empty string.')` for all 5 cases | PASS |
| 4. State-to-output invariant across sequence | `createGreetingSession()` with `('Ada', 'en')`, `('Ada')`, `('   ')`, `('Grace', 'es')`, `('')` | `history.length === acceptedCount`, `totalAttempts === acceptedCount + rejectedCount`, rejected calls do not mutate `history` or `lastGreeting`, and every entry matches `greet(entry.name, entry.language)` | All assertions passed (`acceptedCount=3`, `rejectedCount=2`, `totalAttempts=5`, `lastGreeting='Hola, Grace!'`) | PASS |

## Raw Command Output

```text
▶ Day 7 applied lab (R54-T004): function defaults & state/invariant
  ✔ returns "Hello, Ada!" for name=Ada and language=en (0.326ms)
  ✔ uses default language "en" when language is omitted or undefined (0.067083ms)
  ✔ rejects blank or non-string names (0.604583ms)
  ✔ maintains the input/state-to-output invariant across a short sequence of operations (0.595ms)
✔ Day 7 applied lab (R54-T004): function defaults & state/invariant (2.211042ms)
ℹ tests 4
ℹ suites 1
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 35.095667
```
