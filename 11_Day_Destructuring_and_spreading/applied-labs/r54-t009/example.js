'use strict';

/**
 * Merges configuration defaults with explicit overrides using destructuring and
 * object spreading while preserving explicit falsy values such as `0` and `false`.
 *
 * Only `undefined` override properties fall back to their corresponding default.
 *
 * @param {Record<string, unknown>} [defaults={}] - Base configuration values.
 * @param {Record<string, unknown>} [overrides={}] - Caller-supplied overrides.
 * @param {{ mergeCalls: number, keysProcessed: number, preservedFalsyCount: number, fallbackCount: number } | null} [metrics=null]
 *   Optional counter object updated with exact operation counts.
 * @returns {Record<string, unknown>} New merged configuration object.
 */
function mergeConfig(defaults = {}, overrides = {}, metrics = null) {
  const safeDefaults = defaults ?? {};
  const safeOverrides = overrides ?? {};

  const {
    limit: defaultLimit,
    enabled: defaultEnabled,
    ...extraDefaults
  } = safeDefaults;

  const {
    limit: rawLimit,
    enabled: rawEnabled,
    ...extraOverrides
  } = safeOverrides;

  // Destructuring defaults only trigger on `undefined`, preserving `0` and `false`.
  const { limit = defaultLimit, enabled = defaultEnabled } = {
    limit: rawLimit,
    enabled: rawEnabled,
  };

  const definedExtraOverrides = {};
  let extraKeysProcessed = 0;
  let extraPreservedFalsy = 0;
  let extraFallbacks = 0;

  for (const [key, value] of Object.entries(extraOverrides)) {
    extraKeysProcessed += 1;
    if (value === undefined) {
      if (Object.prototype.hasOwnProperty.call(extraDefaults, key)) {
        extraFallbacks += 1;
      }
      continue;
    }
    if (value === 0 || value === false) {
      extraPreservedFalsy += 1;
    }
    definedExtraOverrides[key] = value;
  }

  const merged = {
    ...extraDefaults,
    ...definedExtraOverrides,
  };

  if (limit !== undefined || Object.prototype.hasOwnProperty.call(safeDefaults, 'limit')) {
    merged.limit = limit;
  }
  if (enabled !== undefined || Object.prototype.hasOwnProperty.call(safeDefaults, 'enabled')) {
    merged.enabled = enabled;
  }

  if (metrics) {
    metrics.mergeCalls += 1;
    metrics.keysProcessed += Object.keys(safeDefaults).length + 2 + extraKeysProcessed;
    if (rawLimit === 0) {
      metrics.preservedFalsyCount += 1;
    } else if (rawLimit === undefined && defaultLimit !== undefined) {
      metrics.fallbackCount += 1;
    }
    if (rawEnabled === false) {
      metrics.preservedFalsyCount += 1;
    } else if (rawEnabled === undefined && defaultEnabled !== undefined) {
      metrics.fallbackCount += 1;
    }
    metrics.preservedFalsyCount += extraPreservedFalsy;
    metrics.fallbackCount += extraFallbacks;
  }

  return merged;
}

/**
 * Generates a deterministic batch of configuration override cases for a given
 * bounded input size and verifies every merged result while counting operations.
 *
 * @param {number} size - Number of configuration merge interactions to run.
 * @param {Record<string, unknown>} [defaults={ limit: 10, enabled: true }]
 * @returns {{
 *   inputSize: number,
 *   mergeCalls: number,
 *   keysProcessed: number,
 *   preservedFalsyCount: number,
 *   fallbackCount: number,
 *   allCorrect: boolean
 * }}
 */
function runScaleBatch(size, defaults = { limit: 10, enabled: true }) {
  const metrics = {
    mergeCalls: 0,
    keysProcessed: 0,
    preservedFalsyCount: 0,
    fallbackCount: 0,
  };

  let allCorrect = true;

  for (let i = 0; i < size; i += 1) {
    const useZeroLimit = i % 2 === 0;
    const useDisabled = i % 3 === 0;
    const overrides = {
      limit: useZeroLimit ? 0 : i + 1,
      enabled: useDisabled ? false : true,
      retries: i % 4 === 0 ? 0 : 2,
    };

    const result = mergeConfig(defaults, overrides, metrics);
    const expectedLimit = useZeroLimit ? 0 : i + 1;
    const expectedEnabled = !useDisabled;
    const expectedRetries = i % 4 === 0 ? 0 : 2;

    if (
      result.limit !== expectedLimit ||
      result.enabled !== expectedEnabled ||
      result.retries !== expectedRetries
    ) {
      allCorrect = false;
    }
  }

  return {
    inputSize: size,
    ...metrics,
    allCorrect,
  };
}

/**
 * Runs the bounded three-size input-scale experiment and returns per-size
 * correctness and operation counts.
 *
 * @param {number[]} [sizes=[10, 100, 500]]
 * @returns {Array<ReturnType<typeof runScaleBatch>>}
 */
function runScaleExperiment(sizes = [10, 100, 500]) {
  return sizes.map((size) => runScaleBatch(size));
}

if (require.main === module) {
  const defaults = { limit: 10, enabled: true };
  const overrides = { limit: 0, enabled: false };
  const primaryResult = mergeConfig(defaults, overrides);
  const scaleReport = runScaleExperiment([10, 100, 500]);

  console.log('Primary fixture:', JSON.stringify({ defaults, overrides, result: primaryResult }));
  console.log('Scale experiment:', JSON.stringify(scaleReport, null, 2));
}

module.exports = {
  mergeConfig,
  runScaleBatch,
  runScaleExperiment,
};
