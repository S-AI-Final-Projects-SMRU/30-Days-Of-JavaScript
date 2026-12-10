'use strict';

/**
 * Worked fixture inputs for the Day 2 explicit type conversion applied lab.
 * Each entry pairs a raw form string with its expected acceptance and value.
 */
const PUBLISHED_FIXTURES = [
  { input: ' 12 ', expected: { ok: true, value: 12 } },
  { input: '', expected: { ok: false, value: null, reason: 'empty string' } },
  { input: 'hello', expected: { ok: false, value: null, reason: 'not a finite number' } },
  { input: '0', expected: { ok: true, value: 0 } },
];

/**
 * Traces a raw form value from input through intermediate casting states to output.
 *
 * Why explicit checks are needed:
 * In JavaScript, `Number("")` and `Number("   ")` coerce to `0`, which silently
 * turns a blank form field into a valid zero. Checking `trimmed === ''` before
 * `Number(trimmed)` prevents that coercion bug while still allowing `"0"`.
 *
 * @param {unknown} rawInput
 * @returns {{
 *   input: unknown,
 *   intermediate: {
 *     inputType: string,
 *     trimmed: string | null,
 *     isEmptyAfterTrim: boolean,
 *     numberCast: number | null,
 *     isFiniteNumber: boolean,
 *   },
 *   output: { ok: boolean, value: number | null, reason?: string }
 * }}
 */
function explainNumericFormValue(rawInput) {
  const inputType = typeof rawInput;

  if (inputType !== 'string') {
    return {
      input: rawInput,
      intermediate: {
        inputType,
        trimmed: null,
        isEmptyAfterTrim: false,
        numberCast: null,
        isFiniteNumber: false,
      },
      output: { ok: false, value: null, reason: 'input must be a string' },
    };
  }

  const trimmed = rawInput.trim();
  const isEmptyAfterTrim = trimmed === '';

  if (isEmptyAfterTrim) {
    return {
      input: rawInput,
      intermediate: {
        inputType,
        trimmed,
        isEmptyAfterTrim: true,
        numberCast: null,
        isFiniteNumber: false,
      },
      output: { ok: false, value: null, reason: 'empty string' },
    };
  }

  const numberCast = Number(trimmed);
  const isFiniteNumber = Number.isFinite(numberCast);

  if (!isFiniteNumber) {
    return {
      input: rawInput,
      intermediate: {
        inputType,
        trimmed,
        isEmptyAfterTrim: false,
        numberCast,
        isFiniteNumber: false,
      },
      output: { ok: false, value: null, reason: 'not a finite number' },
    };
  }

  return {
    input: rawInput,
    intermediate: {
      inputType,
      trimmed,
      isEmptyAfterTrim: false,
      numberCast,
      isFiniteNumber: true,
    },
    output: { ok: true, value: numberCast },
  };
}

/**
 * Parses a numeric form string without accepting an empty string as zero.
 *
 * @param {unknown} rawInput
 * @returns {{ ok: boolean, value: number | null, reason?: string }}
 */
function parseNumericFormValue(rawInput) {
  return explainNumericFormValue(rawInput).output;
}

/**
 * Executes the published worked examples and returns each step trace.
 *
 * @returns {Array<ReturnType<typeof explainNumericFormValue>>}
 */
function runPublishedExample() {
  return PUBLISHED_FIXTURES.map(({ input }) => explainNumericFormValue(input));
}

if (require.main === module) {
  for (const trace of runPublishedExample()) {
    console.log(JSON.stringify(trace));
  }
}

module.exports = {
  PUBLISHED_FIXTURES,
  explainNumericFormValue,
  parseNumericFormValue,
  runPublishedExample,
};
