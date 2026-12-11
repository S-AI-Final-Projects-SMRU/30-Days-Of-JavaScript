(() => {
  'use strict';

  const STORAGE_KEY = 'r54_t001_task_board';
  const STORAGE_VERSION = 1;
  const VALID_FILTERS = new Set(['all', 'active', 'completed']);

  /** Returns a clean default state object for the task board. */
  function createDefaultState() {
    return {
      version: STORAGE_VERSION,
      nextId: 1,
      tasks: []
    };
  }

  /** Validates whether a parsed task entry matches the v1 schema. */
  function isValidTask(item) {
    return (
      Boolean(item) &&
      typeof item === 'object' &&
      !Array.isArray(item) &&
      Number.isInteger(item.id) &&
      item.id > 0 &&
      typeof item.title === 'string' &&
      item.title.trim().length > 0 &&
      typeof item.completed === 'boolean'
    );
  }

  /**
   * Restores versioned board state from localStorage.
   * Any malformed JSON, wrong schema version, or invalid payload resets safely.
   */
  function loadState(storage) {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) {
      return { state: createDefaultState(), statusText: 'Ready (v1 storage).', recovered: false };
    }

    try {
      const parsed = JSON.parse(raw);
      const validEnvelope =
        Boolean(parsed) &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed) &&
        parsed.version === STORAGE_VERSION &&
        Array.isArray(parsed.tasks) &&
        parsed.tasks.every(isValidTask);

      if (!validEnvelope) {
        throw new Error('Invalid storage schema');
      }

      const maxId = parsed.tasks.reduce((highest, task) => Math.max(highest, task.id), 0);
      const nextId =
        Number.isInteger(parsed.nextId) && parsed.nextId > maxId ? parsed.nextId : maxId + 1;

      const state = {
        version: STORAGE_VERSION,
        nextId,
        tasks: parsed.tasks.map((task) => ({
          id: task.id,
          title: task.title.trim(),
          completed: task.completed
        }))
      };

      return {
        state,
        statusText: `Restored ${state.tasks.length} task(s) from v${STORAGE_VERSION} storage.`,
        recovered: false
      };
    } catch {
      const fresh = createDefaultState();
      saveState(storage, fresh);
      return {
        state: fresh,
        statusText: 'Corrupt storage detected and reset to empty v1 board.',
        recovered: true
      };
    }
  }

  /** Persists the versioned board state to localStorage. */
  function saveState(storage, state) {
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: STORAGE_VERSION,
        nextId: state.nextId,
        tasks: state.tasks
      })
    );
  }

  /** Filters tasks according to the active view mode. */
  function getVisibleTasks(tasks, filter) {
    if (filter === 'active') {
      return tasks.filter((task) => !task.completed);
    }
    if (filter === 'completed') {
      return tasks.filter((task) => task.completed);
    }
    return tasks;
  }

  function initTaskBoard() {
    const form = document.getElementById('task-form');
    const input = document.getElementById('task-input');
    const list = document.getElementById('task-list');
    const emptyState = document.getElementById('empty-state');
    const statusEl = document.getElementById('storage-status');
    const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));

    const loaded = loadState(window.localStorage);
    let state = loaded.state;
    let activeFilter = 'all';

    function setStatus(text, recovered) {
      statusEl.textContent = text;
      statusEl.dataset.recovered = recovered ? 'true' : 'false';
    }

    function render() {
      for (const button of filterButtons) {
        const isCurrent = button.dataset.filter === activeFilter;
        button.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      }

      const visible = getVisibleTasks(state.tasks, activeFilter);
      list.replaceChildren();

      for (const task of visible) {
        const item = document.createElement('li');
        item.dataset.taskId = String(task.id);
        item.dataset.completed = task.completed ? 'true' : 'false';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        checkbox.dataset.testid = 'task-toggle';
        checkbox.setAttribute('aria-label', `Complete ${task.title}`);
        checkbox.addEventListener('change', () => {
          state = {
            ...state,
            tasks: state.tasks.map((entry) =>
              entry.id === task.id ? { ...entry, completed: checkbox.checked } : entry
            )
          };
          saveState(window.localStorage, state);
          setStatus(`Saved ${state.tasks.length} task(s) (v${STORAGE_VERSION}).`, false);
          render();
        });

        const titleSpan = document.createElement('span');
        titleSpan.dataset.testid = 'task-title';
        titleSpan.textContent = task.title;

        item.append(checkbox, titleSpan);
        list.append(item);
      }

      emptyState.hidden = visible.length > 0;
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const title = input.value.trim();
      if (!title) {
        return;
      }

      const newTask = {
        id: state.nextId,
        title,
        completed: false
      };

      state = {
        ...state,
        nextId: state.nextId + 1,
        tasks: [...state.tasks, newTask]
      };
      saveState(window.localStorage, state);
      input.value = '';
      setStatus(`Saved ${state.tasks.length} task(s) (v${STORAGE_VERSION}).`, false);
      render();
    });

    for (const button of filterButtons) {
      button.addEventListener('click', () => {
        const nextFilter = button.dataset.filter;
        if (!VALID_FILTERS.has(nextFilter)) {
          return;
        }
        activeFilter = nextFilter;
        render();
      });
    }

    setStatus(loaded.statusText, loaded.recovered);
    render();
  }

  document.addEventListener('DOMContentLoaded', initTaskBoard);
})();
