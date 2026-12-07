# R54-T002 Verification Evidence

- **Task:** `R54-T002` — Day 16: JSON round trip — boundary-focused lab
- **Branch:** `R54-T002` (from `master` at `b143737586aa17d7afc2e31d0b257c40512913d7`)
- **Commands:**
  - `node 16_Day_JSON/applied-labs/r54-t002/example.js`
  - `node --test 16_Day_JSON/applied-labs/r54-t002/example.test.mjs`
- **Exit Code:** `0` (`node --test` exits non-zero whenever any assertion fails)

## Tool Versions

- **Node.js:** `v26.14.0`
- **Git:** `2.54.0 (Apple Git-157)`
- **OS:** `Darwin 27.2.0 arm64` (macOS)

## Inputs, Expected vs Actual Results

| Check | Inputs | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| 1. Valid `string`/`number`/`boolean`/`null` round-trip | `{ id: 'rec-001', count: 42, active: true, note: null }`, `{ id: 'rec-max', count: 9007199254740991, active: false, note: '' }`, `{ id: 'rec-zero', count: 0, active: false, note: 'boundary zero' }` | Serializes to canonical JSON and parses back to a fresh deep-equal record | Exact JSON match and deep-equal fresh object for all 3 fixtures | PASS |
| 2. Unsupported `BigInt` rejection | `{ id: 'rec-bigint-1', count: 42n, active: true, note: null }`, `{ id: 'rec-bigint-2', count: 9007199254740993n, active: false, note: 'over MAX_SAFE_INTEGER' }` | Throws `JsonRoundTripError` (`ERR_UNSUPPORTED_BIGINT`, `field: 'count'`, `receivedType: 'bigint'`) | Exact match: `JsonRoundTripError` with `ERR_UNSUPPORTED_BIGINT` | PASS |
| 3. Empty & whitespace-only inputs | `{}`, `id: '' / '   ' / '\n\t'`, JSON `'' / '   ' / '\n\t  '`, `'{}'` | Throws `ERR_EMPTY_RECORD`, `ERR_EMPTY_FIELD`, `ERR_EMPTY_JSON_INPUT`, `ERR_EMPTY_RECORD` | Exact error codes thrown for every empty/whitespace case | PASS |
| 4. Non-object, syntax, missing, unknown, & wrong-type inputs | `null`/`[]`/primitives, non-string JSON, `'{"id": "rec-bad"'`, `'[]'`, missing `note`, extra `extra`, string `"1"` for `count` | Throws `ERR_INVALID_RECORD`, `ERR_INVALID_JSON_INPUT`, `ERR_INVALID_JSON_SYNTAX`, `ERR_MISSING_FIELD`, `ERR_UNKNOWN_FIELD`, `ERR_SCHEMA_VALIDATION` | Exact error codes thrown for all invalid inputs | PASS |
| 5. Unpreservable JSON values | `NaN`, `Infinity`, `-Infinity`, `-0`, `undefined`, `() => 'fn'`, `Symbol('sym')`, `Date`, `Map`, `Set` | Throws `ERR_NON_FINITE_NUMBER`, `ERR_NEGATIVE_ZERO`, `ERR_UNSERIALIZABLE_VALUE`, `ERR_SCHEMA_VALIDATION` | Exact error codes thrown preventing silent coercion or omission | PASS |
| 6. Documented schema & unpreservable categories | `REQUIRED_KEYS`, `UNPRESERVABLE_JSON_VALUES` | 4 required keys and all 7 unpreservable JSON value categories documented | Exact match: `['id', 'count', 'active', 'note']` and 7 categories | PASS |
| 7. Fresh-process standalone run | `node 16_Day_JSON/applied-labs/r54-t002/example.js` | Exits `0` and prints valid round-trip plus documented rejections | Exited `0` with expected round-trip and rejection output | PASS |

## Raw Command Output

```text
Valid round-trip JSON: {"id":"rec-001","count":42,"active":true,"note":null}
Valid round-trip object: { id: 'rec-001', count: 42, active: true, note: null }
Rejected (BigInt value) -> [ERR_UNSUPPORTED_BIGINT] Field "count" has unsupported type "bigint". JSON cannot serialize BigInt values without precision or type loss.
Rejected (Empty object) -> [ERR_EMPTY_RECORD] Record cannot be empty. Required fields: id, count, active, note.
Rejected (Empty JSON string) -> [ERR_EMPTY_JSON_INPUT] JSON input cannot be an empty or whitespace-only string.
Rejected (Non-finite number) -> [ERR_NON_FINITE_NUMBER] Field "count" must be a finite number; JSON.stringify silently turns Infinity into null.
Documented unpreservable JSON value categories: 7
✔ round-trips valid string/number/boolean/null records identically (0.563292ms)
✔ rejects unsupported BigInt with documented ERR_UNSUPPORTED_BIGINT error (0.207083ms)
✔ rejects empty and whitespace-only inputs on both serialize and deserialize boundaries (0.099209ms)
✔ rejects non-objects, malformed JSON, missing fields, unknown fields, and wrong types (0.373ms)
✔ rejects values JSON cannot preserve cleanly (NaN, Infinity, -0, undefined, function, symbol, Date, Map) (0.564042ms)
✔ documents unpreservable JSON value categories and schema keys (0.0485ms)
✔ standalone example.js executes cleanly in a fresh process (32.744542ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 76.683375
```
