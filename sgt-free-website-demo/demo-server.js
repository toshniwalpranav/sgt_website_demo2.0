// Local demo only. Run: node demo-server.js
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { POST } from "./api/publish.js";
import { GET } from "./api/site.js";

const files = {
  "/": ["public/index.html", "text/html; charset=utf-8"],
  "/render.js": ["public/render.js", "text/javascript"]
};

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost:3000");
  let out;
  if (req.method === "POST" && url.pathname === "/api/publish") {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    out = await POST(new Request(url, { method: "POST", body: Buffer.concat(chunks) }));
  } else if (url.pathname.startsWith("/s/")) {
    out = await GET(new Request(url));
  } else if (files[url.pathname]) {
    const [path, type] = files[url.pathname];
    out = new Response(await readFile(path), { headers: { "Content-Type": type } });
  } else out = new Response("Not found", { status: 404 });

  res.writeHead(out.status, Object.fromEntries(out.headers));
  res.end(Buffer.from(await out.arrayBuffer()));
}).listen(3000, () => console.log("Demo running on http://localhost:3000"));
