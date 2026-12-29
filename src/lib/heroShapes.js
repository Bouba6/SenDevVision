/*
 * The three pieces of the logo, and what they become in the banner of the home page. Each piece keeps four corners,
 * clockwise from the top left, as [x, y, radius], so that any shape can turn into any other.
 * Same order as heroPhrases (src/data/content.js). In each shape: the top piece, the triangle, the base.
 */
const box = (left, top, right, bottom, ...radii) => {
  const [a, b = a, c = a, d = b] = radii;
  return [[left, top, a], [right, top, b], [right, bottom, c], [left, bottom, d]];
};
const disc = (x, y, radius) => box(x - radius, y - radius, x + radius, y + radius, radius);

export const logo = [
  [[0, 0, 23], [45.056, 0, 0], [68.056, 46, 0], [0, 46, 23]],
  [[54, 0, 0], [100, 0, 0], [77, 46, 0], [77, 46, 0]],
  [[23, 54, 0], [100, 54, 23], [100, 100, 23], [0, 100, 0]],
];

export const shapes = [
  { id: "site", pieces: [box(-8, 7, 108, 20, 5, 5, 0, 0), [[60, 32, 0], [100, 32, 3], [100, 86, 3], [87, 86, 0]], box(-8, 23, 108, 94, 0, 0, 5, 5)] },
  { id: "mobile", pieces: [box(29, 13, 71, 43, 4), [[29, 47, 3], [71, 47, 3], [71, 69, 3], [29, 69, 3]], box(23, -3, 77, 103, 10)] },
  { id: "tableau", pieces: [box(29, 52, 47, 84, 2, 9, 0, 0), box(75, 24, 93, 84, 2, 9, 0, 0), box(-8, 5, 108, 95, 4, 24, 4, 4)] },
  { id: "ia", pieces: [disc(12, 26, 15), disc(50, 52, 21), disc(91, 77, 16)] },
  { id: "logo", pieces: logo },
];

const mix = (from, to, amount) => from + (to - from) * amount;
export const between = (from, to, amount) => from.map((corner, i) => corner.map((value, j) => mix(value, to[i][j], amount)));

const round = (value) => Math.round(value * 100) / 100;

/* SVG path of a piece. Two rounded corners share their side; a sharp one leaves it all to its neighbour. */
export function outline(corners) {
  const steps = corners.map(([x, y, radius], i) => {
    const [before, after] = [corners.at(i - 1), corners[(i + 1) % corners.length]].map(([px, py, other]) => {
      const length = Math.hypot(px - x, py - y);
      return { room: length * (radius / (radius + other || 1)), dx: (px - x) / (length || 1), dy: (py - y) / (length || 1) };
    });
    const cosine = before.dx * after.dx + before.dy * after.dy;
    const slope = Math.sqrt((1 - cosine) / (1 + cosine));
    const reach = Math.min(radius / slope, before.room, after.room);
    if (!(reach > 0.01)) return `L${round(x)} ${round(y)}`;
    const curve = round(reach * slope);
    return `L${round(x + before.dx * reach)} ${round(y + before.dy * reach)}A${curve} ${curve} 0 0 1 ${round(x + after.dx * reach)} ${round(y + after.dy * reach)}`;
  });
  return `M${steps.join("").slice(1)}Z`;
}
