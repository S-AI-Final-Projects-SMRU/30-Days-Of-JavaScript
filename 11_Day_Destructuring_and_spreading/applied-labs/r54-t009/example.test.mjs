import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mergeConfig,
  runScaleBatch,
  runScaleExperiment,
} from './example.js';

test('preserves explicit 0 and false overrides over defaults without mutating inputs', () => {
  const defaults = { limit: 10, enabled: true };
  const overrides = { limit: 0, enabled: false };

  const merged = mergeConfig(defaults, overrides);

  assert.deepEqual(merged, { limit: 0, enabled: false });
  assert.deepEqual(defaults, { limit: 10, enabled: true });
  assert.deepEqual(overrides, { limit: 0, enabled: false });
});

test('falls back only on undefined while preserving falsy extra overrides', () => {
  const defaults = { limit: 10, enabled: true, retries: 3, prefix: 'app' };
  const overrides = { limit: undefined, enabled: false, retries: 0, prefix: '' };
  const metrics = {
    mergeCalls: 0,
    keysProcessed: 0,
    preservedFalsyCount: 0,
    fallbackCount: 0,
  };

  const merged = mergeConfig(defaults, overrides, metrics);

  assert.deepEqual(merged, {
    limit: 10,
    enabled: false,
    retries: 0,
    prefix: '',
  });
  assert.equal(metrics.mergeCalls, 1);
  assert.equal(metrics.fallbackCount, 1);
  assert.equal(metrics.preservedFalsyCount, 2);
});

test('verifies correctness and reports operation counts across three bounded input sizes', (t) => {
  const sizes = [10, 100, 500];
  const results = runScaleExperiment(sizes);

  assert.equal(results.length, 3);

  for (let i = 0; i < sizes.length; i += 1) {
    const size = sizes[i];
    const entry = results[i];

    assert.equal(entry.inputSize, size);
    assert.equal(entry.allCorrect, true);
    assert.equal(entry.mergeCalls, size);
    assert.equal(entry.keysProcessed, size * 5);
    assert.ok(entry.preservedFalsyCount > 0);
    assert.equal(entry.fallbackCount, 0);

    t.diagnostic(
      `size=${entry.inputSize} mergeCalls=${entry.mergeCalls} keysProcessed=${entry.keysProcessed} preservedFalsy=${entry.preservedFalsyCount}`
    );
  }
});

test('single bounded batch matches scale experiment output', () => {
  const batch = runScaleBatch(10);
  assert.equal(batch.allCorrect, true);
  assert.equal(batch.mergeCalls, 10);
  assert.equal(batch.preservedFalsyCount, 12);
});
