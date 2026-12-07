// Tiny zero-dependency static server for local development.
// Works on Windows and Linux, including project paths with spaces.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.ico': 'image/x-icon', '.png': 'image/png' };
const port = Number(process.env.PORT || 8080);

function send(res, code, body = '', type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type }).end(body);
}

createServer(async (req, res) => {
  try {
    // Work with the URL path as POSIX-style text; never normalize() it,
    // because on Windows that turns "/" into "\" and breaks the root lookup.
    let urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (urlPath.includes('\0')) return send(res, 400, 'Bad request');
    if (urlPath.endsWith('/')) urlPath += 'index.html';
    const file = resolve(join(root, ...urlPath.split('/').filter(Boolean)));
    if (file !== root && !file.startsWith(root + sep)) return send(res, 403, 'Forbidden');
    if (!(await stat(file)).isFile()) return send(res, 404, 'Not found');
    send(res, 200, await readFile(file), types[extname(file).toLowerCase()] || 'application/octet-stream');
  } catch {
    if (!res.headersSent) send(res, 404, 'Not found');
    else res.end();
  }
}).listen(port, () => console.log(`http://localhost:${port}`));
