/* Adapted from Trove (github.com/Bouba6/trove-ui). */
import { motion, useAnimationFrame, useInView, useMotionTemplate, useMotionValue, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

const radius = 21.2;
const radians = Math.PI / 180;

/**
 * Curved cards that circle in front of and behind `children`. Drag to spin, hover to pause.
 * Each card is { key, angle, y, width, height, content, className }. Sizes are in em, angles in degrees, 0 faces you.
 */
export function OrbitCards({ cards, children, duration = 60, className }) {
  const root = useRef(null);
  const grabbed = useRef(null);
  const hovered = useRef(false);
  const visible = useInView(root);
  const near = useInView(root, { margin: "300px 0px" });
  const still = useReducedMotion();
  const angle = useMotionValue(0);
  const transform = useMotionTemplate`rotateY(${angle}deg)`;

  useAnimationFrame((_, delta) => {
    if (!visible || still || hovered.current || grabbed.current !== null) return;
    angle.set((angle.get() - (Math.min(delta, 50) / 1000) * (360 / duration)) % 360);
  });

  const release = () => (grabbed.current = null);

  return (
    <div ref={root} className={cn("@container w-full select-none", className)}>
      <div
        onPointerEnter={(event) => (hovered.current = event.pointerType === "mouse")}
        onPointerLeave={() => (hovered.current = false)}
        onPointerDown={(event) => {
          grabbed.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (grabbed.current === null) return;
          angle.set(angle.get() + (event.clientX - grabbed.current) * 0.3);
          grabbed.current = event.clientX;
        }}
        onPointerUp={release}
        onPointerCancel={release}
        className="relative h-[34em] cursor-grab touch-pan-y text-[clamp(11px,1.75cqi,20px)] active:cursor-grabbing"
      >
        {/* Stacked by hand: sorted by depth, Safari shows cards from the far side on top of the globe. */}
        <Half cards={cards} transform={transform} drawn={near} far />
        <div className="absolute inset-0 grid place-items-center">{children}</div>
        <Half cards={cards} transform={transform} drawn={near} />
      </div>
    </div>
  );
}

/**
 * One side of the ring: its line, then the backs of the cards (`far`) or their fronts.
 * Not `drawn` when far from the screen: its many strips would fill the graphics memory.
 */
function Half({ cards, transform, drawn, far = false }) {
  /* Tilted so that the near side passes low, under the middle of what it circles. */
  const tilt = { transform: "rotateX(-15deg) rotateZ(-3deg)" };
  return (
    <div aria-hidden="true" className={cn("absolute inset-0", !drawn && "hidden")}>
      <div className="absolute inset-0 perspective-[124em]">
        <div className="absolute left-1/2 top-[18.5em] transform-3d" style={tilt}>
          <div
            className="absolute rounded-full border border-current opacity-25"
            style={{
              width: `${radius * 2}em`,
              height: `${radius * 2}em`,
              left: `${-radius}em`,
              top: `${-radius}em`,
              transform: "rotateX(90deg)",
              clipPath: far ? "inset(0 0 50% 0)" : "inset(50% 0 0 0)",
            }}
          />
        </div>
      </div>
      <div className="absolute inset-0 perspective-[124em]">
        <div className="absolute left-1/2 top-[18.5em] transform-3d" style={tilt}>
          <motion.div className="absolute transform-3d" style={{ transform }}>
            {cards.map(({ key, ...card }) => <CurvedCard key={key} {...card} far={far} />)}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/** A flat card cannot bend, so it is cut into thin upright strips, each turned a little further. */
function CurvedCard({ content, angle, y = 0, width, height, className, far }) {
  const arc = width / radius / radians;
  const count = Math.ceil(arc / 4.5);
  const step = arc / count;
  const slice = width / count;
  // Slightly wider than its slice, so no gap shows between two strips.
  const strip = 2 * radius * Math.sin((step * radians) / 2) + 0.08;

  return Array.from({ length: count }, (_, index) => {
    const place = { width: `${strip}em`, height: `${height}em`, left: `${-strip / 2}em`, top: `${y - height / 2}em` };
    const turn = `rotateY(${angle - arc / 2 + step * (index + 0.5)}deg) translateZ(${radius * Math.cos((step * radians) / 2)}em)`;
    const face = (position) => ({ width: `${width}em`, height: `${height}em`, left: `${-position * slice - (strip - slice) / 2}em` });
    return (
      <div key={index} className="absolute overflow-hidden backface-hidden" style={{ ...place, transform: far ? `${turn} rotateY(180deg)` : turn }}>
        {far ? (
          <div className="absolute top-0 rounded-l-[3em] rounded-r-[0.3em] bg-[color-mix(in_oklab,var(--color-navy-raised),white_14%)]" style={face(count - 1 - index)} />
        ) : (
          <div className={cn("absolute top-0 overflow-hidden rounded-l-[0.3em] rounded-r-[3em]", className)} style={face(index)}>{content}</div>
        )}
      </div>
    );
  });
}
