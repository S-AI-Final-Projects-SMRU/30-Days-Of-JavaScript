/**
 * Independent simpler reference model for DOM list rendering.
 * Computes the expected state for any supplied list without touching the DOM.
 */
export function referenceRenderModel(items) {
  const normalized = Array.isArray(items) ? items.map((entry) => String(entry)) : [];
  if (normalized.length === 0) {
    return {
      itemCount: 0,
      itemsText: [],
      emptyStateVisible: true,
      emptyStateText: 'No items',
      injectedElementCount: 0
    };
  }

  return {
    itemCount: normalized.length,
    itemsText: normalized,
    emptyStateVisible: false,
    emptyStateText: '',
    injectedElementCount: 0
  };
}

/**
 * Independent expected-result table used by check.mjs to verify
 * both the reference model and the live DOM implementation.
 */
export const EXPECTED_RESULT_TABLE = [
  {
    name: 'three records produce three list items',
    input: ['Alpha', 'Beta', 'Gamma'],
    expected: {
      itemCount: 3,
      itemsText: ['Alpha', 'Beta', 'Gamma'],
      emptyStateVisible: false,
      injectedElementCount: 0
    }
  },
  {
    name: 'empty array shows No items',
    input: [],
    expected: {
      itemCount: 0,
      itemsText: [],
      emptyStateVisible: true,
      emptyStateText: 'No items',
      injectedElementCount: 0
    }
  },
  {
    name: 'script string is displayed as literal text',
    input: ['<script>window.__xssTriggered = true;</script>'],
    expected: {
      itemCount: 1,
      itemsText: ['<script>window.__xssTriggered = true;</script>'],
      emptyStateVisible: false,
      injectedElementCount: 0
    }
  },
  {
    name: 'mixed HTML and script strings are all rendered as text',
    input: ['Plain item', '<b>Bold</b>', '<script>throw new Error("xss")</script>'],
    expected: {
      itemCount: 3,
      itemsText: ['Plain item', '<b>Bold</b>', '<script>throw new Error("xss")</script>'],
      emptyStateVisible: false,
      injectedElementCount: 0
    }
  }
];
