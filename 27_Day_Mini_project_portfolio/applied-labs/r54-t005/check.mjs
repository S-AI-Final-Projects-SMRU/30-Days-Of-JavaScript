import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { FIXTURE_PROJECTS, collectTags, filterProjectsByTag } from './example.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function startStaticServer(rootDir) {
  const server = http.createServer(async (req, res) => {
    try {
      const reqPath = (req.url || '/').split('?')[0];
      const relPath = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
      const fullPath = path.resolve(rootDir, relPath);
      if (!fullPath.startsWith(rootDir + path.sep) && fullPath !== rootDir) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      const data = await fs.readFile(fullPath);
      const ext = path.extname(fullPath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({ server, url: `http://127.0.0.1:${address.port}` });
    });
  });
}

async function getActiveFocusInfo(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return null;
    const style = window.getComputedStyle(el);
    return {
      tagName: el.tagName,
      text: el.textContent?.trim() || '',
      section: el.dataset.section || null,
      tag: el.dataset.tag || null,
      action: el.dataset.action || null,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
    };
  });
}

function assertFocusVisible(focusInfo, label) {
  assert.ok(focusInfo, `${label}: expected an active focused element`);
  assert.notEqual(focusInfo.outlineStyle, 'none', `${label}: focus outlineStyle must not be none`);
  assert.ok(
    Number.parseFloat(focusInfo.outlineWidth) > 0,
    `${label}: focus outlineWidth must be > 0, got ${focusInfo.outlineWidth}`
  );
}

async function tabUntil(page, predicate, maxTabs = 20) {
  for (let i = 0; i < maxTabs; i += 1) {
    await page.keyboard.press('Tab');
    const info = await getActiveFocusInfo(page);
    if (info && predicate(info)) {
      return info;
    }
  }
  throw new Error(`Did not reach target element within ${maxTabs} Tab presses`);
}

async function runIsolatedSession(browser, baseUrl, runLabel) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(String(err));
  });

  await page.addInitScript(() => {
    let tick = Date.parse('2026-01-15T10:00:00.000Z');
    const storageMap = {};
    const events = [];

    window.__INJECTED_STATE__ = {
      storage: storageMap,
      events,
    };

    window.__PORTFOLIO_DEPS__ = {
      now: () => {
        const current = tick;
        tick += 1000;
        return current;
      },
      storage: {
        getItem(key) {
          return Object.prototype.hasOwnProperty.call(storageMap, key) ? storageMap[key] : null;
        },
        setItem(key, value) {
          storageMap[key] = String(value);
        },
        removeItem(key) {
          delete storageMap[key];
        },
      },
      emitEvent(name, detail) {
        events.push({ name, detail });
      },
    };
  });

  try {
    await page.goto(baseUrl, { waitUntil: 'networkidle' });

    const initialIds = await page.locator('#project-list .project-card').evaluateAll((els) =>
      els.map((el) => el.dataset.projectId)
    );
    const initialStatus = await page.locator('#filter-status').textContent();
    assert.deepStrictEqual(
      initialIds,
      ['proj-1', 'proj-2', 'proj-3', 'proj-4'],
      `${runLabel}: initial render must show all 4 fixture projects`
    );

    // 1. Keyboard navigation: Tab to nav link, ArrowRight to Projects, Enter to activate
    await tabUntil(page, (info) => info.section === 'about');
    await page.keyboard.press('ArrowRight');
    const navFocus = await getActiveFocusInfo(page);
    assert.equal(navFocus?.section, 'projects', `${runLabel}: ArrowRight should focus Projects nav link`);
    assertFocusVisible(navFocus, `${runLabel} nav link`);
    await page.keyboard.press('Enter');

    const activeNavSection = await page
      .locator('.nav-link[aria-current="page"]')
      .getAttribute('data-section');
    assert.equal(activeNavSection, 'projects', `${runLabel}: Enter should set aria-current="page" on Projects`);

    // 2. Select tag 'dom' via keyboard
    const domBtnFocus = await tabUntil(page, (info) => info.tag === 'dom');
    assertFocusVisible(domBtnFocus, `${runLabel} dom tag button`);
    await page.keyboard.press('Enter');

    const filteredIds = await page.locator('#project-list .project-card').evaluateAll((els) =>
      els.map((el) => el.dataset.projectId)
    );
    const filteredStatus = await page.locator('#filter-status').textContent();
    const domPressed = await page.locator('.tag-btn[data-tag="dom"]').getAttribute('aria-pressed');

    assert.deepStrictEqual(
      filteredIds,
      ['proj-1', 'proj-3'],
      `${runLabel}: selecting 'dom' tag must show only matching fixture projects`
    );
    assert.equal(domPressed, 'true', `${runLabel}: selected tag button must have aria-pressed="true"`);

    // 3. Clear filter via keyboard and verify focus remains visible
    const clearBtnFocus = await tabUntil(page, (info) => info.action === 'clear-filter');
    assertFocusVisible(clearBtnFocus, `${runLabel} Clear filter button (before Enter)`);
    await page.keyboard.press('Enter');
    const clearBtnFocusAfter = await getActiveFocusInfo(page);
    assertFocusVisible(clearBtnFocusAfter, `${runLabel} Clear filter button (after Enter)`);

    const restoredIds = await page.locator('#project-list .project-card').evaluateAll((els) =>
      els.map((el) => el.dataset.projectId)
    );
    const restoredStatus = await page.locator('#filter-status').textContent();
    const allPressedStates = await page.locator('.tag-btn').evaluateAll((els) =>
      els.map((el) => el.getAttribute('aria-pressed'))
    );

    assert.deepStrictEqual(
      restoredIds,
      ['proj-1', 'proj-2', 'proj-3', 'proj-4'],
      `${runLabel}: clearing filter must restore all 4 fixture projects`
    );
    assert.ok(
      allPressedStates.every((state) => state === 'false'),
      `${runLabel}: all tag buttons must reset to aria-pressed="false"`
    );

    const injectedState = await page.evaluate(() => window.__INJECTED_STATE__);

    assert.deepStrictEqual(consoleErrors, [], `${runLabel}: unexpected console errors: ${consoleErrors.join('; ')}`);
    assert.deepStrictEqual(pageErrors, [], `${runLabel}: unexpected page errors: ${pageErrors.join('; ')}`);

    return {
      initialIds,
      initialStatus,
      activeNavSection,
      filteredIds,
      filteredStatus,
      restoredIds,
      restoredStatus,
      injectedState,
    };
  } finally {
    await context.close();
  }
}

async function main() {
  // Check 1: Pure fixture helpers
  assert.deepStrictEqual(
    collectTags(FIXTURE_PROJECTS),
    ['accessibility', 'css', 'dom', 'javascript', 'storage', 'testing']
  );
  assert.deepStrictEqual(
    filterProjectsByTag(FIXTURE_PROJECTS, 'dom').map((p) => p.id),
    ['proj-1', 'proj-3']
  );
  assert.deepStrictEqual(
    filterProjectsByTag(FIXTURE_PROJECTS, null).map((p) => p.id),
    ['proj-1', 'proj-2', 'proj-3', 'proj-4']
  );
  console.log('PASS: pure fixture helpers filter and collect tags deterministically');

  const { server, url } = await startStaticServer(__dirname);
  const browser = await chromium.launch();

  try {
    // Check 2 & 3: Isolated Run 1
    const run1 = await runIsolatedSession(browser, url, 'Run 1');
    console.log('PASS: Run 1 keyboard navigation, tag filter, clear, visible focus, and zero errors');

    // Check 4: Isolated Run 2
    const run2 = await runIsolatedSession(browser, url, 'Run 2');
    console.log('PASS: Run 2 keyboard navigation, tag filter, clear, visible focus, and zero errors');

    // Check 5: Agreement between two isolated runs
    assert.deepStrictEqual(run1, run2, 'Two isolated runs must produce identical deterministic results');
    console.log('PASS: two isolated runs agree identically (clock, storage, events, and DOM state)');

    console.log('ALL 4 CHECKS PASSED');
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((err) => {
  console.error('FAIL:', err);
  process.exitCode = 1;
});
