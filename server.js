// Hilly Studios website server. No packages needed. Serves the files in public/ on the port the host gives us.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, 'public'), PORT = Number(process.env.PORT) || 3000, OLD = 'https://hillystudios.netlify.app/';
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json', xml: 'application/xml', txt: 'text/plain; charset=utf-8' };
const GO = { '/whatsapp': 'https://wa.me/919476115605', '/youtube': 'https://www.youtube.com/@hillystudios', '/instagram': 'https://www.instagram.com/hillystudios/', '/book': '/#book', '/work': '/#work', '/ask': '/#ask', '/try': '/#try' };
const packed = new Map();
http.createServer((req, res) => {
  const head = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' };
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, head); return res.end(); }
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400, head); return res.end(); }
  if (GO[p]) { res.writeHead(302, { ...head, Location: GO[p] }); return res.end(); }
  let file = path.join(ROOT, p === '/' ? 'index.html' : p), code = 200;
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { file = path.join(ROOT, '404.html'); code = 404; }
  const ext = path.extname(file).slice(1), text = /^(html|js|css|svg|xml|txt|webmanifest)$/.test(ext), long = /^\/(film|font)\//.test(p), mid = /^\/(covers|shots|block)\//.test(p);
  head['Content-Type'] = TYPES[ext] || 'application/octet-stream'; head['Cache-Control'] = code === 200 && long ? 'public, max-age=31536000, immutable' : code === 200 && mid ? 'public, max-age=2592000' : 'no-cache';
  if (!text) { head['Content-Length'] = fs.statSync(file).size; res.writeHead(code, head); return req.method === 'HEAD' ? res.end() : fs.createReadStream(file).pipe(res); }
  /* links to our own address follow whatever address the site is opened on */
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim(), own = /^[\w.-]+(:\d+)?$/.test(host) ? `${/^localhost|^127\./.test(host) ? 'http' : 'https'}://${host}/` : OLD, gz = /\bgzip\b/.test(req.headers['accept-encoding'] || ''), key = file + own + gz;
  let body = packed.get(key); if (!body) { let s = fs.readFileSync(file, 'utf8'); if (/^(html|xml|txt)$/.test(ext)) s = s.replaceAll(OLD, own); body = gz ? zlib.gzipSync(s, { level: 9 }) : Buffer.from(s); if (packed.size < 200) packed.set(key, body); }
  if (gz) head['Content-Encoding'] = 'gzip'; head.Vary = 'Accept-Encoding'; head['Content-Length'] = body.length; res.writeHead(code, head); res.end(req.method === 'HEAD' ? undefined : body);
}).listen(PORT, '0.0.0.0', () => console.log('Hilly Studios is on port ' + PORT));
