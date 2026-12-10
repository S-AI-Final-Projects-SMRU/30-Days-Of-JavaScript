import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  PUBLISHED_FIXTURES,
  explainNumericFormValue,
  parseNumericFormValue,
  runPublishedExample,
} = require('./example.js');

test('published example executes every fixture and matches expected output', () => {
  const traces = runPublishedExample();
  assert.equal(traces.length, PUBLISHED_FIXTURES.length);

  for (let i = 0; i < PUBLISHED_FIXTURES.length; i += 1) {
    assert.deepEqual(traces[i].output, PUBLISHED_FIXTURES[i].expected);
  }
});

test('worked explanation captures intermediate state from input to output', () => {
  const padded = explainNumericFormValue(' 12 ');
  assert.equal(padded.intermediate.trimmed, '12');
  assert.equal(padded.intermediate.isEmptyAfterTrim, false);
  assert.equal(padded.intermediate.numberCast, 12);
  assert.equal(padded.intermediate.isFiniteNumber, true);
  assert.deepEqual(padded.output, { ok: true, value: 12 });

  const empty = explainNumericFormValue('');
  assert.equal(empty.intermediate.trimmed, '');
  assert.equal(empty.intermediate.isEmptyAfterTrim, true);
  assert.equal(empty.intermediate.numberCast, null);
  assert.deepEqual(empty.output, { ok: false, value: null, reason: 'empty string' });

  const nonNumeric = explainNumericFormValue('hello');
  assert.equal(nonNumeric.intermediate.trimmed, 'hello');
  assert.equal(nonNumeric.intermediate.isEmptyAfterTrim, false);
  assert.ok(Number.isNaN(nonNumeric.intermediate.numberCast));
  assert.equal(nonNumeric.intermediate.isFiniteNumber, false);
  assert.deepEqual(nonNumeric.output, { ok: false, value: null, reason: 'not a finite number' });

  const zero = explainNumericFormValue('0');
  assert.equal(zero.intermediate.trimmed, '0');
  assert.equal(zero.intermediate.numberCast, 0);
  assert.equal(zero.intermediate.isFiniteNumber, true);
  assert.deepEqual(zero.output, { ok: true, value: 0 });
});

test('edge cases reject whitespace-only, non-finite, and non-string inputs while accepting decimals', () => {
  assert.deepEqual(parseNumericFormValue('   '), {
    ok: false,
    value: null,
    reason: 'empty string',
  });
  assert.deepEqual(parseNumericFormValue('Infinity'), {
    ok: false,
    value: null,
    reason: 'not a finite number',
  });
  assert.deepEqual(parseNumericFormValue(null), {
    ok: false,
    value: null,
    reason: 'input must be a string',
  });
  assert.deepEqual(parseNumericFormValue(' -3.5 '), {
    ok: true,
    value: -3.5,
  });
});
