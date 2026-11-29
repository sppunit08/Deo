/**
 * Deo Local & Optional AI Proxy Server
 *
 * - In local mode (default): serves the static Deo frontend and optional /api/* routes on PORT (default 3000).
 * - In Docker/Nginx mode (API_ONLY=true): runs on 127.0.0.1:3001 behind Nginx, handling only /api/* routes.
 * - Zero external npm dependencies. Starts cleanly with no .env file and no API keys.
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const ALLOWED_STATIC_PREFIXES = ['/css/', '/js/', '/assets/'];
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function loadOptionalEnvFile() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  try {
    const raw = fs.readFileSync(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // Missing or unreadable .env must never prevent startup.
  }
}

loadOptionalEnvFile();

let aiProxy = null;
try {
  aiProxy = require('./aiProxy');
} catch {
  aiProxy = null;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 16384) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(Object.assign(new Error('Request payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(Object.assign(new Error('Invalid JSON body'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function serveStaticFile(reqPath, res) {
  const normalized = reqPath === '/' ? '/index.html' : reqPath;
  const isRootHtml = normalized === '/index.html';
  const isAllowedAsset = ALLOWED_STATIC_PREFIXES.some((prefix) => normalized.startsWith(prefix));

  if (!isRootHtml && !isAllowedAsset) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  const resolvedPath = path.resolve(ROOT_DIR, `.${normalized}`);
  if (!resolvedPath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(resolvedPath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    fs.createReadStream(resolvedPath).pipe(res);
  });
}

async function handleApiRoute(req, res, pathname) {
  if (req.method === 'GET' && pathname === '/api/health') {
    sendJson(res, 200, { ok: true, service: 'deo' });
    return;
  }

  if (req.method === 'GET' && pathname === '/api/ai/status') {
    if (aiProxy && typeof aiProxy.getStatus === 'function') {
      sendJson(res, 200, aiProxy.getStatus());
      return;
    }
    sendJson(res, 200, {
      available: false,
      mode: 'manual',
      message: 'Smart organization suggestions are currently unavailable. Manual organization works offline.',
    });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/ai/suggest') {
    try {
      const payload = await readJsonBody(req);
      if (aiProxy && typeof aiProxy.suggestOrganization === 'function') {
        const result = await aiProxy.suggestOrganization(payload);
        sendJson(res, 200, result);
        return;
      }
      sendJson(res, 200, {
        source: 'unavailable',
        available: false,
        message: 'Smart organization is not enabled. Use local suggestions or choose a folder manually.',
      });
    } catch (err) {
      const status = err && err.statusCode ? err.statusCode : 400;
      sendJson(res, status, {
        source: 'error',
        available: false,
        message: err && err.message ? err.message : 'Unable to process metadata request.',
      });
    }
    return;
  }

  sendJson(res, 404, { error: 'API route not found' });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);

  if (pathname.startsWith('/api/')) {
    handleApiRoute(req, res, pathname);
    return;
  }

  if (process.env.API_ONLY === 'true') {
    sendJson(res, 404, { error: 'Static serving disabled in API_ONLY mode' });
    return;
  }

  serveStaticFile(pathname, res);
});

const port = Number(process.env.PORT) || 3000;
const host = process.env.API_ONLY === 'true' ? '127.0.0.1' : '0.0.0.0';

server.listen(port, host, () => {
  console.log(`Deo server listening on http://${host}:${port}`);
});
