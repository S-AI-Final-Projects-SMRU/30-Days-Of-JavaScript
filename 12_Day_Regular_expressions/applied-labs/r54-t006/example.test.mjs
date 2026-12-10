import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DATE_PATTERN,
  isValidCalendarDate,
  parseCalendarDateBaseline,
  parseCalendarDate,
} from './example.js';

const DATE_FIXTURES = [
  {
    name: 'leap day in leap year (2024-02-29) is valid',
    input: '2024-02-29',
    expected: { valid: true, year: 2024, month: 2, day: 29 },
  },
  {
    name: 'leap day in non-leap year (2023-02-29) is rejected',
    input: '2023-02-29',
    expected: {
      valid: false,
      year: 2023,
      month: 2,
      day: 29,
      reason: 'invalid calendar date',
    },
  },
  {
    name: 'century non-leap year (1900-02-29) is rejected',
    input: '1900-02-29',
    expected: {
      valid: false,
      year: 1900,
      month: 2,
      day: 29,
      reason: 'invalid calendar date',
    },
  },
  {
    name: '400-year leap year (2000-02-29) is valid',
    input: '2000-02-29',
    expected: { valid: true, year: 2000, month: 2, day: 29 },
  },
  {
    name: 'invalid month (2024-13-01) is rejected',
    input: '2024-13-01',
    expected: {
      valid: false,
      year: 2024,
      month: 13,
      day: 1,
      reason: 'invalid calendar date',
    },
  },
  {
    name: 'invalid day for April (2024-04-31) is rejected',
    input: '2024-04-31',
    expected: {
      valid: false,
      year: 2024,
      month: 4,
      day: 31,
      reason: 'invalid calendar date',
    },
  },
  {
    name: 'non-matching string returns null',
    input: 'not-a-date',
    expected: null,
  },
  {
    name: 'wrong separator format returns null',
    input: '2024/02/29',
    expected: null,
  },
  {
    name: 'non-string input returns null',
    input: 20240229,
    expected: null,
  },
];

test('regex uses named year, month, and day capture groups', () => {
  const match = DATE_PATTERN.exec('2024-02-29');
  assert.ok(match);
  assert.deepStrictEqual({ ...match.groups }, {
    year: '2024',
    month: '02',
    day: '29',
  });
});

test('baseline and refactored implementations match every fixture result', () => {
  for (const fixture of DATE_FIXTURES) {
    const baselineResult = parseCalendarDateBaseline(fixture.input);
    const refactoredResult = parseCalendarDate(fixture.input);

    assert.deepStrictEqual(
      baselineResult,
      fixture.expected,
      `baseline mismatch for: ${fixture.name}`
    );
    assert.deepStrictEqual(
      refactoredResult,
      baselineResult,
      `refactored contract drifted for: ${fixture.name}`
    );
  }
});

test('extracted isValidCalendarDate responsibility validates dates directly', () => {
  assert.equal(isValidCalendarDate(2024, 2, 29), true);
  assert.equal(isValidCalendarDate(2023, 2, 29), false);
  assert.equal(isValidCalendarDate(2024, 0, 10), false);
  assert.equal(isValidCalendarDate(2024, 4, 31), false);
});
