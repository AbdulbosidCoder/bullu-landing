// Minimal Node server for Render (Web Service): serves the static site and POST /api/order.
// No dependencies. Start command: `node server.js`.
// Environment variables (Render → Service → Environment):
//   TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
const http = require('http');
const fs = require('fs');
const path = require('path');
const orderHandler = require('./api/order.js');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};
// Only these folders/files are served publicly (never server code).
const PUBLIC = [/^\/index\.html$/, /^\/assets\//];

function addHelpers(res) {
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (obj) => {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(obj));
  };
}

http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);

  if (url === '/api/order') {
    addHelpers(res);
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 10000) req.destroy();
    });
    req.on('end', () => {
      req.body = body;
      orderHandler(req, res);
    });
    return;
  }

  const rel = url === '/' ? '/index.html' : url;
  if (!PUBLIC.some((re) => re.test(rel)) || rel.includes('..')) {
    res.statusCode = 404;
    return res.end('Not found');
  }
  const file = path.join(ROOT, rel);
  fs.readFile(file, (err, data) => {
    if (err) {
      res.statusCode = 404;
      return res.end('Not found');
    }
    res.setHeader('Content-Type', TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream');
    if (rel.startsWith('/assets/')) res.setHeader('Cache-Control', 'public, max-age=604800');
    res.end(data);
  });
}).listen(PORT, () => console.log('Listening on ' + PORT));
