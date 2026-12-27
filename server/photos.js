/*
 * A photo's file name holds everything the site needs, so there is no separate index to keep
 * in step: team/<member>/<date>_<cx>-<top>-<chin>_<cut|full>.<ext>, the frame in thousandths.
 */
const pattern = /^team\/([a-z]{2,30})\/(\d{13})_(\d{1,4})-(\d{1,4})-(\d{1,4})_(cut|full)\.(webp|png|jpg)$/;

export const types = { webp: "image/webp", png: "image/png", jpg: "image/jpeg" };
export const maxBytes = 3_000_000;

export function parseName(name) {
  const [, member, date, cx, top, chin, kind, ext] = pattern.exec(name) ?? [];
  if (!member) return null;
  return { name, member, date: Number(date), type: types[ext], cut: kind === "cut", frame: { cx: cx / 1000, top: top / 1000, chin: chin / 1000 } };
}

/** Null when a value is missing or would break the portrait. */
export function buildName({ member, cx, top, chin, cut, ext }, now = Date.now()) {
  const values = [cx, top, chin].map(Number);
  if (values.some((value) => !(value >= 0 && value <= 1)) || values[2] - values[1] < 0.05) return null;
  const name = `team/${member}/${now}_${values.map((value) => Math.round(value * 1000)).join("-")}_${cut ? "cut" : "full"}.${ext}`;
  return pattern.test(name) ? name : null;
}

/** The real format, read from the first bytes: the announced type proves nothing. */
export function detectExt(bytes) {
  const text = (from, to) => String.fromCharCode(...bytes.subarray(from, to));
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "webp";
  if (bytes[0] === 0x89 && text(1, 4) === "PNG") return "png";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  return null;
}

/** The latest photo of each member. */
export function latest(names) {
  const photos = {};
  for (const photo of names.map(parseName)) {
    if (photo && !(photos[photo.member]?.date > photo.date)) photos[photo.member] = photo;
  }
  return Object.fromEntries(
    Object.entries(photos).map(([member, { name, frame, cut }]) => [member, { src: `/api/photo?name=${encodeURIComponent(name)}`, frame, cut }])
  );
}
