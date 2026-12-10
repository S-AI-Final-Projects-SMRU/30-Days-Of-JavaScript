import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_LANGUAGE, greet, createGreetingSession } from './example.js';

function assertSessionInvariant(state) {
  assert.equal(state.history.length, state.acceptedCount);
  assert.equal(state.totalAttempts, state.acceptedCount + state.rejectedCount);

  if (state.history.length === 0) {
    assert.equal(state.lastGreeting, null);
  } else {
    const lastEntry = state.history[state.history.length - 1];
    assert.equal(state.lastGreeting, lastEntry.output);
  }

  for (const entry of state.history) {
    assert.equal(entry.output, greet(entry.name, entry.language));
  }
}

describe('Day 7 applied lab (R54-T004): function defaults & state/invariant', () => {
  it('returns "Hello, Ada!" for name=Ada and language=en', () => {
    assert.equal(greet('Ada', 'en'), 'Hello, Ada!');
  });

  it('uses default language "en" when language is omitted or undefined', () => {
    assert.equal(DEFAULT_LANGUAGE, 'en');
    assert.equal(greet('Ada'), 'Hello, Ada!');
    assert.equal(greet('Ada', undefined), 'Hello, Ada!');
  });

  it('rejects blank or non-string names', () => {
    for (const badName of ['', '   ', '\t\n', null, undefined]) {
      assert.throws(
        () => greet(badName, 'en'),
        /Blank name is rejected/,
      );
    }
  });

  it('maintains the input/state-to-output invariant across a short sequence of operations', () => {
    const session = createGreetingSession();
    assertSessionInvariant(session.getState());

    // Step 1: explicit en
    const out1 = session.greet('Ada', 'en');
    assert.equal(out1, 'Hello, Ada!');
    let state = session.getState();
    assert.equal(state.acceptedCount, 1);
    assert.equal(state.rejectedCount, 0);
    assert.equal(state.lastGreeting, 'Hello, Ada!');
    assertSessionInvariant(state);

    // Step 2: omitted language defaults to en
    const out2 = session.greet('Ada');
    assert.equal(out2, 'Hello, Ada!');
    state = session.getState();
    assert.equal(state.acceptedCount, 2);
    assert.equal(state.rejectedCount, 0);
    assert.equal(state.history[1].language, 'en');
    assertSessionInvariant(state);

    // Step 3: blank name is rejected and must not mutate history or lastGreeting
    const historyBeforeReject = state.history;
    assert.throws(() => session.greet('   '), /Blank name is rejected/);
    state = session.getState();
    assert.equal(state.acceptedCount, 2);
    assert.equal(state.rejectedCount, 1);
    assert.equal(state.lastGreeting, 'Hello, Ada!');
    assert.deepEqual(state.history, historyBeforeReject);
    assertSessionInvariant(state);

    // Step 4: another valid operation with non-default language
    const out4 = session.greet('Grace', 'es');
    assert.equal(out4, 'Hola, Grace!');
    state = session.getState();
    assert.equal(state.acceptedCount, 3);
    assert.equal(state.rejectedCount, 1);
    assert.equal(state.lastGreeting, 'Hola, Grace!');
    assertSessionInvariant(state);

    // Step 5: empty string rejected again; state remains consistent
    assert.throws(() => session.greet(''), /Blank name is rejected/);
    state = session.getState();
    assert.equal(state.acceptedCount, 3);
    assert.equal(state.rejectedCount, 2);
    assert.equal(state.lastGreeting, 'Hola, Grace!');
    assertSessionInvariant(state);
  });
});
