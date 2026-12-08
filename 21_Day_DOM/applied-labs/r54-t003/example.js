export function renderList(items, listEl, emptyEl) {
  const records = Array.isArray(items) ? items : [];
  listEl.replaceChildren();

  if (records.length === 0) {
    emptyEl.textContent = 'No items';
    emptyEl.hidden = false;
    return;
  }

  emptyEl.hidden = true;
  const fragment = document.createDocumentFragment();
  for (const record of records) {
    const li = document.createElement('li');
    li.setAttribute('data-testid', 'list-item');
    li.textContent = String(record);
    fragment.appendChild(li);
  }
  listEl.appendChild(fragment);
}

export function initApp(doc = document) {
  const listEl = doc.querySelector('[data-testid="item-list"]');
  const emptyEl = doc.querySelector('[data-testid="empty-state"]');
  if (!listEl || !emptyEl) {
    return null;
  }

  const applyList = (items) => renderList(items, listEl, emptyEl);

  doc.querySelector('[data-testid="preset-three"]')?.addEventListener('click', () => {
    applyList(['Alpha', 'Beta', 'Gamma']);
  });
  doc.querySelector('[data-testid="preset-empty"]')?.addEventListener('click', () => {
    applyList([]);
  });
  doc.querySelector('[data-testid="preset-script"]')?.addEventListener('click', () => {
    applyList(['<script>window.__xssTriggered = true;</script>']);
  });

  // Initial render starts with the empty state.
  applyList([]);

  if (typeof window !== 'undefined') {
    window.renderSuppliedList = applyList;
  }
  return applyList;
}

if (typeof document !== 'undefined') {
  initApp(document);
}
