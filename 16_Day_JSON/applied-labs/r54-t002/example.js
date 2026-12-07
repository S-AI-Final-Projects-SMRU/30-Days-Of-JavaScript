'use strict';

/**
 * Day 16 Applied Lab (R54-T002): JSON round-trip with explicit schema validation
 * and boundary / invalid / empty-input handling.
 *
 * Schema contract for a valid record:
 * - id:     non-empty string (trimmed length > 0)
 * - count:  finite number (not NaN, Infinity, -Infinity, or BigInt)
 * - active: boolean
 * - note:   string or null
 */
const RECORD_SCHEMA = Object.freeze({
  id: Object.freeze({
    allowedTypes: ['string'],
    allowEmptyString: false,
    description: 'Non-empty string identifier',
  }),
  count: Object.freeze({
    allowedTypes: ['number'],
    requireFinite: true,
    description: 'Finite IEEE-754 number (not NaN, Infinity, or BigInt)',
  }),
  active: Object.freeze({
    allowedTypes: ['boolean'],
    description: 'Boolean flag',
  }),
  note: Object.freeze({
    allowedTypes: ['string', 'null'],
    allowEmptyString: true,
    description: 'Optional string note or explicit null',
  }),
});

const REQUIRED_KEYS = Object.freeze(Object.keys(RECORD_SCHEMA));

/**
 * Values that JSON (RFC 8259 / JSON.stringify + JSON.parse) cannot preserve cleanly.
 */
const UNPRESERVABLE_JSON_VALUES = Object.freeze([
  Object.freeze({
    type: 'bigint',
    example: '42n',
    nativeBehavior: 'JSON.stringify throws TypeError: Do not know how to serialize a BigInt',
    labBehavior: 'Rejected with JsonRoundTripError (code: ERR_UNSUPPORTED_BIGINT)',
  }),
  Object.freeze({
    type: 'undefined',
    example: 'undefined',
    nativeBehavior: 'Omitted from object properties; converted to null inside arrays',
    labBehavior: 'Rejected with JsonRoundTripError (code: ERR_UNSERIALIZABLE_VALUE)',
  }),
  Object.freeze({
    type: 'function',
    example: '() => {}',
    nativeBehavior: 'Omitted from object properties; converted to null inside arrays',
    labBehavior: 'Rejected with JsonRoundTripError (code: ERR_UNSERIALIZABLE_VALUE)',
  }),
  Object.freeze({
    type: 'symbol',
    example: "Symbol('k')",
    nativeBehavior: 'Omitted from object properties; converted to null inside arrays',
    labBehavior: 'Rejected with JsonRoundTripError (code: ERR_UNSERIALIZABLE_VALUE)',
  }),
  Object.freeze({
    type: 'non-finite-number',
    example: 'NaN, Infinity, -Infinity',
    nativeBehavior: 'Silently coerced to null during JSON.stringify',
    labBehavior: 'Rejected with JsonRoundTripError (code: ERR_NON_FINITE_NUMBER)',
  }),
  Object.freeze({
    type: 'date-map-set-regexp',
    example: 'new Date(), new Map(), new Set(), /re/',
    nativeBehavior: 'Date becomes an ISO string; Map, Set, and RegExp serialize as "{}"',
    labBehavior: 'Rejected by schema validation (code: ERR_SCHEMA_VALIDATION)',
  }),
  Object.freeze({
    type: 'negative-zero',
    example: '-0',
    nativeBehavior: 'Serializes to "0" and parses back as +0 (Object.is(-0, 0) === false)',
    labBehavior: 'Rejected with JsonRoundTripError (code: ERR_NEGATIVE_ZERO) to preserve strict round-trip identity',
  }),
]);

class JsonRoundTripError extends TypeError {
  /**
   * @param {string} code - Stable machine-readable error code.
   * @param {string} message - Human-readable explanation of the failure.
   * @param {object} [details] - Extra diagnostic context (field, receivedType, etc.).
   */
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'JsonRoundTripError';
    this.code = code;
    this.details = Object.freeze({ ...details });
  }
}

function isPlainObject(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function describeType(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

function validateFieldValue(key, value, rule) {
  const valueType = describeType(value);

  if (valueType === 'bigint') {
    throw new JsonRoundTripError(
      'ERR_UNSUPPORTED_BIGINT',
      `Field "${key}" has unsupported type "bigint". JSON cannot serialize BigInt values without precision or type loss.`,
      { field: key, receivedType: 'bigint' }
    );
  }

  if (valueType === 'undefined' || valueType === 'function' || valueType === 'symbol') {
    throw new JsonRoundTripError(
      'ERR_UNSERIALIZABLE_VALUE',
      `Field "${key}" has type "${valueType}", which JSON.stringify silently drops from objects.`,
      { field: key, receivedType: valueType }
    );
  }

  if (!rule.allowedTypes.includes(valueType)) {
    throw new JsonRoundTripError(
      'ERR_SCHEMA_VALIDATION',
      `Field "${key}" must be of type ${rule.allowedTypes.join(' | ')}; received "${valueType}".`,
      { field: key, expectedTypes: rule.allowedTypes, receivedType: valueType }
    );
  }

  if (valueType === 'string' && !rule.allowEmptyString && value.trim().length === 0) {
    throw new JsonRoundTripError(
      'ERR_EMPTY_FIELD',
      `Field "${key}" cannot be an empty or whitespace-only string.`,
      { field: key, receivedType: 'string' }
    );
  }

  if (valueType === 'number') {
    if (rule.requireFinite && !Number.isFinite(value)) {
      throw new JsonRoundTripError(
        'ERR_NON_FINITE_NUMBER',
        `Field "${key}" must be a finite number; JSON.stringify silently turns ${String(value)} into null.`,
        { field: key, receivedValue: String(value) }
      );
    }
    if (Object.is(value, -0)) {
      throw new JsonRoundTripError(
        'ERR_NEGATIVE_ZERO',
        `Field "${key}" cannot be -0 because JSON round-trips -0 as +0.`,
        { field: key }
      );
    }
  }
}

/**
 * Validate a record against RECORD_SCHEMA.
 * Rejects non-objects, empty objects, unknown fields, missing fields, BigInt,
 * non-finite numbers, and unserializable JS values.
 *
 * @param {unknown} record
 * @returns {{ id: string, count: number, active: boolean, note: string | null }}
 */
function validateRecord(record) {
  if (!isPlainObject(record)) {
    throw new JsonRoundTripError(
      'ERR_INVALID_RECORD',
      `Record must be a plain non-null object; received "${describeType(record)}".`,
      { receivedType: describeType(record) }
    );
  }

  const keys = Object.keys(record);
  if (keys.length === 0) {
    throw new JsonRoundTripError(
      'ERR_EMPTY_RECORD',
      `Record cannot be empty. Required fields: ${REQUIRED_KEYS.join(', ')}.`,
      { requiredFields: REQUIRED_KEYS }
    );
  }

  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(RECORD_SCHEMA, key)) {
      throw new JsonRoundTripError(
        'ERR_UNKNOWN_FIELD',
        `Unknown field "${key}" is not allowed by the record schema.`,
        { field: key, allowedFields: REQUIRED_KEYS }
      );
    }
  }

  for (const key of REQUIRED_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(record, key)) {
      throw new JsonRoundTripError(
        'ERR_MISSING_FIELD',
        `Missing required field "${key}".`,
        { field: key, requiredFields: REQUIRED_KEYS }
      );
    }
    validateFieldValue(key, record[key], RECORD_SCHEMA[key]);
  }

  return {
    id: record.id,
    count: record.count,
    active: record.active,
    note: record.note,
  };
}

/**
 * Validate and serialize a record to a JSON string.
 *
 * @param {unknown} record
 * @returns {string}
 */
function serializeRecord(record) {
  const validated = validateRecord(record);
  return JSON.stringify(validated);
}

/**
 * Parse a JSON string and validate the resulting record against RECORD_SCHEMA.
 *
 * @param {unknown} jsonText
 * @returns {{ id: string, count: number, active: boolean, note: string | null }}
 */
function deserializeRecord(jsonText) {
  if (typeof jsonText !== 'string') {
    throw new JsonRoundTripError(
      'ERR_INVALID_JSON_INPUT',
      `JSON input must be a string; received "${describeType(jsonText)}".`,
      { receivedType: describeType(jsonText) }
    );
  }

  if (jsonText.trim().length === 0) {
    throw new JsonRoundTripError(
      'ERR_EMPTY_JSON_INPUT',
      'JSON input cannot be an empty or whitespace-only string.',
      { length: jsonText.length }
    );
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch (err) {
    throw new JsonRoundTripError(
      'ERR_INVALID_JSON_SYNTAX',
      `Malformed JSON input: ${err.message}`,
      { cause: err.message }
    );
  }

  return validateRecord(parsed);
}

/**
 * Serialize and immediately parse back a record, returning both the JSON text
 * and the re-validated record.
 *
 * @param {unknown} record
 * @returns {{ json: string, roundTripped: { id: string, count: number, active: boolean, note: string | null } }}
 */
function roundTripRecord(record) {
  const json = serializeRecord(record);
  const roundTripped = deserializeRecord(json);
  return { json, roundTripped };
}

if (require.main === module) {
  const validRecord = {
    id: 'rec-001',
    count: 42,
    active: true,
    note: null,
  };

  const { json, roundTripped } = roundTripRecord(validRecord);
  console.log('Valid round-trip JSON:', json);
  console.log('Valid round-trip object:', roundTripped);

  const rejectedSamples = [
    ['BigInt value', () => roundTripRecord({ id: 'rec-002', count: 42n, active: true, note: null })],
    ['Empty object', () => roundTripRecord({})],
    ['Empty JSON string', () => deserializeRecord('   ')],
    ['Non-finite number', () => roundTripRecord({ id: 'rec-003', count: Infinity, active: false, note: 'ok' })],
  ];

  for (const [label, fn] of rejectedSamples) {
    try {
      fn();
    } catch (err) {
      console.log(`Rejected (${label}) -> [${err.code}] ${err.message}`);
    }
  }

  console.log('Documented unpreservable JSON value categories:', UNPRESERVABLE_JSON_VALUES.length);
}

module.exports = {
  RECORD_SCHEMA,
  REQUIRED_KEYS,
  UNPRESERVABLE_JSON_VALUES,
  JsonRoundTripError,
  validateRecord,
  serializeRecord,
  deserializeRecord,
  roundTripRecord,
};
