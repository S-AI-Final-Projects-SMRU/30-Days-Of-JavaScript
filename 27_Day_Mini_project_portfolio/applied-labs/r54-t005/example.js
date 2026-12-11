export const STORAGE_KEY = 'r54_t005_portfolio_filter';

export const FIXTURE_PROJECTS = Object.freeze([
  {
    id: 'proj-1',
    title: 'Accessible Task Board',
    summary: 'Keyboard-navigable task list using semantic landmarks and focus rings.',
    tags: ['dom', 'accessibility'],
  },
  {
    id: 'proj-2',
    title: 'Local Notes Vault',
    summary: 'Offline-first notes manager backed by injected storage adapters.',
    tags: ['javascript', 'storage'],
  },
  {
    id: 'proj-3',
    title: 'Responsive Grid Gallery',
    summary: 'CSS grid showcase with deterministic local fixture cards.',
    tags: ['dom', 'css'],
  },
  {
    id: 'proj-4',
    title: 'Fixture Runner CLI',
    summary: 'Repeatable assertion suite for verifying isolated browser sessions.',
    tags: ['javascript', 'testing'],
  },
]);

/**
 * Pure filter helper: returns all projects when tag is null/empty,
 * or only projects whose tags array includes the selected tag.
 */
export function filterProjectsByTag(projects, tag) {
  if (!tag) {
    return projects.slice();
  }
  return projects.filter((project) => project.tags.includes(tag));
}

/**
 * Collects sorted unique tags from the local fixture list.
 */
export function collectTags(projects) {
  const tagSet = new Set();
  for (const project of projects) {
    for (const tag of project.tags) {
      tagSet.add(tag);
    }
  }
  return Array.from(tagSet).sort();
}

/**
 * Creates a default in-memory storage fallback when localStorage is unavailable.
 */
function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

/**
 * Initializes the local portfolio app with injectable dependencies:
 * - projects: local fixture array
 * - now: clock function () => epochMs
 * - storage: { getItem, setItem, removeItem }
 * - emitEvent: callback (eventName, detail) => void
 */
export function initPortfolioApp({
  root = typeof document !== 'undefined' ? document.getElementById('portfolio-app') : null,
  projects = FIXTURE_PROJECTS,
  now = () => Date.now(),
  storage = typeof window !== 'undefined' && window.localStorage
    ? window.localStorage
    : createMemoryStorage(),
  emitEvent = (name, detail) => {
    if (root && typeof CustomEvent === 'function') {
      root.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
    }
  },
} = {}) {
  if (!root) {
    throw new Error('Portfolio root element not found');
  }

  const navLinks = Array.from(root.querySelectorAll('.nav-link'));
  const toolbar = root.querySelector('#tag-toolbar');
  const statusEl = root.querySelector('#filter-status');
  const listEl = root.querySelector('#project-list');
  const allTags = collectTags(projects);

  let activeTag = storage.getItem(STORAGE_KEY) || null;
  if (activeTag && !allTags.includes(activeTag)) {
    activeTag = null;
    storage.removeItem(STORAGE_KEY);
  }

  function renderToolbar() {
    toolbar.textContent = '';

    for (const tag of allTags) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tag-btn';
      btn.dataset.tag = tag;
      btn.setAttribute('aria-pressed', activeTag === tag ? 'true' : 'false');
      btn.textContent = tag;
      btn.addEventListener('click', () => {
        const nextTag = activeTag === tag ? null : tag;
        setFilter(nextTag);
      });
      toolbar.appendChild(btn);
    }

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'clear-btn';
    clearBtn.dataset.action = 'clear-filter';
    clearBtn.textContent = 'Clear filter';
    clearBtn.addEventListener('click', () => {
      setFilter(null);
    });
    toolbar.appendChild(clearBtn);
  }

  function renderProjects(visibleProjects) {
    listEl.textContent = '';

    for (const project of visibleProjects) {
      const item = document.createElement('li');
      item.className = 'project-card';
      item.dataset.projectId = project.id;

      const title = document.createElement('h3');
      title.className = 'project-title';
      title.textContent = project.title;

      const summary = document.createElement('p');
      summary.className = 'project-summary';
      summary.textContent = project.summary;

      const tagsList = document.createElement('ul');
      tagsList.className = 'project-tags';
      for (const tag of project.tags) {
        const tagItem = document.createElement('li');
        tagItem.className = 'project-tag';
        tagItem.textContent = tag;
        tagsList.appendChild(tagItem);
      }

      item.appendChild(title);
      item.appendChild(summary);
      item.appendChild(tagsList);
      listEl.appendChild(item);
    }
  }

  function updateStatus(visibleProjects, timestamp) {
    const iso = new Date(timestamp).toISOString();
    if (activeTag) {
      statusEl.textContent = `Showing ${visibleProjects.length} of ${projects.length} projects (tag: ${activeTag}) @ ${iso}`;
    } else {
      statusEl.textContent = `Showing all ${projects.length} projects @ ${iso}`;
    }
  }

  function syncToolbarPressedState() {
    const buttons = toolbar.querySelectorAll('.tag-btn');
    for (const btn of buttons) {
      btn.setAttribute('aria-pressed', btn.dataset.tag === activeTag ? 'true' : 'false');
    }
  }

  function setFilter(nextTag) {
    activeTag = nextTag || null;
    if (activeTag) {
      storage.setItem(STORAGE_KEY, activeTag);
    } else {
      storage.removeItem(STORAGE_KEY);
    }

    const visibleProjects = filterProjectsByTag(projects, activeTag);
    const timestamp = now();

    syncToolbarPressedState();
    renderProjects(visibleProjects);
    updateStatus(visibleProjects, timestamp);

    emitEvent('portfolio:filter-change', {
      tag: activeTag,
      visibleIds: visibleProjects.map((p) => p.id),
      timestamp,
    });
  }

  function activateNavLink(link) {
    for (const candidate of navLinks) {
      if (candidate === link) {
        candidate.setAttribute('aria-current', 'page');
      } else {
        candidate.removeAttribute('aria-current');
      }
    }

    emitEvent('portfolio:nav-change', {
      section: link.dataset.section,
      timestamp: now(),
    });
  }

  for (let i = 0; i < navLinks.length; i += 1) {
    const link = navLinks[i];
    link.addEventListener('click', (event) => {
      event.preventDefault();
      activateNavLink(link);
    });
    link.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        navLinks[(i + 1) % navLinks.length].focus();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        navLinks[(i - 1 + navLinks.length) % navLinks.length].focus();
      }
    });
  }

  renderToolbar();
  const initialVisible = filterProjectsByTag(projects, activeTag);
  renderProjects(initialVisible);
  updateStatus(initialVisible, now());

  return {
    getActiveTag: () => activeTag,
    getVisibleIds: () => filterProjectsByTag(projects, activeTag).map((p) => p.id),
    setFilter,
  };
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  const root = document.getElementById('portfolio-app');
  if (root) {
    const injected = window.__PORTFOLIO_DEPS__ || {};
    initPortfolioApp({
      root,
      projects: injected.projects || FIXTURE_PROJECTS,
      now: injected.now,
      storage: injected.storage,
      emitEvent: injected.emitEvent,
    });
  }
}
