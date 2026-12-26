import { useRef } from "react";
import { useCanvas } from "@/lib/useCanvas";
import { useTheme } from "@/lib/theme";
import { drawFireworks, newShow } from "./fireworks";

const between = (low, high) => low + Math.random() * (high - low);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/* Falling pieces: how many per million square pixels, and how each one is made and drawn. */
const falling = {
  noel: {
    density: 75,
    make: () => ({ size: between(1.2, 3.4), speed: between(22, 60), drift: between(6, 18), flake: Math.random() < 0.22 }),
    paint(context, piece, time) {
      context.globalAlpha = piece.flake ? 0.5 : 0.2 + piece.size * 0.12;
      if (!piece.flake) {
        context.beginPath();
        context.arc(0, 0, piece.size, 0, Math.PI * 2);
        context.fillStyle = "#fff";
        context.fill();
        return;
      }
      context.rotate(time * 0.4 + piece.phase);
      context.strokeStyle = "#dff3ec";
      context.lineWidth = 1.3;
      const arm = 4 + piece.size * 1.7;
      context.beginPath();
      for (let index = 0; index < 6; index++) {
        context.moveTo(0, 0);
        context.lineTo(0, -arm);
        context.moveTo(-arm * 0.28, -arm * 0.88);
        context.lineTo(0, -arm * 0.6);
        context.lineTo(arm * 0.28, -arm * 0.88);
        context.rotate(Math.PI / 3);
      }
      context.stroke();
    },
  },
  independance: {
    density: 34,
    make: () => ({ size: between(4, 7), speed: between(28, 62), drift: between(10, 26), color: pick(["#00853f", "#f5d90a", "#e31b23"]) }),
    paint(context, piece, time) {
      context.rotate(time * 0.9 + piece.phase);
      context.scale(1, Math.cos(time * 2.2 + piece.phase));
      context.globalAlpha = 0.85;
      context.fillStyle = piece.color;
      context.fillRect(-piece.size, -piece.size * 0.55, piece.size * 2, piece.size * 1.1);
    },
  },
  "nouvel-an": {
    density: 26,
    make: () => ({ size: between(0.8, 2.1), speed: between(8, 22), drift: between(4, 12) }),
    paint(context, piece, time) {
      context.globalAlpha = 0.3 + 0.35 * Math.abs(Math.sin(time * 1.4 + piece.phase));
      context.fillStyle = "#f4d27c";
      context.beginPath();
      context.arc(0, 0, piece.size, 0, Math.PI * 2);
      context.fill();
    },
  },
  aid: {
    density: 14,
    make: () => ({ size: between(0.7, 1.7), speed: between(4, 11), drift: between(6, 14) }),
    paint(context, piece, time) {
      falling["nouvel-an"].paint(context, piece, time);
    },
  },
  magal: {
    density: 16,
    make: () => ({ size: between(5, 12), speed: between(5, 13), drift: between(6, 16), color: pick(["#d2a03a", "#0f8a6a"]) }),
    paint(context, piece, time) {
      context.rotate(time * 0.12 + piece.phase);
      context.globalAlpha = 0.38;
      context.strokeStyle = piece.color;
      context.lineWidth = 1.3;
      for (let turn = 0; turn < 2; turn++) {
        context.strokeRect(-piece.size, -piece.size, piece.size * 2, piece.size * 2);
        context.rotate(Math.PI / 4);
      }
    },
  },
  "octobre-rose": {
    density: 30,
    make: () => ({ size: between(5, 10), speed: between(16, 36), drift: between(18, 40), color: pick(["#f7a8c4", "#fbc9da", "#f0709f"]) }),
    paint(context, piece, time) {
      context.rotate(Math.sin(time * 0.8 + piece.phase) * 1.2 + piece.phase);
      context.scale(1, 0.55 + 0.35 * Math.sin(time * 1.3 + piece.phase));
      context.globalAlpha = 0.65;
      context.fillStyle = piece.color;
      context.beginPath();
      context.moveTo(-piece.size, 0);
      context.quadraticCurveTo(0, -piece.size * 1.1, piece.size, 0);
      context.quadraticCurveTo(0, piece.size * 1.1, -piece.size, 0);
      context.fill();
    },
  },
  lions: {
    density: 30,
    make: () => ({ size: between(4, 7), speed: between(28, 62), drift: between(10, 24), ball: Math.random() < 0.28, color: pick(["#00853f", "#f5d90a", "#e31b23"]) }),
    paint(context, piece, time) {
      if (!piece.ball) return falling.independance.paint(context, piece, time);
      const radius = piece.size * 2;
      context.rotate(time * 0.9 + piece.phase);
      context.globalAlpha = 0.8;
      context.lineWidth = 1.3;
      context.strokeStyle = context.fillStyle = "#06301b";
      context.beginPath();
      context.arc(0, 0, radius, 0, Math.PI * 2);
      context.stroke();
      context.clip();
      // A pentagon in the middle, seams, and five more on the edge.
      const pentagon = (x, y, size, turn) => {
        context.beginPath();
        for (let corner = 0; corner < 5; corner++) {
          const angle = turn + (corner * Math.PI * 2) / 5;
          context.lineTo(x + Math.cos(angle) * size, y + Math.sin(angle) * size);
        }
        context.closePath();
        context.fill();
      };
      pentagon(0, 0, radius * 0.38, 0);
      for (let side = 0; side < 5; side++) {
        const angle = (side * Math.PI * 2) / 5;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        context.beginPath();
        context.moveTo(x * 0.38, y * 0.38);
        context.lineTo(x * 0.75, y * 0.75);
        context.stroke();
        pentagon(x * 0.98, y * 0.98, radius * 0.34, angle + Math.PI);
      }
    },
  },
  korite: {
    density: 80,
    make: () => ({ size: between(0.7, 2.6), speed: 0, drift: 0 }),
    paint(context, piece, time) {
      context.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(time * 0.7 + piece.phase));
      context.fillStyle = piece.size > 2 ? "#f7dc94" : "#fff";
      context.beginPath();
      if (piece.size > 2) {
        const long = piece.size * 3.2;
        context.moveTo(0, -long);
        context.quadraticCurveTo(0, 0, long, 0);
        context.quadraticCurveTo(0, 0, 0, long);
        context.quadraticCurveTo(0, 0, -long, 0);
        context.quadraticCurveTo(0, 0, 0, -long);
      } else context.arc(0, 0, piece.size, 0, Math.PI * 2);
      context.fill();
    },
  },
};

/*
 * Snow, confetti, fireworks or stars. The canvas sits behind the whole page, so
 * it only shows through the open areas and never covers a word.
 */
export default function FestiveSky() {
  const { theme, animated } = useTheme();
  const canvas = useRef(null);
  const pieces = useRef([]);
  const clock = useRef(0);
  const show = useRef(newShow());

  useCanvas(canvas, (frame) => {
    const { context, width, height, resized } = frame;
    const kind = falling[theme.id];
    if (!kind) return;
    const delta = animated ? frame.delta : 0;
    clock.current += delta;
    const time = clock.current;
    if (resized || !pieces.current.length) {
      const count = Math.min(170, Math.round((width * height * kind.density) / 1e6));
      pieces.current = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random() * height, phase: Math.random() * 6.3, ...kind.make() }));
    }
    for (const piece of pieces.current) {
      piece.y += piece.speed * delta;
      if (piece.y > height + 16) {
        piece.y = -16;
        piece.x = Math.random();
      }
      context.save();
      context.translate(piece.x * width + Math.sin(time * 0.7 + piece.phase) * piece.drift, piece.y);
      kind.paint(context, piece, time);
      context.restore();
    }
    if (theme.id === "nouvel-an" && animated) drawFireworks(show.current, { context, width, height, delta, time });
  }, 1.5);

  return <canvas ref={canvas} aria-hidden="true" className="festive-sky pointer-events-none fixed inset-0 -z-10 size-full" />;
}
