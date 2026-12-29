// npm run dev       page with made-up data (dev/mock.js)
// npm run snapshot  page with no connector, so it shows its saved top 20
import http from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
// After npm install, Motion is served from node_modules, so animations work offline. The published page uses the CDN.
const localMotion = existsSync(join(root, 'node_modules/motion/dist/motion.js'));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };

export function serve(port, mock = true) {
  const server = http.createServer(async (req, res) => {
    try {
      const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (path.includes('..')) throw new Error('outside the project');
      const file = path === '/motion.js' ? join(root, 'node_modules/motion/dist/motion.js') : path === '/mock.js' ? join(root, 'dev/mock.js') : join(root, 'site', path === '/' ? 'index.html' : path);
      let body = await readFile(file);
      if (localMotion && file.endsWith('index.html')) body = String(body).replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/motion@[^"]+/, 'motion.js');
      if (mock && file.endsWith('index.html')) body = String(body).replace('<script src="app.js">', '<script src="mock.js"></script>\n<script src="app.js">');
      res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(body);
    } catch { res.writeHead(404); res.end('Not found'); }
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 5173;
  await serve(port, !process.argv.includes('--snapshot'));
  console.log(`http://localhost:${port}`);
}
