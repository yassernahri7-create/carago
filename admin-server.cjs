const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const {
  MAX_JSON_BYTES,
  appendAuditEvent,
  auditLogFile,
  clearSessionCookie,
  createCorsOptions,
  createSessionManager,
  createUploadMiddleware,
  getSessionToken,
  parsePort,
  optimizeUploadedImage,
  setSessionCookie
} = require('./backend/server-common.cjs');
const { deleteUpload, distDir, ensureStorage, listUploads, readData, readPublicData, resetToBlankStarterData, resetToBundledData, uploadsDir, writeData } = require('./backend/site-store.cjs');

const app = express();
app.set('trust proxy', 1);
const port = parsePort(process.env.ADMIN_PORT || process.env.PORT, 3109);
const devFrontendUrl = process.env.DEV_FRONTEND_URL || 'http://localhost:5173';
const distIndex = path.join(distDir, 'index.html');
const upload = createUploadMiddleware();
const sessions = createSessionManager();
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || '6543210';
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;
const loginAttempts = new Map();

if (!process.env.ADMIN_PASS) {
  console.warn('ADMIN_PASS is not set. Using development fallback credentials.');
}

ensureStorage();

app.use(cors(createCorsOptions()));
app.use(express.json({ limit: MAX_JSON_BYTES }));
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

function writeAudit(req, event) {
  appendAuditEvent({
    ...event,
    ip: getClientKey(req)
  });
}

function requireAuth(req, res, next) {
  if (!sessions.isValid(getSessionToken(req))) {
    writeAudit(req, {
      action: 'auth.denied',
      status: 'rejected',
      target: req.originalUrl || req.url,
      detail: 'missing_or_invalid_session'
    });
    res.status(401).json({ ok: false, error: 'unauthorized' });
    return;
  }
  next();
}

function getClientKey(req) {
  const forwardedFor = req.headers['x-forwarded-for'];
  if (typeof forwardedFor === 'string' && forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function getLoginAttemptState(clientKey) {
  const now = Date.now();
  const current = loginAttempts.get(clientKey);

  if (!current || current.resetAt <= now) {
    const freshState = { count: 0, resetAt: now + LOGIN_WINDOW_MS };
    loginAttempts.set(clientKey, freshState);
    return freshState;
  }

  return current;
}

function isRateLimited(clientKey) {
  return getLoginAttemptState(clientKey).count >= MAX_LOGIN_ATTEMPTS;
}

function recordLoginFailure(clientKey) {
  const state = getLoginAttemptState(clientKey);
  state.count += 1;
  loginAttempts.set(clientKey, state);
}

function clearLoginFailures(clientKey) {
  loginAttempts.delete(clientKey);
}

function readAuditEntries(limit = 80) {
  const safeLimit = Math.min(Math.max(Number.parseInt(String(limit || ''), 10) || 80, 1), 500);
  if (!fs.existsSync(auditLogFile)) {
    return [];
  }

  try {
    return fs.readFileSync(auditLogFile, 'utf8')
      .split(/\r?\n/)
      .filter(Boolean)
      .slice(-safeLimit)
      .reverse()
      .map((line) => {
        try {
          return JSON.parse(line);
        } catch (_error) {
          return null;
        }
      })
      .filter(Boolean);
  } catch (_error) {
    return [];
  }
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'admin' });
});

app.post('/api/admin/login', (req, res) => {
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
  const clientKey = getClientKey(req);

  if (isRateLimited(clientKey)) {
    writeAudit(req, {
      action: 'auth.login',
      status: 'rate_limited',
      user: username,
      target: '/api/admin/login'
    });
    res.status(429).json({ ok: false, error: 'too_many_attempts' });
    return;
  }

  if (username !== ADMIN_USER || password !== ADMIN_PASS) {
    recordLoginFailure(clientKey);
    console.warn(`LOGIN FAILED: user="${username}"`);
    writeAudit(req, {
      action: 'auth.login',
      status: 'failed',
      user: username,
      target: '/api/admin/login',
      detail: 'invalid_credentials'
    });
    res.status(401).json({ ok: false, error: 'invalid_credentials' });
    return;
  }

  console.log(`LOGIN SUCCESS: user="${username}"`);
  clearLoginFailures(clientKey);

  const token = sessions.create();
  setSessionCookie(res, token);
  writeAudit(req, {
    action: 'auth.login',
    status: 'ok',
    user: ADMIN_USER,
    target: '/api/admin/login'
  });
  res.json({ ok: true, user: ADMIN_USER });
});

app.get('/api/admin/session', (req, res) => {
  res.json({ ok: true, authenticated: sessions.isValid(getSessionToken(req)) });
});

app.post('/api/admin/logout', (req, res) => {
  sessions.remove(getSessionToken(req));
  clearSessionCookie(res);
  writeAudit(req, {
    action: 'auth.logout',
    status: 'ok',
    user: ADMIN_USER,
    target: '/api/admin/logout'
  });
  res.json({ ok: true });
});

app.get('/api/data', (_req, res) => {
  res.json(readPublicData());
});

app.get('/api/admin/data', requireAuth, (_req, res) => {
  res.json(readData());
});

app.get('/api/admin/audit', requireAuth, (req, res) => {
  const limit = typeof req.query?.limit === 'string' ? req.query.limit : '80';
  res.json({ ok: true, items: readAuditEntries(limit) });
});

app.post('/api/data', requireAuth, (req, res) => {
  const saved = writeData(req.body);
  writeAudit(req, {
    action: 'content.save',
    status: 'ok',
    user: ADMIN_USER,
    target: '/api/data'
  });
  res.json({ ok: true, data: saved });
});

app.post('/api/data/reset', requireAuth, (req, res) => {
  const mode = req.body && typeof req.body.mode === 'string' ? req.body.mode : 'demo';
  const reset = mode === 'blank' ? resetToBlankStarterData() : resetToBundledData();
  writeAudit(req, {
    action: 'content.reset',
    status: 'ok',
    user: ADMIN_USER,
    target: '/api/data/reset',
    detail: `mode=${mode}`
  });
  res.json({ ok: true, data: reset });
});

app.get('/api/uploads', requireAuth, (_req, res) => {
  res.json({ ok: true, items: listUploads() });
});

app.delete('/api/uploads/:filename', requireAuth, (req, res) => {
  const result = deleteUpload(req.params.filename);

  if (!result.ok) {
    const status =
      result.error === 'upload_not_found' ? 404 :
        result.error === 'upload_in_use' ? 409 :
          400;
    writeAudit(req, {
      action: 'upload.delete',
      status: 'failed',
      user: ADMIN_USER,
      target: req.params.filename,
      detail: result.error
    });
    res.status(status).json({ ok: false, error: result.error });
    return;
  }

  writeAudit(req, {
    action: 'upload.delete',
    status: 'ok',
    user: ADMIN_USER,
    target: req.params.filename
  });
  res.json({ ok: true, url: result.url });
});

app.post('/api/upload', requireAuth, (req, res, next) => {
  upload.single('image')(req, res, (error) => {
    if (error) {
      if (error.message === 'unsupported_file_type') {
        writeAudit(req, {
          action: 'upload.create',
          status: 'failed',
          user: ADMIN_USER,
          target: req.file?.originalname || 'unknown',
          detail: 'unsupported_file_type'
        });
        res.status(400).json({ ok: false, error: 'unsupported_file_type' });
        return;
      }
      if (error.code === 'LIMIT_FILE_SIZE') {
        writeAudit(req, {
          action: 'upload.create',
          status: 'failed',
          user: ADMIN_USER,
          target: req.file?.originalname || 'unknown',
          detail: 'file_too_large'
        });
        res.status(413).json({ ok: false, error: 'file_too_large' });
        return;
      }
      next(error);
      return;
    }

    if (!req.file) {
      writeAudit(req, {
        action: 'upload.create',
        status: 'failed',
        user: ADMIN_USER,
        target: 'unknown',
        detail: 'no_file_uploaded'
      });
      res.status(400).json({ ok: false, error: 'no_file_uploaded' });
      return;
    }

    Promise.resolve(optimizeUploadedImage(req.file))
      .then((optimizedFile) => {
        req.file = optimizedFile;
        writeAudit(req, {
          action: 'upload.create',
          status: 'ok',
          user: ADMIN_USER,
          target: req.file.filename,
          detail: req.file.mimetype === 'image/webp' ? 'optimized_to_webp' : ''
        });
        res.json({ ok: true, url: `/uploads/${req.file.filename}` });
      })
      .catch((optimizeError) => {
        console.warn(`Warning: upload optimization failed for ${req.file.filename}: ${optimizeError.message}`);
        writeAudit(req, {
          action: 'upload.create',
          status: 'ok',
          user: ADMIN_USER,
          target: req.file.filename,
          detail: 'optimization_failed_original_kept'
        });
        res.json({ ok: true, url: `/uploads/${req.file.filename}` });
      });
  });
});

app.use('/uploads', express.static(uploadsDir));
app.use(express.static(distDir, { index: false }));

app.get('/', (_req, res) => {
  res.redirect(302, '/admin');
});

app.get(/^\/admin(?:\/.*)?$/, (req, res) => {
  if (fs.existsSync(distIndex)) {
    res.sendFile(distIndex);
    return;
  }
  res.redirect(302, `${devFrontendUrl}${req.originalUrl || '/admin'}`);
});

app.use((_req, res) => {
  res.status(404).json({ ok: false, error: 'not_found' });
});

app.use((error, _req, res, _next) => {
  console.error('ADMIN SERVER ERROR:', error);
  res.status(500).json({ ok: false, error: 'internal_server_error' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Admin server running on 0.0.0.0:${port}`);
});
