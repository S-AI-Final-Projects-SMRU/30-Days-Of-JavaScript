'use strict';

const DATE_PATTERN = /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})$/;

/**
 * Working baseline version before refactoring:
 * extracts named year/month/day groups and validates the calendar date inline.
 *
 * @param {unknown} input
 * @returns {{ valid: boolean, year: number, month: number, day: number, reason?: string } | null}
 */
function parseCalendarDateBaseline(input) {
  if (typeof input !== 'string') {
    return null;
  }

  const match = DATE_PATTERN.exec(input);
  if (!match || !match.groups) {
    return null;
  }

  const year = Number(match.groups.year);
  const month = Number(match.groups.month);
  const day = Number(match.groups.day);

  if (month < 1 || month > 12 || day < 1) {
    return { valid: false, year, month, day, reason: 'invalid calendar date' };
  }

  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  if (day > daysInMonth[month - 1]) {
    return { valid: false, year, month, day, reason: 'invalid calendar date' };
  }

  return { valid: true, year, month, day };
}

/**
 * Extracted responsibility: validate whether a (year, month, day) tuple
 * represents a real Gregorian calendar date, including leap-year rules.
 *
 * @param {number} year
 * @param {number} month
 * @param {number} day
 * @returns {boolean}
 */
function isValidCalendarDate(year, month, day) {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return false;
  }

  if (month < 1 || month > 12 || day < 1) {
    return false;
  }

  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  return day <= daysInMonth[month - 1];
}

/**
 * Refactored version: extracts named year/month/day groups via RegExp and
 * delegates calendar validation to `isValidCalendarDate` without changing
 * the baseline contract.
 *
 * @param {unknown} input
 * @returns {{ valid: boolean, year: number, month: number, day: number, reason?: string } | null}
 */
function parseCalendarDate(input) {
  if (typeof input !== 'string') {
    return null;
  }

  const match = DATE_PATTERN.exec(input);
  if (!match || !match.groups) {
    return null;
  }

  const year = Number(match.groups.year);
  const month = Number(match.groups.month);
  const day = Number(match.groups.day);

  if (!isValidCalendarDate(year, month, day)) {
    return { valid: false, year, month, day, reason: 'invalid calendar date' };
  }

  return { valid: true, year, month, day };
}

const SAMPLE_FIXTURES = ['2024-02-29', '2023-02-29', 'not-a-date'];

if (require.main === module) {
  for (const sample of SAMPLE_FIXTURES) {
    console.log(sample, '=>', parseCalendarDate(sample));
  }
}

module.exports = {
  DATE_PATTERN,
  SAMPLE_FIXTURES,
  isValidCalendarDate,
  parseCalendarDateBaseline,
  parseCalendarDate,
};
