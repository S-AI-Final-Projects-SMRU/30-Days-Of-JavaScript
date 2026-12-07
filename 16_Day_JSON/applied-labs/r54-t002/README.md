# Day 16 Applied Lab (`R54-T002`): JSON Round-Trip & Boundary Validation

An added applied lab for Day 16 demonstrating explicit schema validation around `JSON.stringify()` and `JSON.parse()`, documenting values JSON cannot preserve, and handling boundary and invalid/empty inputs.

## Schema Contract

Every record must be a plain object with exactly four fields covering JSON-safe primitive types (`string`, `number`, `boolean`, `null`):

| Field | Allowed Type | Boundary / Validation Rule |
| --- | --- | --- |
| `id` | `string` | Required; non-empty after `.trim()` |
| `count` | `number` | Required; `Number.isFinite(value)` and not `-0` (`BigInt` rejected) |
| `active` | `boolean` | Required; strict boolean |
| `note` | `string \| null` | Required; `string` (including `""`) or `null` |

## Boundary & Invalid / Empty-Input Behavior

- **JSON primitive round-trip boundary:** Finite `number`s (up to `Number.MAX_SAFE_INTEGER`), `string`, `boolean`, and `null` round-trip identically through `JSON.stringify` + `JSON.parse`.
- **Unsupported `BigInt`:** JSON (RFC 8259) has no `BigInt` type. Native `JSON.stringify` throws a `TypeError`; this lab rejects any `BigInt` field with `JsonRoundTripError` (`ERR_UNSUPPORTED_BIGINT`).
- **Silent-loss values:** `NaN`, `Infinity`, and `-Infinity` (`ERR_NON_FINITE_NUMBER`), `-0` (`ERR_NEGATIVE_ZERO`), `undefined`, `function`, and `symbol` (`ERR_UNSERIALIZABLE_VALUE`), as well as non-primitive objects such as `Date`, `Map`, `Set`, and `RegExp` (`ERR_SCHEMA_VALIDATION`), are rejected before serialization so JSON cannot silently coerce or drop data.
- **Empty & invalid inputs:**
  - `{}` -> `ERR_EMPTY_RECORD`
  - `""` or whitespace-only JSON input -> `ERR_EMPTY_JSON_INPUT`
  - Empty/whitespace-only `id` -> `ERR_EMPTY_FIELD`
  - Malformed JSON syntax -> `ERR_INVALID_JSON_SYNTAX`
  - Non-object inputs (`null`, `[]`, primitives) -> `ERR_INVALID_RECORD`
  - Missing or unknown fields -> `ERR_MISSING_FIELD` / `ERR_UNKNOWN_FIELD`

## Run Locally

Run the standalone example in a fresh Node.js process:

```sh
node 16_Day_JSON/applied-labs/r54-t002/example.js
```

Run the automated test suite (`node:test` + `node:assert/strict`):

```sh
node --test 16_Day_JSON/applied-labs/r54-t002/example.test.mjs
```
