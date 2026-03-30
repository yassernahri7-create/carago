const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const repoRoot = path.resolve(__dirname, '..');
const adminServerPath = path.join(repoRoot, 'admin-server.cjs');
const websiteServerPath = path.join(repoRoot, 'website-server.cjs');
const bundledDataPath = path.join(repoRoot, 'backend', 'db.json');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
        if (value) values.set(key, value);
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
      // Not ready yet.
    }
    await sleep(250);
  }
  throw new Error(`Timed out waiting for server at ${baseUrl}`);
}

async function request(baseUrl, pathname, { cookieJar, parse = 'json', ...options } = {}) {
  const headers = { ...(options.headers || {}) };
  if (cookieJar) {
    const cookieHeader = cookieJar.toHeader();
    if (cookieHeader) headers.Cookie = cookieHeader;
  }

  const response = await fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers
  });

  if (cookieJar) {
    const setCookieHeader = response.headers.get('set-cookie');
    if (setCookieHeader) cookieJar.setFromHeader(setCookieHeader);
  }

  let body;
  if (parse === 'text') {
    body = await response.text();
  } else if (parse === 'buffer') {
    body = Buffer.from(await response.arrayBuffer());
  } else {
    const text = await response.text();
    if (!text) {
      body = {};
    } else {
      try {
        body = JSON.parse(text);
      } catch (_error) {
        body = { raw: text };
      }
    }
  }

  return { response, body };
}

function createTinyPngBuffer() {
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR42mP8z/C/HwAF/gL+q3VIYQAAAABJRU5ErkJggg==',
    'base64'
  );
}

function spawnServer(entryPath, env, logBucket) {
  const child = spawn(process.execPath, [entryPath], {
    cwd: repoRoot,
    env,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  child.stdout.on('data', (chunk) => {
    logBucket.stdout += chunk.toString();
  });
  child.stderr.on('data', (chunk) => {
    logBucket.stderr += chunk.toString();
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

async function run() {
  const bundledData = JSON.parse(fs.readFileSync(bundledDataPath, 'utf8'));
  const starterPost = Array.isArray(bundledData.posts) && bundledData.posts.length > 0 ? bundledData.posts[0] : null;
  const starterFleetCar = Array.isArray(bundledData.fleet) && bundledData.fleet.length > 0 ? bundledData.fleet[0] : null;

  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'carago-platform-smoke-'));
  const storageDir = path.join(tempRoot, 'storage');
  const uploadsDir = path.join(storageDir, 'uploads');
  const dataFile = path.join(storageDir, 'db.json');
  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.copyFileSync(bundledDataPath, dataFile);

  const adminPort = 3116;
  const websitePort = 3011;
  const adminBaseUrl = `http://127.0.0.1:${adminPort}`;
  const websiteBaseUrl = `http://127.0.0.1:${websitePort}`;
  const adminUser = 'smoke-admin';
  const adminPass = 'smoke-pass-123';

  const adminLogs = { stdout: '', stderr: '' };
  const websiteLogs = { stdout: '', stderr: '' };

  const sharedEnv = {
    ...process.env,
    NODE_ENV: 'test',
    STORAGE_DIR: storageDir,
    DATA_FILE: dataFile,
    UPLOADS_DIR: uploadsDir,
    COOKIE_SECURE: 'false',
    SITE_URL: websiteBaseUrl
  };

  const adminServer = spawnServer(adminServerPath, {
    ...sharedEnv,
    ADMIN_PORT: String(adminPort),
    ADMIN_USER: adminUser,
    ADMIN_PASS: adminPass
  }, adminLogs);

  const websiteServer = spawnServer(websiteServerPath, {
    ...sharedEnv,
    WEBSITE_PORT: String(websitePort)
  }, websiteLogs);

  try {
    await Promise.all([
      waitForServer(adminBaseUrl),
      waitForServer(websiteBaseUrl)
    ]);

    const cookieJar = createCookieJar();

    const login = await request(adminBaseUrl, '/api/admin/login', {
      cookieJar,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: adminUser, password: adminPass })
    });
    assert.equal(login.response.status, 200, 'admin login should succeed');

    const unauthorizedUploads = await request(adminBaseUrl, '/api/uploads');
    assert.equal(unauthorizedUploads.response.status, 401, 'uploads listing should require authentication');

    const invalidUploadForm = new FormData();
    invalidUploadForm.append('image', new Blob([Buffer.from('<svg></svg>')], { type: 'image/svg+xml' }), 'bad.svg');
    const invalidUpload = await request(adminBaseUrl, '/api/upload', {
      cookieJar,
      method: 'POST',
      body: invalidUploadForm
    });
    assert.equal(invalidUpload.response.status, 400, 'svg upload should be rejected');
    assert.equal(invalidUpload.body.error, 'unsupported_file_type', 'svg upload should return unsupported_file_type');

    const uploadForm = new FormData();
    uploadForm.append('image', new Blob([createTinyPngBuffer()], { type: 'image/png' }), 'smoke-test.png');
    const upload = await request(adminBaseUrl, '/api/upload', {
      cookieJar,
      method: 'POST',
      body: uploadForm
    });
    assert.equal(upload.response.status, 200, 'image upload should succeed');
    assert.match(upload.body.url || '', /^\/uploads\/upload_/i, 'upload should return a generated uploads URL');
    assert.match(upload.body.url || '', /\.webp$/i, 'optimized upload should be stored as webp');

    const uploads = await request(adminBaseUrl, '/api/uploads', { cookieJar });
    assert.equal(uploads.response.status, 200, 'uploads listing should succeed');
    assert.ok(Array.isArray(uploads.body.items), 'uploads list should be an array');
    assert.ok(uploads.body.items.some((item) => item.url === upload.body.url), 'uploaded file should appear in media library');

    const uploadedFile = await request(websiteBaseUrl, upload.body.url, { parse: 'buffer' });
    assert.equal(uploadedFile.response.status, 200, 'uploaded file should be publicly served');
    assert.ok(uploadedFile.body.length > 0, 'uploaded file response should not be empty');
    assert.match(uploadedFile.response.headers.get('content-type') || '', /^image\/webp/i, 'uploaded file should be served as webp');

    const publicData = await request(websiteBaseUrl, '/api/data');
    assert.equal(publicData.response.status, 200, 'public data should be readable');
    assert.ok(Array.isArray(publicData.body.fleet), 'public data should include fleet');
    assert.ok(Array.isArray(publicData.body.posts), 'public data should include posts');

    const robots = await request(websiteBaseUrl, '/robots.txt', { parse: 'text' });
    assert.equal(robots.response.status, 200, 'robots.txt should be served');
    assert.match(robots.body, /Disallow: \/admin/, 'robots.txt should block admin');
    assert.match(robots.body, /Sitemap: http:\/\/127\.0\.0\.1:3011\/sitemap\.xml/, 'robots.txt should point to the local sitemap');

    const sitemap = await request(websiteBaseUrl, '/sitemap.xml', { parse: 'text' });
    assert.equal(sitemap.response.status, 200, 'sitemap should be served');
    assert.match(sitemap.body, /<loc>http:\/\/127\.0\.0\.1:3011<\/loc>/, 'sitemap should include home');
    assert.match(sitemap.body, /<loc>http:\/\/127\.0\.0\.1:3011\/fleet<\/loc>/, 'sitemap should include fleet');
    assert.match(sitemap.body, /<loc>http:\/\/127\.0\.0\.1:3011\/contact<\/loc>/, 'sitemap should include contact');
    assert.match(sitemap.body, /<loc>http:\/\/127\.0\.0\.1:3011\/blog<\/loc>/, 'sitemap should include blog');
    assert.match(sitemap.body, /<loc>http:\/\/127\.0\.0\.1:3011\/luxury<\/loc>/, 'sitemap should include luxury when enabled');
    if (starterPost && starterPost.slug) {
      const escapedSlug = starterPost.slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      assert.match(sitemap.body, new RegExp(`<loc>http://127\\.0\\.0\\.1:3011/blog/${escapedSlug}</loc>`), 'sitemap should include starter blog post');
    }

    const blogPage = await request(websiteBaseUrl, '/blog', { parse: 'text' });
    assert.equal(blogPage.response.status, 200, 'blog page should render');
    assert.match(blogPage.body, /rel="canonical" href="http:\/\/127\.0\.0\.1:3011\/blog"/, 'blog page should inject canonical metadata');

    const homePage = await request(websiteBaseUrl, '/', { parse: 'text' });
    assert.equal(homePage.response.status, 200, 'home page should render');
    assert.match(homePage.body, /rel="canonical" href="http:\/\/127\.0\.0\.1:3011"/, 'home page should inject canonical metadata');

    const fleetPage = await request(websiteBaseUrl, '/fleet', { parse: 'text' });
    assert.equal(fleetPage.response.status, 200, 'fleet page should render');
    assert.match(fleetPage.body, /http:\/\/127\.0\.0\.1:3011\/fleet/, 'fleet page should inject a canonical URL');

    const contactPage = await request(websiteBaseUrl, '/contact', { parse: 'text' });
    assert.equal(contactPage.response.status, 200, 'contact page should render');
    assert.match(contactPage.body, /http:\/\/127\.0\.0\.1:3011\/contact/, 'contact page should inject a canonical URL');

    const luxuryPage = await request(websiteBaseUrl, '/luxury', { parse: 'text' });
    assert.equal(luxuryPage.response.status, 200, 'luxury page should render');
    assert.match(luxuryPage.body, /CollectionPage/, 'luxury page should inject collection structured data');
    assert.match(luxuryPage.body, /http:\/\/127\.0\.0\.1:3011\/luxury/, 'luxury page should inject a local canonical URL');

    if (starterFleetCar && starterFleetCar.slug) {
      const carPage = await request(websiteBaseUrl, `/cars/${starterFleetCar.slug}`, { parse: 'text' });
      assert.equal(carPage.response.status, 200, 'car detail page should render');
      assert.match(carPage.body, new RegExp(`http://127\\.0\\.0\\.1:3011/cars/${starterFleetCar.slug}`), 'car detail page should inject a canonical URL');
      assert.match(carPage.body, /"@type":"Product"/, 'car detail page should inject product structured data');
    }

    const adminData = await request(adminBaseUrl, '/api/admin/data', { cookieJar });
    assert.equal(adminData.response.status, 200, 'admin data should be readable while authenticated');

    const disableLuxuryPayload = {
      ...adminData.body,
      settings: {
        ...adminData.body.settings,
        luxuryEnabled: false
      }
    };
    const disableLuxury = await request(adminBaseUrl, '/api/data', {
      cookieJar,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(disableLuxuryPayload)
    });
    assert.equal(disableLuxury.response.status, 200, 'saving luxury-disabled mode should succeed');
    assert.equal(disableLuxury.body.data.settings.luxuryEnabled, false, 'luxury flag should persist as false');

    const sitemapWithoutLuxury = await request(websiteBaseUrl, '/sitemap.xml', { parse: 'text' });
    assert.equal(sitemapWithoutLuxury.response.status, 200, 'sitemap should still render when luxury is disabled');
    assert.doesNotMatch(sitemapWithoutLuxury.body, /<loc>http:\/\/127\.0\.0\.1:3011\/luxury<\/loc>/, 'sitemap should omit luxury when disabled');

    const disabledLuxuryPage = await request(websiteBaseUrl, '/luxury', { parse: 'text' });
    assert.equal(disabledLuxuryPage.response.status, 200, 'luxury route should still render a disabled state');
    assert.doesNotMatch(disabledLuxuryPage.body, /CollectionPage/, 'disabled luxury page should not inject luxury collection structured data');
    assert.match(disabledLuxuryPage.body, /<div id="root"><\/div>/, 'disabled luxury route should still serve the frontend shell');

    for (const pathname of ['/', '/fleet', '/contact']) {
      const page = await request(websiteBaseUrl, pathname, { parse: 'text' });
      assert.equal(page.response.status, 200, `${pathname} should render successfully`);
      assert.match(page.body, /<div id="root"><\/div>/, `${pathname} should serve the frontend shell`);
    }

    console.log('Platform smoke test passed: uploads, public routes, sitemap, and launch-critical metadata are working.');
  } finally {
    await Promise.all([stopServer(adminServer), stopServer(websiteServer)]);
    fs.rmSync(tempRoot, { recursive: true, force: true });

    if (adminLogs.stderr.trim()) process.stderr.write(adminLogs.stderr);
    if (websiteLogs.stderr.trim()) process.stderr.write(websiteLogs.stderr);

    if (adminServer.exitCode && adminServer.exitCode !== 0) {
      throw new Error(`Admin server exited with code ${adminServer.exitCode}\n${adminLogs.stdout}\n${adminLogs.stderr}`);
    }
    if (websiteServer.exitCode && websiteServer.exitCode !== 0) {
      throw new Error(`Website server exited with code ${websiteServer.exitCode}\n${websiteLogs.stdout}\n${websiteLogs.stderr}`);
    }
  }
}

run().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
