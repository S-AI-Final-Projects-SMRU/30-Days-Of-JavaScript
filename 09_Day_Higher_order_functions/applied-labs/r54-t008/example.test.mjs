import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  PUBLISHED_FIXTURES,
  calculatePaidOrdersTotal,
  createOrderPipelineSession,
  runFailureAndRecoveryDemo,
} = require('./example.js');

test('paid 10, unpaid 20, paid 5 gives 15 and no paid orders gives 0', () => {
  assert.equal(calculatePaidOrdersTotal(PUBLISHED_FIXTURES.validMixedOrders), 15);
  assert.equal(calculatePaidOrdersTotal(PUBLISHED_FIXTURES.noPaidOrders), 0);
  assert.equal(calculatePaidOrdersTotal([]), 0);
});

test('demonstrates empty state, error state, and recovery without restarting the session', () => {
  const results = runFailureAndRecoveryDemo();

  assert.equal(results.length, 3);
  assert.deepEqual(results[0], {
    batch: 1,
    label: 'empty-no-paid-orders',
    ok: true,
    state: 'empty',
    paidCount: 0,
    grandTotal: 0,
  });
  assert.equal(results[1].ok, false);
  assert.equal(results[1].state, 'error');
  assert.equal(results[1].error, 'orders must be an array');
  assert.deepEqual(results[2], {
    batch: 3,
    label: 'recovery-valid-orders',
    ok: true,
    state: 'recovered',
    paidCount: 2,
    grandTotal: 15,
  });
});

test('session recovers cleanly after an invalid order total as well', () => {
  const session = createOrderPipelineSession();

  const failed = session.processBatch('bad-total', [{ id: 'ord-x', status: 'paid', total: NaN }]);
  assert.equal(failed.ok, false);
  assert.equal(failed.state, 'error');

  const recovered = session.processBatch('valid-next', PUBLISHED_FIXTURES.validMixedOrders);
  assert.equal(recovered.ok, true);
  assert.equal(recovered.state, 'recovered');
  assert.equal(recovered.grandTotal, 15);
  assert.equal(session.getHistory().length, 2);
});
