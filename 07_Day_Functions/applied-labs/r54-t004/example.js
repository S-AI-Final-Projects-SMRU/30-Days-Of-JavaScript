'use strict';

const DEFAULT_LANGUAGE = 'en';

const GREETINGS = {
  en: 'Hello',
  es: 'Hola',
  fr: 'Bonjour',
};

/**
 * Greet a person using a default language ('en') and explicit blank-name rejection.
 *
 * Invariant:
 * - For any non-blank string `name` and supported `language` (defaulting to 'en' when omitted),
 *   the output is deterministic: `${GREETINGS[effectiveLanguage]}, ${name.trim()}!`.
 * - For any blank or non-string `name`, the call throws an Error and produces no greeting.
 */
function greet(name, language = DEFAULT_LANGUAGE) {
  if (typeof name !== 'string' || name.trim().length === 0) {
    throw new Error('Blank name is rejected: name must be a non-empty string.');
  }

  const effectiveLanguage = language === undefined ? DEFAULT_LANGUAGE : language;
  if (!Object.prototype.hasOwnProperty.call(GREETINGS, effectiveLanguage)) {
    throw new Error(`Unsupported language: ${String(effectiveLanguage)}`);
  }

  const normalizedName = name.trim();
  return `${GREETINGS[effectiveLanguage]}, ${normalizedName}!`;
}

/**
 * Small stateful session that tracks greeting operations across a sequence of calls.
 *
 * State-to-output invariant across operations:
 * 1. `history.length === acceptedCount` and `totalAttempts === acceptedCount + rejectedCount`.
 * 2. Rejected (blank-name) calls throw and never mutate `history` or `lastGreeting`.
 * 3. Every recorded entry's `output` equals `greet(entry.name, entry.language)`.
 */
function createGreetingSession(defaultLanguage = DEFAULT_LANGUAGE) {
  const history = [];
  let acceptedCount = 0;
  let rejectedCount = 0;

  return {
    greet(name, language = defaultLanguage) {
      try {
        const effectiveLanguage = language === undefined ? defaultLanguage : language;
        const output = greet(name, effectiveLanguage);
        acceptedCount += 1;
        history.push({
          name: name.trim(),
          language: effectiveLanguage,
          output,
        });
        return output;
      } catch (err) {
        rejectedCount += 1;
        throw err;
      }
    },
    getState() {
      return {
        defaultLanguage,
        acceptedCount,
        rejectedCount,
        totalAttempts: acceptedCount + rejectedCount,
        lastGreeting: history.length > 0 ? history[history.length - 1].output : null,
        history: history.map((entry) => ({ ...entry })),
      };
    },
  };
}

if (require.main === module) {
  const session = createGreetingSession();
  console.log('Explicit en:', session.greet('Ada', 'en'));
  console.log('Omitted language (default en):', session.greet('Ada'));
  try {
    session.greet('   ');
  } catch (err) {
    console.log('Blank name rejected:', err.message);
  }
  console.log('Session state:', JSON.stringify(session.getState()));
}

module.exports = {
  DEFAULT_LANGUAGE,
  GREETINGS,
  greet,
  createGreetingSession,
};
