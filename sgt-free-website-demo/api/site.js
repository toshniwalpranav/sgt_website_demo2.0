import { read } from "../lib/store.js";

export async function GET(request) {
  const url = new URL(request.url);
  const name = url.searchParams.get("name") || url.pathname.split("/").pop();
  if (!/^[a-z0-9-]+$/.test(name)) return new Response("Not found", { status: 404 });

  const html = await read(`sites/${name}.html`);
  if (html === null) return new Response("Not found", { status: 404 });

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Content-Type-Options": "nosniff" }
  });
}
