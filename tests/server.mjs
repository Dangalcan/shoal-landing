/**
 * Serves dist/ to the browser tests the way GitHub Pages does: /developers is
 * developers.html, an unknown path gets 404.html with a real 404, and a video
 * can be asked for in ranges, which Safari needs to play it.
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist', import.meta.url));
const port = Number(process.argv[2] ?? 4180);
const types = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.txt': 'text/plain',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
};

const isFile = (name) => existsSync(name) && statSync(name).isFile();

createServer((request, response) => {
  const asked = join(root, normalize(new URL(request.url, 'http://localhost').pathname));
  const found = [asked, `${asked}.html`, join(asked, 'index.html')].find(isFile);
  const file = found ?? join(root, '404.html');
  const { size } = statSync(file);
  const headers = {
    'Content-Type': types[extname(file)] ?? 'application/octet-stream',
    'Accept-Ranges': 'bytes',
  };

  const range = found && /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '');
  const start = range ? Number(range[1]) : 0;
  const end = range && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start > end) {
    response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
    return;
  }
  if (range) headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  headers['Content-Length'] = end - start + 1;
  response.writeHead(found ? (range ? 206 : 200) : 404, headers);
  createReadStream(file, { start, end }).pipe(response);
}).listen(port, '127.0.0.1');
