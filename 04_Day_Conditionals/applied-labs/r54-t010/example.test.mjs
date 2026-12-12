import test from 'node:test';
import assert from 'node:assert/strict';
import { SCORE_FIXTURES, classifyScore } from './example.js';

test('classifies every score in the fixture as expected', () => {
  for (const { score, expected } of SCORE_FIXTURES) {
    assert.equal(
      classifyScore(score),
      expected,
      `expected score ${score} to classify as ${expected}`
    );
  }
});

test('focused regression test: decisive distinction boundary (74 -> pass, 75 -> distinction)', () => {
  // Kills the one-line mutant `else if (score <= 75)` which misclassifies 75 as 'pass'.
  assert.equal(classifyScore(74), 'pass');
  assert.equal(classifyScore(75), 'distinction');
});

test('focused boundary test: fail-to-pass threshold (39 -> fail, 40 -> pass)', () => {
  assert.equal(classifyScore(39), 'fail');
  assert.equal(classifyScore(40), 'pass');
});

test('rejects scores outside 0..100 and non-finite inputs', () => {
  assert.throws(() => classifyScore(-1), RangeError);
  assert.throws(() => classifyScore(101), RangeError);
  assert.throws(() => classifyScore(Number.NaN), TypeError);
  assert.throws(() => classifyScore(Number.POSITIVE_INFINITY), TypeError);
  assert.throws(() => classifyScore('75'), TypeError);
});
