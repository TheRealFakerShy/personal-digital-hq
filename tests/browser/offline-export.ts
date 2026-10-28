import {readFile, stat} from "node:fs/promises";
import {extname, resolve, sep} from "node:path";
import type {BrowserContext} from "@playwright/test";

// Optional local QA transport for environments without loopback networking.
// Serves the real production export; it does not mock application code or state.
export async function replayExport(context: BrowserContext) {
  const root = resolve("out");
  const types: Record<string,string> = {
    ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8",
    ".css":"text/css; charset=utf-8", ".json":"application/json", ".txt":"text/plain",
    ".xml":"application/xml", ".svg":"image/svg+xml", ".webp":"image/webp",
    ".png":"image/png", ".jpg":"image/jpeg", ".woff2":"font/woff2", ".pdf":"application/pdf",
  };
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== "http://127.0.0.1:4173") return route.abort("internetdisconnected");
    const pathname = decodeURIComponent(url.pathname), relative = pathname.replace(/^\/+/,"");
    const candidates = pathname === "/" ? [resolve(root,"index.html")] : [resolve(root,`${relative}.html`),resolve(root,relative)];
    // Next 16 writes nested segment files on Windows while the client requests
    // their dot-joined URL form. Keep this transport fix local to Windows QA.
    if (process.platform === "win32" && /(?:^|\/)__next\.[^/]+\.txt$/.test(relative)) {
      const slash=relative.lastIndexOf("/"),base=relative.slice(slash+1),segments=base.slice(7,-4).split(".");
      if (segments.length>1) candidates.push(resolve(root,relative.slice(0,slash+1),`__next.${segments[0]}`,...segments.slice(1,-1),`${segments.at(-1)}.txt`));
    }
    for (const candidate of candidates) {
      if (!candidate.startsWith(root+sep)) continue;
      if (!(await stat(candidate).catch(()=>null))?.isFile()) continue;
      return route.fulfill({status:200,contentType:types[extname(candidate)]??"application/octet-stream",body:await readFile(candidate)});
    }
    return route.fulfill({status:404,body:"Not found"});
  });
}
