const pattern = /^texts\/([a-z]{2,30})\/(\d{13})\.json$/;
export const limits = { role: 80, quote: 600 };

/** Trimmed texts, or null when one is missing or too long. */
export function cleanText(input) {
  const text = {};
  for (const [key, max] of Object.entries(limits)) {
    const value = typeof input?.[key] === "string" ? input[key].replace(/\s+/g, " ").trim() : "";
    if (!value || value.length > max) return null;
    text[key] = value;
  }
  return text;
}

export const textName = (member, now = Date.now()) => `texts/${member}/${now}.json`;

/** The latest texts of each member. An unreadable file leaves the texts shipped with the site. */
export async function latestTexts(names, read) {
  const newest = {};
  for (const name of names) {
    const [, member, date] = pattern.exec(name) ?? [];
    if (member && !(newest[member]?.date > date)) newest[member] = { name, date };
  }
  const entries = await Promise.all(Object.entries(newest).map(async ([member, { name }]) => {
    try {
      return [member, cleanText(await new Response(await read(name)).json())];
    } catch {
      return [member, null];
    }
  }));
  return Object.fromEntries(entries.filter(([, text]) => text));
}
