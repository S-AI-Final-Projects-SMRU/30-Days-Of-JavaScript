import { pathToFileURL } from 'node:url';

export const SCORE_FIXTURES = Object.freeze([
  { score: 0, expected: 'fail' },
  { score: 39, expected: 'fail' },
  { score: 40, expected: 'pass' },
  { score: 74, expected: 'pass' },
  { score: 75, expected: 'distinction' },
  { score: 100, expected: 'distinction' },
]);

/**
 * Classifies a numeric score in 0..100 into 'fail', 'pass', or 'distinction'.
 *
 * @param {number} score
 * @returns {'fail' | 'pass' | 'distinction'}
 */
export function classifyScore(score) {
  if (typeof score !== 'number' || !Number.isFinite(score)) {
    throw new TypeError(`Score must be a finite number, received ${String(score)}`);
  }

  if (score < 0 || score > 100) {
    throw new RangeError(`Score must be between 0 and 100, received ${score}`);
  }

  if (score < 40) {
    return 'fail';
  } else if (score < 75) {
    // Decisive upper boundary for 'pass' (74 -> pass, 75 -> distinction).
    return 'pass';
  } else {
    return 'distinction';
  }
}

export function runFixtureChecks() {
  return SCORE_FIXTURES.map(({ score, expected }) => {
    const actual = classifyScore(score);
    return {
      score,
      expected,
      actual,
      passed: actual === expected,
    };
  });
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  console.log(JSON.stringify(runFixtureChecks(), null, 2));
}
