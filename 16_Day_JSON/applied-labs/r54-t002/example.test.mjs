import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
  JsonRoundTripError,
  REQUIRED_KEYS,
  UNPRESERVABLE_JSON_VALUES,
  deserializeRecord,
  roundTripRecord,
  serializeRecord,
  validateRecord,
} from './example.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const EXAMPLE_PATH = path.join(__dirname, 'example.js');

const VALID_FIXTURES = [
  {
    name: 'string, positive number, true boolean, and null note',
    input: { id: 'rec-001', count: 42, active: true, note: null },
    expectedJson: '{"id":"rec-001","count":42,"active":true,"note":null}',
  },
  {
    name: 'zero, false boolean, max safe integer boundary, and empty-string note',
    input: { id: 'rec-max', count: Number.MAX_SAFE_INTEGER, active: false, note: '' },
    expectedJson: `{"id":"rec-max","count":${Number.MAX_SAFE_INTEGER},"active":false,"note":""}`,
  },
  {
    name: 'zero count and non-empty string note',
    input: { id: 'rec-zero', count: 0, active: false, note: 'boundary zero' },
    expectedJson: '{"id":"rec-zero","count":0,"active":false,"note":"boundary zero"}',
  },
];

test('round-trips valid string/number/boolean/null records identically', () => {
  for (const fixture of VALID_FIXTURES) {
    const { json, roundTripped } = roundTripRecord(fixture.input);
    assert.equal(json, fixture.expectedJson, `JSON mismatch for ${fixture.name}`);
    assert.deepEqual(roundTripped, fixture.input, `Round-trip mismatch for ${fixture.name}`);
    assert.notEqual(roundTripped, fixture.input, 'roundTripped should be a fresh object instance');
  }
});

test('rejects unsupported BigInt with documented ERR_UNSUPPORTED_BIGINT error', () => {
  const bigIntRecords = [
    { id: 'rec-bigint-1', count: 42n, active: true, note: null },
    { id: 'rec-bigint-2', count: 9007199254740993n, active: false, note: 'over MAX_SAFE_INTEGER' },
  ];

  for (const record of bigIntRecords) {
    assert.throws(
      () => roundTripRecord(record),
      (err) => {
        assert.ok(err instanceof JsonRoundTripError);
        assert.equal(err.code, 'ERR_UNSUPPORTED_BIGINT');
        assert.equal(err.details.field, 'count');
        assert.equal(err.details.receivedType, 'bigint');
        assert.match(err.message, /BigInt/i);
        return true;
      }
    );
  }
});

test('rejects empty and whitespace-only inputs on both serialize and deserialize boundaries', () => {
  assert.throws(
    () => serializeRecord({}),
    (err) => err instanceof JsonRoundTripError && err.code === 'ERR_EMPTY_RECORD'
  );

  for (const emptyId of ['', '   ', '\n\t']) {
    assert.throws(
      () => serializeRecord({ id: emptyId, count: 1, active: true, note: null }),
      (err) =>
        err instanceof JsonRoundTripError &&
        err.code === 'ERR_EMPTY_FIELD' &&
        err.details.field === 'id'
    );
  }

  for (const emptyJson of ['', '   ', '\n\t  ']) {
    assert.throws(
      () => deserializeRecord(emptyJson),
      (err) => err instanceof JsonRoundTripError && err.code === 'ERR_EMPTY_JSON_INPUT'
    );
  }

  assert.throws(
    () => deserializeRecord('{}'),
    (err) => err instanceof JsonRoundTripError && err.code === 'ERR_EMPTY_RECORD'
  );
});

test('rejects non-objects, malformed JSON, missing fields, unknown fields, and wrong types', () => {
  for (const badRecord of [null, undefined, [], 'text', 123, true]) {
    assert.throws(
      () => validateRecord(badRecord),
      (err) => err instanceof JsonRoundTripError && err.code === 'ERR_INVALID_RECORD'
    );
  }

  for (const nonStringJson of [null, undefined, 42, {}, []]) {
    assert.throws(
      () => deserializeRecord(nonStringJson),
      (err) => err instanceof JsonRoundTripError && err.code === 'ERR_INVALID_JSON_INPUT'
    );
  }

  assert.throws(
    () => deserializeRecord('{"id": "rec-bad"'),
    (err) => err instanceof JsonRoundTripError && err.code === 'ERR_INVALID_JSON_SYNTAX'
  );

  assert.throws(
    () => deserializeRecord('[]'),
    (err) => err instanceof JsonRoundTripError && err.code === 'ERR_INVALID_RECORD'
  );

  assert.throws(
    () => serializeRecord({ id: 'rec-1', count: 1, active: true }),
    (err) =>
      err instanceof JsonRoundTripError &&
      err.code === 'ERR_MISSING_FIELD' &&
      err.details.field === 'note'
  );

  assert.throws(
    () => serializeRecord({ id: 'rec-1', count: 1, active: true, note: null, extra: 'nope' }),
    (err) =>
      err instanceof JsonRoundTripError &&
      err.code === 'ERR_UNKNOWN_FIELD' &&
      err.details.field === 'extra'
  );

  assert.throws(
    () => deserializeRecord('{"id":"rec-1","count":"1","active":true,"note":null}'),
    (err) =>
      err instanceof JsonRoundTripError &&
      err.code === 'ERR_SCHEMA_VALIDATION' &&
      err.details.field === 'count'
  );
});

test('rejects values JSON cannot preserve cleanly (NaN, Infinity, -0, undefined, function, symbol, Date, Map)', () => {
  for (const nonFinite of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    assert.throws(
      () => roundTripRecord({ id: 'rec-nf', count: nonFinite, active: true, note: null }),
      (err) => err instanceof JsonRoundTripError && err.code === 'ERR_NON_FINITE_NUMBER'
    );
  }

  assert.throws(
    () => roundTripRecord({ id: 'rec-neg0', count: -0, active: true, note: null }),
    (err) => err instanceof JsonRoundTripError && err.code === 'ERR_NEGATIVE_ZERO'
  );

  for (const droppedValue of [undefined, () => 'fn', Symbol('sym')]) {
    assert.throws(
      () => roundTripRecord({ id: 'rec-drop', count: 1, active: true, note: droppedValue }),
      (err) => err instanceof JsonRoundTripError && err.code === 'ERR_UNSERIALIZABLE_VALUE'
    );
  }

  for (const nonPrimitive of [new Date('2026-01-01T00:00:00Z'), new Map(), new Set()]) {
    assert.throws(
      () => roundTripRecord({ id: 'rec-obj', count: 1, active: true, note: nonPrimitive }),
      (err) => err instanceof JsonRoundTripError && err.code === 'ERR_SCHEMA_VALIDATION'
    );
  }
});

test('documents unpreservable JSON value categories and schema keys', () => {
  assert.deepEqual(REQUIRED_KEYS, ['id', 'count', 'active', 'note']);
  const documentedTypes = UNPRESERVABLE_JSON_VALUES.map((entry) => entry.type);
  assert.ok(documentedTypes.includes('bigint'));
  assert.ok(documentedTypes.includes('undefined'));
  assert.ok(documentedTypes.includes('function'));
  assert.ok(documentedTypes.includes('symbol'));
  assert.ok(documentedTypes.includes('non-finite-number'));
  assert.ok(documentedTypes.includes('date-map-set-regexp'));
  assert.ok(documentedTypes.includes('negative-zero'));
});

test('standalone example.js executes cleanly in a fresh process', () => {
  const stdout = execFileSync(process.execPath, [EXAMPLE_PATH], { encoding: 'utf8' });
  assert.match(stdout, /Valid round-trip JSON:/);
  assert.match(stdout, /ERR_UNSUPPORTED_BIGINT/);
  assert.match(stdout, /ERR_EMPTY_RECORD/);
  assert.match(stdout, /ERR_EMPTY_JSON_INPUT/);
});
