import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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
          'Missing dependency: @playwright/test is not installed in 30_Day_Mini_project_final/applied-labs/r54-t001.',
          'Install dependencies and Chromium first:',
          '  cd 30_Day_Mini_project_final/applied-labs/r54-t001 && npm ci && npx playwright install chromium',
          'Then run the check from the repository root:',
          '  node 30_Day_Mini_project_final/applied-labs/r54-t001/check.mjs'
        ].join('\n')
      );
      process.exit(1);
    }
    throw error;
  }
}

const LAB_DIR = path.dirname(fileURLToPath(import.meta.url));
const STORAGE_KEY = 'r54_t001_task_board';

const STATIC_FILES = new Map([
  ['/', { file: 'index.html', contentType: 'text/html; charset=utf-8' }],
  ['/index.html', { file: 'index.html', contentType: 'text/html; charset=utf-8' }],
  ['/example.js', { file: 'example.js', contentType: 'application/javascript; charset=utf-8' }]
]);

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
          '  cd 30_Day_Mini_project_final/applied-labs/r54-t001 && npx playwright install chromium',
          'Then run the check from the repository root:',
          '  node 30_Day_Mini_project_final/applied-labs/r54-t001/check.mjs'
        ].join('\n')
      );
      process.exit(1);
    }
    throw error;
  }
  const results = [];

  async function runCase(name, fn) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = attachErrorCollectors(page, expect);
    try {
      const details = await fn(page);
      errors.assertNoErrors();
      results.push({ name, status: 'passed', ...details });
      console.log(`PASS: ${name}`);
    } finally {
      await context.close();
    }
  }

  try {
    await runCase('add two tasks, complete one, reload, and filter completed', async (page) => {
      await page.goto(baseUrl);
      await expect(page.getByTestId('empty-state')).toBeVisible();
      await expect(page.getByTestId('task-title')).toHaveCount(0);

      const input = page.getByTestId('task-input');
      const addButton = page.getByTestId('add-task-btn');

      await input.fill('Buy milk');
      await addButton.click();
      await input.fill('Write tests');
      await addButton.click();

      await expect(page.getByTestId('task-title')).toHaveText(['Buy milk', 'Write tests']);

      await page.getByRole('checkbox', { name: 'Complete Buy milk' }).check();

      const storedBeforeReload = await page.evaluate((key) => {
        return JSON.parse(window.localStorage.getItem(key) || 'null');
      }, STORAGE_KEY);
      expect(storedBeforeReload).toEqual({
        version: 1,
        nextId: 3,
        tasks: [
          { id: 1, title: 'Buy milk', completed: true },
          { id: 2, title: 'Write tests', completed: false }
        ]
      });

      await page.reload();

      await expect(page.getByTestId('task-title')).toHaveText(['Buy milk', 'Write tests']);
      await expect(page.getByRole('checkbox', { name: 'Complete Buy milk' })).toBeChecked();
      await expect(page.getByRole('checkbox', { name: 'Complete Write tests' })).not.toBeChecked();

      await page.getByTestId('filter-completed').click();
      const completedTitles = page.getByTestId('task-title');
      await expect(completedTitles).toHaveCount(1);
      await expect(completedTitles).toHaveText(['Buy milk']);
      const completedActual = await completedTitles.allTextContents();

      await page.getByTestId('filter-active').click();
      await expect(page.getByTestId('task-title')).toHaveText(['Write tests']);

      await page.getByTestId('filter-all').click();
      await expect(page.getByTestId('task-title')).toHaveText(['Buy milk', 'Write tests']);

      return {
        input: ['Buy milk', 'Write tests', 'complete: Buy milk', 'reload', 'filter: completed'],
        expected: ['Buy milk'],
        actual: completedActual
      };
    });

    await runCase('handle corrupt JSON in localStorage and recover cleanly', async (page) => {
      await page.goto(baseUrl);
      await page.evaluate((key) => {
        window.localStorage.setItem(key, '{corrupt-json');
      }, STORAGE_KEY);

      await page.reload();

      await expect(page.getByTestId('task-title')).toHaveCount(0);
      await expect(page.getByTestId('empty-state')).toBeVisible();
      await expect(page.getByTestId('storage-status')).toHaveAttribute('data-recovered', 'true');
      await expect(page.getByTestId('storage-status')).toContainText('Corrupt storage detected');

      const recoveredStore = await page.evaluate((key) => {
        return JSON.parse(window.localStorage.getItem(key) || 'null');
      }, STORAGE_KEY);
      expect(recoveredStore).toEqual({ version: 1, nextId: 1, tasks: [] });

      await page.getByTestId('task-input').fill('Recovered task');
      await page.getByTestId('add-task-btn').click();
      await page.reload();

      await expect(page.getByTestId('task-title')).toHaveText(['Recovered task']);
      return {
        input: '{corrupt-json -> reload -> add "Recovered task" -> reload',
        expected: ['Recovered task'],
        actual: await page.getByTestId('task-title').allTextContents()
      };
    });

    await runCase('handle unsupported schema version and malformed task entries', async (page) => {
      await page.goto(baseUrl);

      await page.evaluate((key) => {
        window.localStorage.setItem(
          key,
          JSON.stringify({ version: 99, nextId: 2, tasks: [{ id: 1, title: 'Legacy', completed: false }] })
        );
      }, STORAGE_KEY);
      await page.reload();

      await expect(page.getByTestId('task-title')).toHaveCount(0);
      await expect(page.getByTestId('storage-status')).toHaveAttribute('data-recovered', 'true');

      await page.evaluate((key) => {
        window.localStorage.setItem(
          key,
          JSON.stringify({ version: 1, nextId: 2, tasks: [{ id: 'bad', title: '', completed: 'no' }] })
        );
      }, STORAGE_KEY);
      await page.reload();

      await expect(page.getByTestId('task-title')).toHaveCount(0);
      await expect(page.getByTestId('storage-status')).toHaveAttribute('data-recovered', 'true');

      return {
        input: 'version: 99 and malformed v1 task entries',
        expected: 'reset to empty v1 board with recovered=true',
        actual: await page.getByTestId('storage-status').getAttribute('data-recovered')
      };
    });

    await runCase('ignore whitespace-only task submissions', async (page) => {
      await page.goto(baseUrl);
      await page.getByTestId('task-input').fill('   ');
      await page.getByTestId('add-task-btn').click();

      await expect(page.getByTestId('task-title')).toHaveCount(0);
      await expect(page.getByTestId('empty-state')).toBeVisible();

      return {
        input: 'whitespace-only title "   "',
        expected: 0,
        actual: await page.getByTestId('task-title').count()
      };
    });

    console.log(`ALL ${results.length} CHECKS PASSED`);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

runTests().catch((error) => {
  console.error('CHECK FAILED:', error);
  process.exitCode = 1;
});
