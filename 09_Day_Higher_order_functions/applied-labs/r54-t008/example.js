'use strict';

/**
 * Local fixtures for the Day 9 higher-order functions applied lab (R54-T008).
 * Demonstrates filter -> map -> reduce on order batches, including empty/error
 * states and recovery on the next valid input within the same session.
 */
const PUBLISHED_FIXTURES = {
  noPaidOrders: [
    { id: 'ord-1', status: 'unpaid', total: 20 },
  ],
  invalidBatch: null,
  validMixedOrders: [
    { id: 'ord-2', status: 'paid', total: 10 },
    { id: 'ord-3', status: 'unpaid', total: 20 },
    { id: 'ord-4', status: 'paid', total: 5 },
  ],
};

/**
 * Filters paid orders, maps their totals, and reduces to a grand total.
 * Providing `0` as the initial value to `reduce` ensures an empty filtered
 * array ("no paid orders") safely evaluates to `0` instead of throwing.
 *
 * @param {Array<{ id?: string, status: string, total: number }>} orders
 * @returns {number}
 */
function calculatePaidOrdersTotal(orders) {
  if (!Array.isArray(orders)) {
    throw new TypeError('orders must be an array');
  }

  const paidOrders = orders.filter((order) => order && order.status === 'paid');
  const paidTotals = paidOrders.map((order) => {
    if (typeof order.total !== 'number' || !Number.isFinite(order.total)) {
      throw new TypeError(`Invalid order total for ${order.id ?? 'unknown order'}`);
    }
    return order.total;
  });

  return paidTotals.reduce((grandTotal, amount) => grandTotal + amount, 0);
}

/**
 * Creates a stateful pipeline session that processes multiple order batches
 * sequentially without restarting on empty or invalid inputs.
 */
function createOrderPipelineSession() {
  let batchIndex = 0;
  let lastError = null;
  const history = [];

  function processBatch(label, orders) {
    batchIndex += 1;
    try {
      const grandTotal = calculatePaidOrdersTotal(orders);
      const paidCount = orders.filter((order) => order && order.status === 'paid').length;
      const recovered = lastError !== null;
      const state = paidCount === 0 ? 'empty' : recovered ? 'recovered' : 'ok';

      lastError = null;
      const result = {
        batch: batchIndex,
        label,
        ok: true,
        state,
        paidCount,
        grandTotal,
      };
      history.push(result);
      return result;
    } catch (err) {
      lastError = err.message;
      const result = {
        batch: batchIndex,
        label,
        ok: false,
        state: 'error',
        error: err.message,
      };
      history.push(result);
      return result;
    }
  }

  return {
    processBatch,
    getHistory: () => history.slice(),
  };
}

/**
 * Runs the end-to-end failure-and-recovery demonstration in a single session:
 * 1. Empty state: no paid orders -> 0
 * 2. Error state: invalid batch -> caught without crashing the session
 * 3. Recovery: next valid batch (paid 10, unpaid 20, paid 5) -> 15
 */
function runFailureAndRecoveryDemo() {
  const session = createOrderPipelineSession();

  return [
    session.processBatch('empty-no-paid-orders', PUBLISHED_FIXTURES.noPaidOrders),
    session.processBatch('error-invalid-batch', PUBLISHED_FIXTURES.invalidBatch),
    session.processBatch('recovery-valid-orders', PUBLISHED_FIXTURES.validMixedOrders),
  ];
}

if (require.main === module) {
  const results = runFailureAndRecoveryDemo();
  for (const entry of results) {
    console.log(JSON.stringify(entry));
  }
}

module.exports = {
  PUBLISHED_FIXTURES,
  calculatePaidOrdersTotal,
  createOrderPipelineSession,
  runFailureAndRecoveryDemo,
};
