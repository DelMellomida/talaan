import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { URL } from "node:url";
import { headersForPath, parseStaticHeaders } from "./static-headers.mjs";

const dist = resolve("dist");
const port = 4322;
const origin = `http://127.0.0.1:${port}`;
const rules = parseStaticHeaders(
  await readFile(resolve(dist, "_headers"), "utf8"),
);
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch (error) {
    if (["ENOENT", "ENOTDIR"].includes(error.code)) return false;
    throw error;
  }
}

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, origin);
    const pathname = url.pathname;
    const decoded = decodeURIComponent(pathname);
    const asset = resolve(dist, "." + decoded);
    if (asset !== dist && !asset.startsWith(dist + sep)) {
      response.writeHead(400).end();
      return;
    }
    const headers = headersForPath(rules, pathname);
    const directoryIndex = resolve(asset, "index.html");
    let file;
    if (pathname.endsWith("/index.html") && (await isFile(asset))) {
      response
        .writeHead(308, {
          location: pathname.slice(0, -"index.html".length) + url.search,
        })
        .end();
      return;
    }
    if (!pathname.endsWith("/") && (await isFile(directoryIndex))) {
      response.writeHead(308, { location: pathname + "/" + url.search }).end();
      return;
    }
    if (pathname.endsWith(".html") && (await isFile(asset))) {
      response
        .writeHead(308, {
          location: pathname.slice(0, -".html".length) + url.search,
        })
        .end();
      return;
    }
    if (pathname.endsWith("/") && (await isFile(directoryIndex))) {
      file = directoryIndex;
    } else if (
      !["/_headers", "/_redirects"].includes(decoded) &&
      (await isFile(asset))
    ) {
      file = asset;
    } else if (!pathname.endsWith("/") && (await isFile(asset + ".html"))) {
      file = asset + ".html";
    }
    const payload = file ?? resolve(dist, "404.html");
    const body = await readFile(payload);
    response.writeHead(file ? 200 : 404, {
      "content-type": mimeTypes[extname(payload)] ?? "application/octet-stream",
      ...headers,
    });
    response.end(body);
  } catch (error) {
    if (error instanceof URIError) {
      response.writeHead(400).end();
      return;
    }
    response.writeHead(500).end();
    throw error;
  }
}).listen(port, "127.0.0.1");
