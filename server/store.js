import { del, get, list, put } from "@vercel/blob";

/* Vercel Blob (private store) online; a local, ignored folder when developing. */
const blob = {
  names: async (prefix) => (await list({ prefix, limit: 1000 })).blobs.map(({ pathname }) => pathname),
  read: async (name) => (await get(name, { access: "private" }))?.stream ?? null,
  save: (name, bytes, contentType) => put(name, Buffer.from(bytes), { access: "private", contentType }),
  remove: (names) => del(names),
};

async function localFolder() {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const root = path.resolve(process.env.PHOTOS_DIR ?? ".photos");
  return {
    names: async (prefix) => {
      const files = await fs.readdir(root, { recursive: true }).catch(() => []);
      return files.map((file) => file.split(path.sep).join("/")).filter((file) => file.startsWith(prefix));
    },
    read: (name) => fs.readFile(path.join(root, name)).catch(() => null),
    save: async (name, bytes) => {
      await fs.mkdir(path.dirname(path.join(root, name)), { recursive: true });
      await fs.writeFile(path.join(root, name), bytes);
    },
    remove: (names) => Promise.all(names.map((name) => fs.rm(path.join(root, name), { force: true }))),
  };
}

export const store = process.env.VERCEL ? blob : await localFolder();
