import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const root = join(process.cwd(), "out");
const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url ?? "/", "http://local").pathname);
  const safePath = normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, "");
  const candidates = pathname === "/"
    ? [join(root, "index.html")]
    : [join(root, `${safePath}.html`), join(root, safePath)];

  for (const candidate of candidates) {
    try {
      if (!(await stat(candidate)).isFile()) continue;
      response.writeHead(200, {
        "content-type": types[extname(candidate)] ?? "application/octet-stream",
      });
      if (request.method === "HEAD") return response.end();
      return createReadStream(candidate).pipe(response);
    } catch {}
  }

  response.writeHead(404).end("Not found");
}).listen(4173, "127.0.0.1");

