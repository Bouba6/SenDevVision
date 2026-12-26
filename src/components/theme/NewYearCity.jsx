import { useRef } from "react";
import { useCanvas } from "@/lib/useCanvas";
import { drawFireworks, newShow } from "./fireworks";

/* Buildings as [x, width, height]. They leave the middle free for the logo. */
const buildings = [
  [0, 90, 130], [96, 70, 210], [172, 100, 160], [278, 64, 250], [348, 92, 150], [446, 70, 100],
  [1076, 74, 110], [1156, 90, 170], [1252, 66, 270], [1324, 104, 180], [1434, 72, 230], [1512, 88, 140],
];
const BASE = 690;

/* Lit windows, always the same ones. */
const windows = buildings.flatMap(([x, width, height], building) => {
  const list = [];
  for (let column = 0; column < Math.floor((width - 14) / 18); column++) {
    for (let row = 0; row < Math.floor((height - 26) / 26); row++) {
      if ((building * 7 + column * 5 + row * 11) % 3 === 0) list.push([x + 12 + column * 18, BASE - height + 16 + row * 26, (building + column + row) % 5]);
    }
  }
  return list;
});

/* Rockets stay on the sides, away from the greeting and the logo. */
const beside = () => (Math.random() < 0.5 ? 0.06 + Math.random() * 0.22 : 0.72 + Math.random() * 0.22);

function Fireworks() {
  const canvas = useRef(null);
  const show = useRef(newShow());
  useCanvas(canvas, (frame) => drawFireworks(show.current, frame, { place: beside, ground: 0.74 }));
  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />;
}

export function NewYearCity({ still }) {
  const layer = "absolute inset-0 size-full";
  return (
    <>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true" className={layer}>
        <defs>
          <linearGradient id="city-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0c0a12" />
            <stop offset=".78" stopColor="#3a2d57" />
          </linearGradient>
        </defs>
        <path d="M0 0H1600V900H0Z" fill="url(#city-sky)" />
      </svg>
      {!still && <Fireworks />}
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={layer}>
        <defs>
          <linearGradient id="city-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7d6799" />
            <stop offset=".45" stopColor="#43355f" />
            <stop offset="1" stopColor="#0c0a12" />
          </linearGradient>
        </defs>
        {buildings.map(([x, width, height]) => <path key={x} d={`M${x} ${BASE - height}h${width}V760h-${width}Z`} fill="#1d162b" />)}
        {windows.map(([x, y, tone]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y}h8v12h-8Z`} fill="#f0c75e" opacity={0.45 + tone * 0.12} className={tone === 0 ? "glow" : undefined} />
        ))}
        <path d="M0 690C300 640 520 684 800 676C1100 666 1320 640 1600 690V900H0Z" fill="url(#city-ground)" />
      </svg>
    </>
  );
}
