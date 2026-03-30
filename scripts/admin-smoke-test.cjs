const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const repoRoot = path.resolve(__dirname, '..');
const adminServerPath = path.join(repoRoot, 'admin-server.cjs');
const bundledDataPath = path.join(repoRoot, 'backend', 'db.json');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createTinyPngBuffer() {
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR42mP8z/C/HwAF/gL+q3VIYQAAAABJRU5ErkJggg==',
    'base64'
  );
}

function spawnAdminServer(env, logs) {
  const child = spawn(process.execPath, [adminServerPath], {
    cwd: repoRoot,
    env,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  child.stdout.on('data', (chunk) => {
    logs.stdout += chunk.toString();
  });
  child.stderr.on('data', (chunk) => {
    logs.stderr += chunk.toString();
  });

  return child;
}

async function stopServer(child) {
  if (!child || child.killed) return;
  child.kill('SIGTERM');
  await new Promise((resolve) => {
    child.once('exit', () => resolve());
    setTimeout(() => resolve(), 3000);
  });
}

function createCookieJar() {
  const values = new Map();

  return {
    setFromHeader(header) {
      if (!header) return;
      const entries = Array.isArray(header) ? header : [header];
      for (const entry of entries) {
        const firstPart = String(entry).split(';')[0];
        const separator = firstPart.indexOf('=');
        if (separator === -1) continue;
        const key = firstPart.slice(0, separator).trim();
        const value = firstPart.slice(separator + 1).trim();
        if (!key) continue;
        if (value) {
          values.set(key, value);
        } else {
          values.delete(key);
        }
      }
    },
    toHeader() {
      return Array.from(values.entries())
        .map(([key, value]) => `${key}=${value}`)
        .join('; ');
    }
  };
}

async function waitForServer(baseUrl, timeoutMs = 15000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) {
        return;
      }
    } catch (_error) {
      // Server is not ready yet.
    }
    await sleep(250);
  }
  throw new Error(`Timed out waiting for admin server at ${baseUrl}`);
}

async function request(baseUrl, cookieJar, pathname, options = {}) {
  const headers = { ...(options.headers || {}) };
  const cookieHeader = cookieJar.toHeader();
  if (cookieHeader) {
    headers.Cookie = cookieHeader;
  }

  const response = await fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers
  });

  const setCookieHeader = response.headers.get('set-cookie');
  if (setCookieHeader) {
    cookieJar.setFromHeader(setCookieHeader);
  }

  const text = await response.text();
  let body = {};
  if (text) {
    try {
      body = JSON.parse(text);
    } catch (_error) {
      body = { raw: text };
    }
  }

  return { response, body };
}

async function run() {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'carago-admin-smoke-'));
  const storageDir = path.join(tempRoot, 'storage');
  const uploadsDir = path.join(storageDir, 'uploads');
  const dataFile = path.join(storageDir, 'db.json');
  const auditLogFile = path.join(storageDir, 'audit.log');
  const sessionFile = path.join(storageDir, 'sessions.json');
  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.copyFileSync(bundledDataPath, dataFile);

  const port = 3115;
  const baseUrl = `http://127.0.0.1:${port}`;
  const adminUser = 'smoke-admin';
  const adminPass = 'smoke-pass-123';
  const env = {
    ...process.env,
    NODE_ENV: 'test',
    ADMIN_PORT: String(port),
    ADMIN_USER: adminUser,
    ADMIN_PASS: adminPass,
    STORAGE_DIR: storageDir,
    DATA_FILE: dataFile,
    UPLOADS_DIR: uploadsDir,
    COOKIE_SECURE: 'false'
  };
  const logs = { stdout: '', stderr: '' };
  let server = spawnAdminServer(env, logs);

  try {
    await waitForServer(baseUrl);

    const cookieJar = createCookieJar();

    const invalidLogin = await request(baseUrl, cookieJar, '/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: adminUser, password: 'wrong-pass' })
    });
    assert.equal(invalidLogin.response.status, 401, 'invalid login should return 401');

    const login = await request(baseUrl, cookieJar, '/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: adminUser, password: adminPass })
    });
    assert.equal(login.response.status, 200, 'valid login should return 200');
    assert.equal(login.body.ok, true, 'valid login should respond ok');

    const sessionAfterLogin = await request(baseUrl, cookieJar, '/api/admin/session');
    assert.equal(sessionAfterLogin.response.status, 200, 'session check should return 200');
    assert.equal(sessionAfterLogin.body.authenticated, true, 'session should be authenticated after login');

    await stopServer(server);
    server = spawnAdminServer(env, logs);
    await waitForServer(baseUrl);

    const sessionAfterRestart = await request(baseUrl, cookieJar, '/api/admin/session');
    assert.equal(sessionAfterRestart.response.status, 200, 'session should still be readable after restart');
    assert.equal(sessionAfterRestart.body.authenticated, true, 'session should survive an admin server restart');

    const adminData = await request(baseUrl, cookieJar, '/api/admin/data');
    assert.equal(adminData.response.status, 200, 'admin data should be readable after login');
    assert.ok(adminData.body.settings, 'admin data should include settings');

    const savePayload = {
      ...adminData.body,
      settings: {
        ...adminData.body.settings,
        brandName: 'Smoke Test Rentals',
        brandTagline: 'Reusable booking demo'
      }
    };
    const save = await request(baseUrl, cookieJar, '/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(savePayload)
    });
    assert.equal(save.response.status, 200, 'save should return 200');
    assert.equal(save.body.ok, true, 'save should respond ok');
    assert.equal(save.body.data.settings.brandName, 'Smoke Test Rentals', 'saved brand name should persist');

    const uploadForm = new FormData();
    uploadForm.append('image', new Blob([createTinyPngBuffer()], { type: 'image/png' }), 'admin-smoke.png');
    const upload = await request(baseUrl, cookieJar, '/api/upload', {
      method: 'POST',
      body: uploadForm
    });
    assert.equal(upload.response.status, 200, 'admin upload should succeed');
    assert.match(upload.body.url || '', /^\/uploads\/upload_/i, 'upload should return an uploads URL');

    const saveWithReferencedUpload = await request(baseUrl, cookieJar, '/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...save.body.data,
        settings: {
          ...save.body.data.settings,
          logoUrl: upload.body.url
        }
      })
    });
    assert.equal(saveWithReferencedUpload.response.status, 200, 'saving referenced upload should succeed');
    assert.equal(saveWithReferencedUpload.body.data.settings.logoUrl, upload.body.url, 'logo URL should reference the uploaded asset');

    const uploadFilename = String(upload.body.url || '').replace('/uploads/', '');
    const deleteReferencedUpload = await request(baseUrl, cookieJar, `/api/uploads/${encodeURIComponent(uploadFilename)}`, {
      method: 'DELETE'
    });
    assert.equal(deleteReferencedUpload.response.status, 409, 'deleting an in-use upload should return 409');
    assert.equal(deleteReferencedUpload.body.error, 'upload_in_use', 'in-use upload delete should report upload_in_use');

    const invalidPayload = {
      fleet: [
        {
          id: 'bad-id',
          name: 42,
          img: 'javascript:alert(1)',
          price: -100,
          fuel: 'steam'
        }
      ],
      promoCars: 'broken',
      luxuryCars: null,
      carsForSale: [
        {
          id: 'sale',
          salePrice: 'nan',
          year: 1200,
          transmission: 'spaceship',
          condition: 'ruined'
        }
      ],
      posts: [
        {
          title: '',
          content: '<script>alert(1)</script><p>Safe body</p>',
          published: 'yes'
        }
      ],
      phones: 'bad',
      socialLinks: { instagram: 123, whatsapp: '  +212600000000  ' },
      settings: {
        brandName: 99,
        email: 'not-an-email',
        siteUrl: 'ftp://invalid.example.com',
        mapEmbedUrl: 'javascript:alert(1)',
        logoUrl: 'javascript:alert(1)',
        luxuryEnabled: 'yes'
      }
    };
    const invalidSave = await request(baseUrl, cookieJar, '/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invalidPayload)
    });
    assert.equal(invalidSave.response.status, 200, 'malformed save payload should be sanitized instead of crashing');
    assert.equal(invalidSave.body.data.settings.brandName, 'Saadcoches', 'invalid brand name should fall back to default');
    assert.equal(invalidSave.body.data.settings.email, '', 'invalid email should be cleared');
    assert.equal(invalidSave.body.data.settings.siteUrl, '', 'invalid site URL should be cleared');
    assert.equal(invalidSave.body.data.settings.mapEmbedUrl, '', 'invalid map URL should be cleared');
    assert.equal(invalidSave.body.data.settings.logoUrl, '', 'invalid image URL should be cleared');
    assert.equal(invalidSave.body.data.settings.luxuryEnabled, true, 'invalid boolean should fall back to default luxury setting');
    assert.equal(invalidSave.body.data.phones.phone1, '', 'invalid phones payload should fall back to empty phone slots');
    assert.equal(invalidSave.body.data.socialLinks.instagram, '', 'non-string social values should be stripped');
    assert.equal(invalidSave.body.data.socialLinks.whatsapp, '+212600000000', 'string social values should be trimmed safely');
    assert.equal(invalidSave.body.data.fleet[0].price, 0, 'negative fleet price should be clamped');
    assert.equal(invalidSave.body.data.fleet[0].img, '', 'invalid fleet image should be removed');
    assert.equal(invalidSave.body.data.fleet[0].fuel, 'diesel', 'invalid fuel type should fall back to diesel');
    assert.equal(invalidSave.body.data.carsForSale[0].year, 1950, 'invalid sale year should clamp to minimum');
    assert.equal(invalidSave.body.data.carsForSale[0].transmission, 'manual', 'invalid transmission should fall back to manual');
    assert.equal(invalidSave.body.data.carsForSale[0].condition, 'excellent', 'invalid condition should fall back to excellent');
    assert.equal(invalidSave.body.data.posts[0].published, false, 'non-boolean published flag should fall back safely');
    assert.ok(!String(invalidSave.body.data.posts[0].content).includes('<script'), 'blog content sanitization should strip script tags');
    assert.ok(String(invalidSave.body.data.posts[0].content).includes('<p>Safe body</p>'), 'blog content should keep safe markup');

    const blankReset = await request(baseUrl, cookieJar, '/api/data/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'blank' })
    });
    assert.equal(blankReset.response.status, 200, 'blank reset should return 200');
    assert.equal(blankReset.body.data.fleet.length, 0, 'blank reset should clear fleet');
    assert.equal(blankReset.body.data.promoCars.length, 0, 'blank reset should clear promo cars');
    assert.equal(blankReset.body.data.settings.logoUrl, '', 'blank reset should clear logo');

    const demoReset = await request(baseUrl, cookieJar, '/api/data/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'demo' })
    });
    assert.equal(demoReset.response.status, 200, 'demo reset should return 200');
    assert.ok(demoReset.body.data.fleet.length > 0, 'demo reset should restore starter fleet');
    assert.ok(demoReset.body.data.settings.brandName, 'demo reset should restore starter settings');

    const auditApi = await request(baseUrl, cookieJar, '/api/admin/audit?limit=20');
    assert.equal(auditApi.response.status, 200, 'audit endpoint should return 200');
    assert.ok(Array.isArray(auditApi.body.items), 'audit endpoint should return an item list');
    assert.ok(auditApi.body.items.length > 0, 'audit endpoint should return recent entries');

    const hugeUploadForm = new FormData();
    hugeUploadForm.append('image', new Blob([Buffer.alloc(16 * 1024 * 1024, 1)], { type: 'image/png' }), 'too-large.png');
    const hugeUpload = await request(baseUrl, cookieJar, '/api/upload', {
      method: 'POST',
      body: hugeUploadForm
    });
    assert.equal(hugeUpload.response.status, 413, 'oversized upload should return 413');
    assert.equal(hugeUpload.body.error, 'file_too_large', 'oversized upload should report file_too_large');

    assert.ok(fs.existsSync(sessionFile), 'session file should exist after login');
    const sessionState = JSON.parse(fs.readFileSync(sessionFile, 'utf8'));
    const activeToken = cookieJar.toHeader().split('; ').find((entry) => entry.startsWith('nourcoches_admin_session='))?.split('=')[1];
    assert.ok(activeToken, 'cookie jar should contain the admin session token');
    sessionState[activeToken] = Date.now() - 1000;
    fs.writeFileSync(sessionFile, JSON.stringify(sessionState, null, 2));

    await stopServer(server);
    server = spawnAdminServer(env, logs);
    await waitForServer(baseUrl);

    const expiredSession = await request(baseUrl, cookieJar, '/api/admin/data');
    assert.equal(expiredSession.response.status, 401, 'expired session should require re-authentication');

    const relogin = await request(baseUrl, cookieJar, '/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: adminUser, password: adminPass })
    });
    assert.equal(relogin.response.status, 200, 'relogin after forced expiry should succeed');

    const logout = await request(baseUrl, cookieJar, '/api/admin/logout', { method: 'POST' });
    assert.equal(logout.response.status, 200, 'logout should return 200');

    const sessionAfterLogout = await request(baseUrl, cookieJar, '/api/admin/session');
    assert.equal(sessionAfterLogout.body.authenticated, false, 'session should be cleared after logout');

    const adminDataAfterLogout = await request(baseUrl, cookieJar, '/api/admin/data');
    assert.equal(adminDataAfterLogout.response.status, 401, 'admin data should require auth after logout');

    assert.ok(fs.existsSync(auditLogFile), 'audit log should be created');
    const auditEntries = fs.readFileSync(auditLogFile, 'utf8')
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => JSON.parse(line));
    const auditActions = auditEntries.map((entry) => `${entry.action}:${entry.status}`);
    assert.ok(auditActions.includes('auth.login:failed'), 'audit log should record failed login');
    assert.ok(auditActions.includes('auth.login:ok'), 'audit log should record successful login');
    assert.ok(auditActions.includes('content.save:ok'), 'audit log should record content saves');
    assert.ok(auditActions.includes('content.reset:ok'), 'audit log should record reset events');
    assert.ok(auditActions.includes('auth.logout:ok'), 'audit log should record logout events');
    assert.ok(auditActions.includes('auth.denied:rejected'), 'audit log should record rejected auth after logout');
    assert.ok(auditActions.includes('upload.create:failed'), 'audit log should record oversized upload rejection');

    console.log('Admin smoke test passed: login, persistent session, expiry handling, upload limits, audit trail, save, reset, and logout flows are working.');
  } finally {
    await stopServer(server);
    fs.rmSync(tempRoot, { recursive: true, force: true });

    if (logs.stderr.trim()) {
      process.stderr.write(logs.stderr);
    }
    if (server.exitCode && server.exitCode !== 0) {
      throw new Error(`Admin server exited with code ${server.exitCode}\n${logs.stdout}\n${logs.stderr}`);
    }
  }
}

run().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
