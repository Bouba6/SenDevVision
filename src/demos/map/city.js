/* A made-up district by the sea, drawn once: streets, blocks, buildings. Shared by the demos that follow a vehicle. */
const COLS = 17;
const ROWS = 17;

let seed = 11;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const grid = Array.from({ length: COLS }, (_, i) => Array.from({ length: ROWS }, (_, j) => [
  i * 92 + Math.sin(j * 0.42) * 38 + (random() - 0.5) * 26,
  j * 84 + Math.sin(i * 0.4) * 40 + (random() - 0.5) * 24,
]));
export const node = (i, j) => grid[i][j];

const coast = (y) => 300 + 90 * Math.sin(y / 230) + 34 * Math.sin(y / 71);
const dry = ([x, y], margin = 26) => x > coast(y) + margin;
const at = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const line = (points) => (points.length > 1 ? `M${points.map(at).join("L")}` : "");

const shore = Array.from({ length: 60 }, (_, k) => [coast(-60 + k * 26), -60 + k * 26]);
export const land = `${line(shore)}L1700 1500L1700 -60Z`;
export const beach = line(shore);
const corniche = line(shore.map(([x, y]) => [x + 22, y]));

const parks = new Set(["7-4", "8-4", "7-5", "8-5", "12-10", "13-10", "6-12"]);
const cell = (i, j) => [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
const inside = ([a, b, c, d], u, v) => [0, 1].map((k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v);

const tones = ["", "", ""];
let green = "";
const minor = [];
for (let i = 0; i < COLS - 1; i += 1) {
  for (let j = 0; j < ROWS - 1; j += 1) {
    const corners = cell(i, j);
    if (!corners.every((point) => dry(point))) continue;
    if (parks.has(`${i}-${j}`)) {
      green += `M${[[0.04, 0.04], [0.96, 0.04], [0.96, 0.96], [0.04, 0.96]].map(([u, v]) => at(inside(corners, u, v))).join("L")}Z`;
      continue;
    }
    const across = random() > 0.4 ? 3 : 2;
    const down = random() > 0.55 ? 3 : 2;
    if (random() > 0.55) minor.push(line([inside(corners, 0.5, 0), inside(corners, 0.5, 1)]));
    for (let a = 0; a < across; a += 1) {
      for (let b = 0; b < down; b += 1) {
        if (random() < 0.13) continue;
        const u0 = 0.13 + (a / across) * 0.76 + random() * 0.02;
        const v0 = 0.14 + (b / down) * 0.74 + random() * 0.02;
        const u1 = u0 + (0.76 / across) * (0.62 + random() * 0.27);
        const v1 = v0 + (0.74 / down) * (0.62 + random() * 0.27);
        tones[Math.floor(random() * 3)] += `M${[[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => at(inside(corners, u, v))).join("L")}Z`;
      }
    }
  }
}
export const buildings = tones;
export const park = green;
export const lanes = minor.join("");

const streets = { small: "", large: corniche };
const street = (points, large) => {
  let run = [];
  for (const point of [...points, null]) {
    if (point && dry(point, 10)) run.push(point);
    else {
      streets[large ? "large" : "small"] += line(run);
      run = [];
    }
  }
};
for (let j = 0; j < ROWS; j += 1) street(grid.map((column) => column[j]), j % 5 === 2);
for (let i = 0; i < COLS; i += 1) street(grid[i], i % 5 === 4);
export { streets };

/* A route goes from crossing to crossing. `along` gives the place and the heading at a share of its length. */
export function makeRoute(stops) {
  const points = stops.map(([i, j]) => node(i, j));
  const lengths = points.slice(1).map((point, k) => Math.hypot(point[0] - points[k][0], point[1] - points[k][1]));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  return {
    d: line(points),
    start: points[0],
    end: points.at(-1),
    along(share) {
      let left = Math.min(0.9999, Math.max(0, share)) * total;
      let k = 0;
      while (left > lengths[k]) left -= lengths[k++];
      const [x0, y0] = points[k];
      const [x1, y1] = points[k + 1];
      const part = left / lengths[k];
      return { x: x0 + (x1 - x0) * part, y: y0 + (y1 - y0) * part, angle: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI };
    },
  };
}
