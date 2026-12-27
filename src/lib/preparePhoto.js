const maxHeight = 1000;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/*
 * Finds the head in a cut-out photo from its outline: the hair is the first filled row, and the
 * head is about 1.35 times as tall as it is wide. A starting point, adjusted by hand afterwards.
 */
function findHead({ data, width, height }) {
  const row = (y) => {
    let first = -1, last = -1;
    for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > 128) { if (first < 0) first = x; last = x; }
    return first < 0 ? null : { middle: (first + last) / 2, size: last - first };
  };
  let top = 0;
  while (top < height && !row(top)) top++;
  if (top >= height) return null;
  // The neck begins where the outline gets clearly narrower than the widest part of the head.
  let widest = row(top);
  let neck = false;
  for (let y = top; y < height && !neck; y++) {
    const current = row(y);
    if (!current) break;
    if (current.size > widest.size) widest = current;
    else neck = current.size < widest.size * 0.85 && y - top > widest.size * 0.6;
  }
  const size = neck ? (widest.size * 1.35) / height : 0.35;
  const chin = clamp(top / height + size, top / height + 0.1, 0.95);
  return { cx: widest.middle / width, top: top / height, chin };
}

const toBlob = (canvas, type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.86));

/* A data address: the site's security policy refuses `blob:` images. */
const toDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

/* Resized in the browser: nothing heavy travels, and the photo's hidden data (place, date,
   device) is left behind. */
export async function preparePhoto(file) {
  const image = await createImageBitmap(file).catch(() => { throw new Error("Cette image ne s'ouvre pas ici. Essayez en JPEG ou en PNG."); });
  try {
    const scale = Math.min(1, maxHeight / image.height, (maxHeight * 1.5) / image.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0;
    for (let i = 3; i < pixels.data.length; i += 4) if (pixels.data[i] < 128) clear++;
    const cut = clear > (canvas.width * canvas.height) / 20;
    const frame = (cut && findHead(pixels)) || { cx: 0.5, top: 0.3, chin: 0.7 };
    // Safari cannot write WebP and answers with a PNG: fine for a cut-out, too heavy otherwise.
    let blob = await toBlob(canvas, "image/webp");
    if (blob.type !== "image/webp" && !cut) blob = await toBlob(canvas, "image/jpeg");
    return { blob, cut, frame, image: await toDataUrl(blob) };
  } finally {
    image.close();
  }
}
