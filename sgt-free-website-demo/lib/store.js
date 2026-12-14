// On Vercel: private Blob storage. On your PC: the demo-data folder.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const online = Boolean(process.env.VERCEL);
const local = path => join(process.cwd(), "demo-data", path);

export async function save(path, text, contentType) {
  if (online) {
    const { put } = await import("@vercel/blob");
    return put(path, text, { access: "private", contentType });
  }
  await mkdir(dirname(local(path)), { recursive: true });
  await writeFile(local(path), text);
}

export async function read(path) {
  if (online) {
    const { get } = await import("@vercel/blob");
    const file = await get(path, { access: "private" });
    return file?.statusCode === 200 ? new Response(file.stream).text() : null;
  }
  return readFile(local(path), "utf8").catch(() => null);
}
