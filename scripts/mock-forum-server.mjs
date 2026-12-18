import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const publicDirectory = resolve(projectRoot, 'public');
const port = Number(process.env.PORT) || 4173;
const mockUsername = process.env.MOCK_FORUM_USER || 'Goufix';
const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

const loaderHtml = `<!doctype html>
<html lang="pt-BR">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Mock Fórum | Central de Correções</title></head>
  <body><script src="/assets/app.js"></script></body>
</html>`;

const forumHtml = `<!doctype html>
<html lang="pt-BR">
  <head><meta charset="utf-8"><title>Fórum mockado</title></head>
  <body><script>var _userdata = []; _userdata["username"] = ${JSON.stringify(mockUsername)};</script></body>
</html>`;

createServer(async (request, response) => {
  const pathname = new URL(request.url, `http://${request.headers.host}`).pathname;

  if (pathname === '/' || pathname === '/preview') {
    response.writeHead(200, { 'Content-Type': mimeTypes['.html'] });
    response.end(loaderHtml);
    return;
  }

  if (pathname === '/forum' || pathname === '/forum/') {
    response.writeHead(200, { 'Content-Type': mimeTypes['.html'], 'Cache-Control': 'no-store' });
    response.end(forumHtml);
    return;
  }

  const assetPath = resolve(publicDirectory, pathname.replace(/^\/+/, ''));
  if (!assetPath.startsWith(`${publicDirectory}/`)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  try {
    const content = await readFile(assetPath);
    response.writeHead(200, { 'Content-Type': mimeTypes[extname(assetPath)] || 'application/octet-stream' });
    response.end(content);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Mock do fórum disponível em http://127.0.0.1:${port} como ${mockUsername}.`);
});
