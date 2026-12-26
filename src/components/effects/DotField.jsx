/* Adapted from Trove (github.com/Bouba6/trove-ui). */
import { useRef } from "react";
import { useCanvas } from "@/lib/useCanvas";
import { cn } from "@/lib/utils";
import { seededRandom } from "@/lib/random";

/** Dots on springs. They hold a shape, dodge the pointer, and break apart from left to right. */
export function DotField({ layout, layoutKey, scatter, repel = 70, accents = 0.3, className }) {
  const canvas = useRef(null);
  const dots = useRef([]);
  const builtFor = useRef("");

  useCanvas(canvas, ({ context, width, height, delta, pointer, still, resized }) => {
    if (resized || builtFor.current !== layoutKey) {
      const first = !dots.current.length;
      const random = seededRandom(layoutKey);
      const old = dots.current;
      dots.current = layout(width, height).map((point, index) => {
        const angle = random() * Math.PI * 2;
        const reach = 60 + random() * 200;
        const from = old[index % Math.max(1, old.length)];
        const start = still ? point : first ? (scatter ? point : { x: point.x + Math.cos(angle) * reach, y: point.y + Math.sin(angle) * reach }) : from;
        return { homeX: point.x, homeY: point.y, radius: point.radius, x: start.x, y: start.y, velocityX: 0, velocityY: 0, angle, reach, accent: random() < accents };
      });
      builtFor.current = layoutKey;
    }

    const style = getComputedStyle(context.canvas);
    const color = style.color;
    const accent = style.getPropertyValue("--color-emerald") || color;
    const amount = scatter?.get() ?? 0;

    for (const dot of dots.current) {
      // The break travels across the shape, so the left edge leaves first.
      const local = Math.min(1, Math.max(0, amount * 1.8 - (dot.homeX / width) * 0.8));
      const eased = local * local;
      const targetX = dot.homeX + Math.cos(dot.angle) * dot.reach * eased - eased * 60;
      const targetY = dot.homeY + Math.sin(dot.angle) * dot.reach * eased;

      if (still) {
        dot.x = targetX;
        dot.y = targetY;
      } else {
        let forceX = (targetX - dot.x) * 90;
        let forceY = (targetY - dot.y) * 90;
        if (pointer && repel) {
          const awayX = dot.x - pointer.x;
          const awayY = dot.y - pointer.y;
          const distance = Math.hypot(awayX, awayY) || 1;
          if (distance < repel) {
            const push = (1 - distance / repel) * 6500;
            forceX += (awayX / distance) * push;
            forceY += (awayY / distance) * push;
          }
        }
        dot.velocityX = (dot.velocityX + forceX * delta) * Math.exp(-11 * delta);
        dot.velocityY = (dot.velocityY + forceY * delta) * Math.exp(-11 * delta);
        dot.x += dot.velocityX * delta;
        dot.y += dot.velocityY * delta;
      }

      const travel = Math.hypot(dot.x - dot.homeX, dot.y - dot.homeY);
      const radius = dot.radius * (1 - eased * 0.85);
      if (radius < 0.2) continue;
      context.fillStyle = dot.accent && travel > 4 ? accent : color;
      context.globalAlpha = 1 - eased * 0.7;
      context.beginPath();
      context.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
      context.fill();
    }
  });

  return <canvas ref={canvas} aria-hidden className={cn("block size-full", className)} />;
}
