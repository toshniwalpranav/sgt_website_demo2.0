import { save } from "../lib/store.js";
import { css, siteHtml } from "../public/render.js";

const TYPES = ["business", "shop", "portfolio", "restaurant", "clinic", "school"];
const fail = (error, status = 400) => Response.json({ error }, { status });

export async function POST(request) {
  try {
    const { info, type, data } = await request.json();
    const need = ["name", "email", "phone", "business_name", "address", "business_details", "website_details"];
    if (!info || need.some(k => !String(info[k] || "").trim())) return fail("Fill in all details.");
    if (!TYPES.includes(type) || !data || !Array.isArray(data.photos)) return fail("Website data is not valid.");

    const base = String(data.name || "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "site";
    const slug = `${base}-${crypto.randomUUID().slice(0, 6)}`;
    const title = String(data.name || "Website").replace(/[<>&]/g, "");

    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;700&family=Sora:wght@700&display=swap">
<style>*{box-sizing:border-box}body{margin:0}${css}</style></head>
<body>${siteHtml(data, type)}</body></html>`;

    const lead = Object.fromEntries(need.map(k => [k, String(info[k]).slice(0, 3000)]));
    await save(`leads/${slug}.json`,
      JSON.stringify({ ...lead, template: type, date: new Date().toISOString() }, null, 2), "application/json");
    await save(`sites/${slug}.html`, html, "text/html");

    return Response.json({ path: `/s/${slug}` });
  } catch (err) {
    console.error(err);
    return fail("Could not publish. Please try again.", 500);
  }
}
