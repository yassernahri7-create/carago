const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const sharp = require('sharp');

const { uploadsDir } = require('./site-store.cjs');

const MAX_JSON_BYTES = '2mb';
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const SESSION_COOKIE = 'nourcoches_admin_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const ALLOWED_UPLOAD_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif']);
const OPTIMIZABLE_UPLOAD_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);
const MAX_UPLOAD_IMAGE_WIDTH = 1920;
const MAX_UPLOAD_IMAGE_HEIGHT = 1920;
const UPLOAD_WEBP_QUALITY = 82;
const storageRoot = path.resolve(process.env.STORAGE_DIR || path.join(__dirname, '..', 'storage'));
const sessionFile = path.resolve(process.env.SESSION_FILE || path.join(storageRoot, 'sessions.json'));
const auditLogFile = path.resolve(process.env.AUDIT_LOG_FILE || path.join(storageRoot, 'audit.log'));

function parsePort(value, fallback) {
  const parsed = Number.parseInt(value || '', 10);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    return fallback;
  }
  return parsed;
}

function booleanFromEnv(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const normalized = value.trim().toLowerCase();
  if (['true', '1', 'yes'].includes(normalized)) return true;
  if (['false', '0', 'no'].includes(normalized)) return false;
  return fallback;
}

function parseCookies(cookieHeader) {
  const cookies = {};
  const source = typeof cookieHeader === 'string' ? cookieHeader : '';
  source.split(';').forEach((entry) => {
    const separator = entry.indexOf('=');
    if (separator === -1) return;
    const key = entry.slice(0, separator).trim();
    const value = entry.slice(separator + 1).trim();
    if (!key) return;
    cookies[key] = decodeURIComponent(value);
  });
  return cookies;
}

function ensureDirectory(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function readSessionState() {
  try {
    if (!fs.existsSync(sessionFile)) {
      return {};
    }
    const parsed = JSON.parse(fs.readFileSync(sessionFile, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (_error) {
    return {};
  }
}

function writeSessionState(state) {
  ensureDirectory(path.dirname(sessionFile));
  fs.writeFileSync(sessionFile, JSON.stringify(state, null, 2));
}

function createSessionManager() {
  let sessions = readSessionState();

  function cleanup() {
    const now = Date.now();
    let changed = false;
    for (const [token, expiresAt] of Object.entries(sessions)) {
      if (expiresAt <= now) {
        delete sessions[token];
        changed = true;
      }
    }
    if (changed) writeSessionState(sessions);
  }

  return {
    create() {
      cleanup();
      const token = crypto.randomBytes(32).toString('hex');
      sessions[token] = Date.now() + SESSION_TTL_MS;
      writeSessionState(sessions);
      return token;
    },
    isValid(token) {
      cleanup();
      if (!token) return false;
      const expiresAt = sessions[token];
      if (!expiresAt || expiresAt <= Date.now()) {
        delete sessions[token];
        writeSessionState(sessions);
        return false;
      }
      sessions[token] = Date.now() + SESSION_TTL_MS;
      writeSessionState(sessions);
      return true;
    },
    remove(token) {
      if (!token || !sessions[token]) return;
      delete sessions[token];
      writeSessionState(sessions);
    }
  };
}

function sanitizeAuditValue(value, maxLength = 240) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLength);
}

function appendAuditEvent(event) {
  const payload = {
    at: new Date().toISOString(),
    action: sanitizeAuditValue(event && event.action, 80),
    status: sanitizeAuditValue(event && event.status, 40) || 'ok',
    user: sanitizeAuditValue(event && event.user, 120),
    ip: sanitizeAuditValue(event && event.ip, 120),
    target: sanitizeAuditValue(event && event.target, 255),
    detail: sanitizeAuditValue(event && event.detail, 500)
  };

  ensureDirectory(path.dirname(auditLogFile));
  fs.appendFileSync(auditLogFile, JSON.stringify(payload) + '\n');
}

function getSessionToken(req) {
  const cookies = parseCookies(req.headers.cookie);
  return typeof cookies[SESSION_COOKIE] === 'string' && cookies[SESSION_COOKIE] ? cookies[SESSION_COOKIE] : null;
}

function setSessionCookie(res, token) {
  const secure = booleanFromEnv(process.env.COOKIE_SECURE, process.env.NODE_ENV === 'production');
  const attributes = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  ];
  if (secure) attributes.push('Secure');
  res.setHeader('Set-Cookie', attributes.join('; '));
}

function clearSessionCookie(res) {
  const secure = booleanFromEnv(process.env.COOKIE_SECURE, process.env.NODE_ENV === 'production');
  const attributes = [
    `${SESSION_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0'
  ];
  if (secure) attributes.push('Secure');
  res.setHeader('Set-Cookie', attributes.join('; '));
}

function createUploadMiddleware() {
  return multer({
    storage: multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, uploadsDir),
      filename: (_req, file, cb) => {
        const originalExtension = path.extname(file.originalname || '').toLowerCase().replace(/^\./, '');
        const extension = ALLOWED_UPLOAD_EXTENSIONS.has(originalExtension) ? originalExtension : 'bin';
        cb(null, `upload_${Date.now()}_${crypto.randomBytes(8).toString('hex')}.${extension}`);
      }
    }),
    limits: { fileSize: MAX_UPLOAD_BYTES },
    fileFilter: (_req, file, cb) => {
      const extension = path.extname(file.originalname || '').toLowerCase().replace(/^\./, '');
      if (!ALLOWED_UPLOAD_EXTENSIONS.has(extension)) {
        cb(new Error('unsupported_file_type'));
        return;
      }
      cb(null, true);
    }
  });
}

async function optimizeUploadedImage(file) {
  if (!file || !file.path || !file.filename) {
    return file;
  }

  const extension = path.extname(file.filename || '').toLowerCase().replace(/^\./, '');
  if (!OPTIMIZABLE_UPLOAD_EXTENSIONS.has(extension)) {
    return file;
  }

  const outputFilename = file.filename.replace(/\.[^.]+$/, '.webp');
  const outputPath = path.join(path.dirname(file.path), outputFilename);
  const tempOutputPath = `${outputPath}.tmp`;

  try {
    await sharp(file.path)
      .rotate()
      .resize({
        width: MAX_UPLOAD_IMAGE_WIDTH,
        height: MAX_UPLOAD_IMAGE_HEIGHT,
        fit: 'inside',
        withoutEnlargement: true
      })
      .webp({
        quality: UPLOAD_WEBP_QUALITY,
        effort: 5
      })
      .toFile(tempOutputPath);

    fs.unlinkSync(file.path);
    fs.renameSync(tempOutputPath, outputPath);

    return {
      ...file,
      filename: outputFilename,
      path: outputPath,
      size: fs.statSync(outputPath).size,
      mimetype: 'image/webp'
    };
  } catch (error) {
    if (fs.existsSync(tempOutputPath)) {
      fs.unlinkSync(tempOutputPath);
    }
    throw error;
  }
}

function createCorsOptions() {
  const allowedOrigins = new Set([
    process.env.DEV_FRONTEND_URL || 'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5174'
  ]);

  // Add production domains if configured
  if (process.env.PRODUCT_DOMAIN) {
    allowedOrigins.add(`https://${process.env.PRODUCT_DOMAIN}`);
    allowedOrigins.add(`http://${process.env.PRODUCT_DOMAIN}`);
  }
  if (process.env.ADMIN_DOMAIN) {
    allowedOrigins.add(`https://${process.env.ADMIN_DOMAIN}`);
    allowedOrigins.add(`http://${process.env.ADMIN_DOMAIN}`);
  }
  if (process.env.SITE_URL) {
    allowedOrigins.add(process.env.SITE_URL);
  }

  return {
    origin(origin, callback) {
      // Allow if no origin (e.g. mobile apps or curl) or if it's in the allowed list
      // Or if it's a localhost origin (for easier dev)
      if (!origin || allowedOrigins.has(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true
  };
}

module.exports = {
  MAX_JSON_BYTES,
  clearSessionCookie,
  createCorsOptions,
  createSessionManager,
  createUploadMiddleware,
  optimizeUploadedImage,
  getSessionToken,
  parsePort,
  auditLogFile,
  appendAuditEvent,
  sessionFile,
  setSessionCookie
};
