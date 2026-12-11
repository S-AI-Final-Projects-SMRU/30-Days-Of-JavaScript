import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXPECTED_RESULT_TABLE, referenceRenderModel } from './reference.js';

const LAB_DIR = path.dirname(fileURLToPath(import.meta.url));

const STATIC_FILES = new Map([
  ['/', { file: 'index.html', contentType: 'text/html; charset=utf-8' }],
  ['/index.html', { file: 'index.html', contentType: 'text/html; charset=utf-8' }],
  ['/example.js', { file: 'example.js', contentType: 'application/javascript; charset=utf-8' }]
]);

async function loadPlaywright() {
  try {
    return await import('@playwright/test');
  } catch (error) {
    if (
      error &&
      (error.code === 'ERR_MODULE_NOT_FOUND' || String(error.message).includes('@playwright/test'))
    ) {
      console.error(
        [
          'Missing dependency: @playwright/test is not installed in 21_Day_DOM/applied-labs/r54-t003.',
          'Install dependencies and Chromium first:',
          '  cd 21_Day_DOM/applied-labs/r54-t003 && npm ci && npx playwright install chromium',
          'Then run the check from the repository root:',
          '  node 21_Day_DOM/applied-labs/r54-t003/check.mjs'
        ].join('\n')
      );
      process.exit(1);
    }
    throw error;
  }
}

function startLocalServer() {
  const server = http.createServer(async (req, res) => {
    const requestPath = (req.url || '/').split('?')[0];
    const entry = STATIC_FILES.get(requestPath);
    if (!entry) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    try {
      const content = await fs.readFile(path.join(LAB_DIR, entry.file));
      res.writeHead(200, { 'Content-Type': entry.contentType });
      res.end(content);
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(error instanceof Error ? error.message : 'Internal Server Error');
    }
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        reject(new Error('Failed to bind local HTTP server'));
        return;
      }
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

function attachErrorCollectors(page, expect) {
  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
    }
  });
  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
  });

  return {
    assertNoErrors() {
      expect(consoleErrors, `Unexpected console errors: ${consoleErrors.join('; ')}`).toEqual([]);
      expect(pageErrors, `Unexpected page errors: ${pageErrors.join('; ')}`).toEqual([]);
    }
  };
}

async function assertMatchesReference(page, expect, input) {
  const ref = referenceRenderModel(input);
  const listItems = page.getByTestId('list-item');
  const emptyState = page.getByTestId('empty-state');

  await expect(listItems).toHaveCount(ref.itemCount);
  if (ref.itemCount > 0) {
    await expect(listItems).toHaveText(ref.itemsText);
  }

  if (ref.emptyStateVisible) {
    await expect(emptyState).toBeVisible();
    await expect(emptyState).toHaveText(ref.emptyStateText);
  } else {
    await expect(emptyState).toBeHidden();
  }

  const injectedElementCount = await page.locator('[data-testid="item-list"] li *').count();
  expect(injectedElementCount).toBe(ref.injectedElementCount);

  const xssTriggered = await page.evaluate(() => Boolean(window.__xssTriggered));
  expect(xssTriggered).toBe(false);
}

async function runTests() {
  const { chromium, expect } = await loadPlaywright();
  const { server, baseUrl } = await startLocalServer();
  let browser;

  try {
    browser = await chromium.launch({ headless: true });
  } catch (error) {
    await new Promise((resolve) => server.close(resolve));
    if (String(error?.message || '').includes("Executable doesn't exist")) {
      console.error(
        [
          'Missing browser: Playwright Chromium is not installed.',
          'Install it first:',
          '  cd 21_Day_DOM/applied-labs/r54-t003 && npx playwright install chromium',
          'Then run the check from the repository root:',
          '  node 21_Day_DOM/applied-labs/r54-t003/check.mjs'
        ].join('\n')
      );
      process.exit(1);
    }
    throw error;
  }

  let passedCount = 0;

  async function runCase(name, fn) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = attachErrorCollectors(page, expect);
    try {
      await fn(page);
      errors.assertNoErrors();
      passedCount += 1;
      console.log(`PASS: ${name}`);
    } finally {
      await context.close();
    }
  }

  try {
    // Compare reference model against the independent expected-result table and live DOM.
    for (const row of EXPECTED_RESULT_TABLE) {
      await runCase(`reference comparison — ${row.name}`, async (page) => {
        const ref = referenceRenderModel(row.input);
        expect(ref.itemCount).toBe(row.expected.itemCount);
        expect(ref.itemsText).toEqual(row.expected.itemsText);
        expect(ref.emptyStateVisible).toBe(row.expected.emptyStateVisible);
        expect(ref.injectedElementCount).toBe(row.expected.injectedElementCount);
        if (row.expected.emptyStateText !== undefined) {
          expect(ref.emptyStateText).toBe(row.expected.emptyStateText);
        }

        await page.goto(baseUrl);
        if (row.name === 'three records produce three list items') {
          await page.getByTestId('preset-three').click();
        } else if (row.name === 'empty array shows No items') {
          await page.getByTestId('preset-empty').click();
        } else if (row.name === 'script string is displayed as literal text') {
          await page.getByTestId('preset-script').click();
        } else {
          await page.evaluate((items) => window.renderSuppliedList(items), row.input);
        }

        await assertMatchesReference(page, expect, row.input);
      });
    }

    await runCase('toggle from non-empty list back to empty state cleanly', async (page) => {
      await page.goto(baseUrl);
      await page.getByTestId('preset-three').click();
      await assertMatchesReference(page, expect, ['Alpha', 'Beta', 'Gamma']);

      await page.getByTestId('preset-empty').click();
      await assertMatchesReference(page, expect, []);
    });

    console.log(`ALL ${passedCount} CHECKS PASSED`);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

runTests().catch((error) => {
  console.error('CHECK FAILED:', error);
  process.exitCode = 1;
});
