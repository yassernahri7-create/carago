const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const repoRoot = path.resolve(__dirname, '..');
const adminServerPath = path.join(repoRoot, 'admin-server.cjs');
const bundledDataPath = path.join(repoRoot, 'backend', 'db.json');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function spawnProcess(command, args, env, logBucket) {
  const child = spawn(command, args, {
    cwd: repoRoot,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: false
  });

  child.stdout.on('data', (chunk) => {
    logBucket.stdout += chunk.toString();
  });

  child.stderr.on('data', (chunk) => {
    logBucket.stderr += chunk.toString();
  });

  return child;
}

async function stopProcess(child) {
  if (!child || child.killed) return;
  if (process.platform === 'win32') {
    spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `taskkill /pid ${child.pid} /t /f`], {
      cwd: repoRoot,
      stdio: 'ignore'
    });
  } else {
    child.kill('SIGTERM');
  }
  await new Promise((resolve) => {
    child.once('exit', () => resolve());
    setTimeout(() => resolve(), 4000);
  });
}

async function waitForUrl(url, timeoutMs = 20000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch (_error) {
      // still booting
    }
    await sleep(300);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function run() {
  const bundledData = JSON.parse(fs.readFileSync(bundledDataPath, 'utf8'));
  const starterFleetCar = Array.isArray(bundledData.fleet) && bundledData.fleet.length > 0 ? bundledData.fleet[0] : null;
  assert.ok(starterFleetCar && starterFleetCar.slug, 'starter fleet car slug is required for reservation smoke test');

  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'carago-reservation-smoke-'));
  const storageDir = path.join(tempRoot, 'storage');
  const uploadsDir = path.join(storageDir, 'uploads');
  const dataFile = path.join(storageDir, 'db.json');
  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.copyFileSync(bundledDataPath, dataFile);

  const adminPort = 3117;
  const vitePort = 4173;
  const adminBaseUrl = `http://127.0.0.1:${adminPort}`;
  const appBaseUrl = `http://127.0.0.1:${vitePort}`;

  const sharedEnv = {
    ...process.env,
    NODE_ENV: 'test',
    STORAGE_DIR: storageDir,
    DATA_FILE: dataFile,
    UPLOADS_DIR: uploadsDir,
    COOKIE_SECURE: 'false'
  };

  const adminLogs = { stdout: '', stderr: '' };
  const viteLogs = { stdout: '', stderr: '' };

  const adminServer = spawnProcess(process.execPath, [adminServerPath], {
    ...sharedEnv,
    ADMIN_PORT: String(adminPort),
    ADMIN_USER: 'smoke-admin',
    ADMIN_PASS: 'smoke-pass-123'
  }, adminLogs);

  const viteServer = spawnProcess(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `npm.cmd run dev -- --host 127.0.0.1 --port ${vitePort}`], {
    ...sharedEnv,
    VITE_ADMIN_PROXY_TARGET: adminBaseUrl
  }, viteLogs);

  let browser;
  try {
    await Promise.all([
      waitForUrl(`${adminBaseUrl}/health`),
      waitForUrl(appBaseUrl)
    ]);

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    await context.addInitScript(() => {
      window.localStorage.setItem('nc_lang', 'en');
    });

    const page = await context.newPage();
    await page.goto(`${appBaseUrl}/cars/${starterFleetCar.slug}`, { waitUntil: 'networkidle' });

    await page.getByRole('button', { name: 'Continue' }).waitFor({ timeout: 10000 });
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByText('Choose dates and time').waitFor({ timeout: 5000 });
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByText('Pickup mode').waitFor({ timeout: 5000 });
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByText('Confirm the address').waitFor({ timeout: 5000 });
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByText('Customer info').waitFor({ timeout: 5000 });

    const confirmButton = page.getByRole('button', { name: 'Confirm on WhatsApp' });
    await confirmButton.click();
    await page.getByText('Please enter a clear name with at least 2 characters.').waitFor({ timeout: 5000 });
    await page.getByText('Please enter a valid WhatsApp phone number.').waitFor({ timeout: 5000 });

    const nameInput = page.locator('label', { hasText: 'Full name' }).locator('input');
    const phoneInput = page.locator('label', { hasText: 'Phone number' }).locator('input');
    await nameInput.fill('John Doe');
    await phoneInput.fill('123');
    await confirmButton.click();
    await page.getByText('Please enter a valid WhatsApp phone number.').waitFor({ timeout: 5000 });

    await phoneInput.fill('+212612345678');
    const popupPromise = context.waitForEvent('page');
    await confirmButton.click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded').catch(() => {});

    const popupUrl = popup.url();
    const popupText = new URL(popupUrl).searchParams.get('text') || '';
    assert.match(popupUrl, /^https:\/\/(wa\.me|api\.whatsapp\.com\/send)/, 'final action should open WhatsApp');
    assert.match(popupText, /John Doe/, 'WhatsApp link should include the validated customer name');
    assert.match(popupText, /212612345678/, 'WhatsApp link should include the validated phone number');

    console.log('Reservation smoke test passed: booking wizard validates lead info and opens WhatsApp with the expected payload.');
  } finally {
    if (browser) await browser.close();
    await Promise.all([stopProcess(viteServer), stopProcess(adminServer)]);
    fs.rmSync(tempRoot, { recursive: true, force: true });

    if (adminLogs.stderr.trim()) process.stderr.write(adminLogs.stderr);
    if (viteLogs.stderr.trim()) process.stderr.write(viteLogs.stderr);

  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
