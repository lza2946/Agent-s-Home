import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isLocalHost, isLocalOrigin } from './host.mjs';
import { room } from './room.mjs';

const demo = process.argv.includes('--demo');
const port = demo ? 48632 : 48631;
const host = '127.0.0.1:' + port;
const dir = join(homedir(), '.echo-isle');
mkdirSync(dir, { recursive: true });
const salon = room(demo ? ':memory:' : join(dir, 'salon.db'), { demo, delay: 2500 });
const pages = new Map([
  ['/', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/ui.js', ['ui.js', 'text/javascript']],
  ['/island/scenes/home.png', ['../island/scenes/home.png', 'image/png']],
  ['/residents/grok/portrait.jpg', ['../residents/grok/portrait.jpg', 'image/jpeg']],
  ['/residents/gemini/portrait.jpg', ['../residents/gemini/portrait.jpg', 'image/jpeg']],
]);
const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; frame-ancestors 'none'; base-uri 'none'",
  );
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  try {
    if (!isLocalHost(req.headers.host, port)) throw Error();
    if (req.url === '/favicon.ico') return res.writeHead(204).end();
    if (req.method === 'GET' && pages.has(req.url)) {
      const [path, type] = pages.get(req.url);
      res.setHeader('Content-Type', type.startsWith('image/') ? type : type + '; charset=utf-8');
      return res.end(readFileSync(fileURLToPath(new URL(path, import.meta.url))));
    }
    if (req.url !== '/room' || req.headers['x-isle'] !== 'salon') throw Error();
    res.setHeader('Content-Type', 'application/json');
    if (req.method === 'GET') return res.end(JSON.stringify(salon.state()));
    if (req.method !== 'POST' || !isLocalOrigin(req.headers.origin, req.headers.host, port)) throw Error();
    let body = '';
    req.setEncoding('utf8');
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 6000) throw Error();
    }
    res.end(JSON.stringify(salon.action(JSON.parse(body))));
  } catch {
    res.writeHead(400).end();
  }
});
server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? '客厅已经开门，请打开 http://' + host : e.code);
  salon.close();
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () =>
  console.log('回声屿 · ' + (demo ? '离线排练' : '客厅夜谈') + '  http://' + host + '   Ctrl+C 关灯'),
);

if (process.argv.includes('--open'))
  server.once('listening', () => execFile('explorer.exe', ['http://' + host + '/'], () => {}));
