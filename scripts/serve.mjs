// Small local server for the prototype and its phone-size test. Only this computer can reach it.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const port = Number(process.argv[2] || 4173);
http.createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(root, u === '/' ? 'prototype/index.html' : u);
  if (u === '/') { r.writeHead(302, { location: '/prototype/index.html' }); return r.end(); }
  const ok = ['prototype', 'tests', 'docs'].some(d => f.startsWith(path.join(root, d) + path.sep)) && fs.existsSync(f) && fs.statSync(f).isFile();
  r.writeHead(ok ? 200 : 404, { 'content-type': type[path.extname(f)] || 'text/plain', 'cache-control': 'no-store' }); ok ? fs.createReadStream(f).pipe(r) : r.end('Not found');
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
