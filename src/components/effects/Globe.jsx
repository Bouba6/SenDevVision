/* Adapted from Trove (github.com/Bouba6/trove-ui). */
import { useEffect, useMemo, useRef } from "react";
import { useCanvas } from "@/lib/useCanvas";
import { cn } from "@/lib/utils";
import { landDots } from "@/lib/landDots";

const radians = Math.PI / 180;
const spot = (lat, lng, lift = 1) => ({ sin: Math.sin(lat * radians), cos: Math.cos(lat * radians), lng: lng * radians, lift });
const land = Array.from({ length: landDots.length / 2 }, (_, index) => spot(landDots[index * 2 + 1] / 10, landDots[index * 2] / 10));
// Dots near the edge are smaller and fainter. Three steps are enough, and keep it to three fills.
const shades = [{ from: 0, alpha: 0.25, size: 0.9 }, { from: 0.3, alpha: 0.55, size: 1.2 }, { from: 0.65, alpha: 0.95, size: 1.5 }];
const steps = 64;

/** Seconds a plane waits after landing. */
const rest = 1.6;

/** Where a plane is on its endless round trip. It flies out, waits, flies home, waits. */
function flightAt(seconds, clock) {
  const leg = seconds + rest;
  const now = clock % (leg * 2);
  const homeward = now >= leg;
  const time = homeward ? now - leg : now;
  const flying = time < seconds;
  const part = Math.min(1, time / seconds);
  // Slow at both ends, like a takeoff and a landing.
  const eased = part * part * (3 - 2 * part);
  return { flying, homeward, progress: homeward ? 1 - eased : eased, landed: flying ? null : homeward ? "home" : "away", flare: flying ? 0 : (1 - (time - seconds) / rest) ** 2 };
}

let shape;
/** Seen from above, nose to the right. */
const plane = () => (shape ??= new Path2D("M9 0C9 -1 7.5 -1.4 6 -1.4L2.4 -1.4L-1.6 -7.6L-3.4 -7.6L-1.4 -1.4L-5 -1.2L-6.6 -3.4L-8 -3.4L-7 0L-8 3.4L-6.6 3.4L-5 1.2L-1.4 1.4L-3.4 7.6L-1.6 7.6L2.4 1.4L6 1.4C7.5 1.4 9 1 9 0Z"));

/** The shortest path between two places, raised in the middle. */
function arc(from, to) {
  const vector = (place) => {
    const { sin, cos, lng } = spot(place.lat, place.lng);
    return [cos * Math.cos(lng), cos * Math.sin(lng), sin];
  };
  const a = vector(from);
  const b = vector(to);
  const angle = Math.max(0.0001, Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))));
  const points = Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps;
    const start = Math.sin((1 - t) * angle) / Math.sin(angle);
    const end = Math.sin(t * angle) / Math.sin(angle);
    const [x, y, z] = a.map((value, axis) => value * start + b[axis] * end);
    return spot(Math.asin(Math.max(-1, Math.min(1, z))) / radians, Math.atan2(y, x) / radians, 1 + 0.2 * Math.sin(Math.PI * t) * Math.min(1, angle / 2));
  });
  // Longer routes take longer.
  return { points, seconds: 3.5 + angle * 3 };
}

/** A dotted world you can drag. Planes fly each route out and back, and a lamp lights up where one lands. */
export function Globe({ label, home, routes, focus, speed = 7, tilt = 18, className }) {
  const canvas = useRef(null);
  const view = useRef({ lng: focus?.lng ?? home?.lng ?? 0, lat: focus ? focus.lat * 0.7 : tilt });
  const aim = useRef(focus);
  const drag = useRef(null);
  const paths = useMemo(() => (home && routes ? routes.map((route) => arc(home, route)) : []), [home, routes]);

  useEffect(() => {
    aim.current = focus;
  }, [focus]);

  useCanvas(canvas, ({ context, width, height, delta, time, still }) => {
    const camera = view.current;
    const target = aim.current;
    if (!drag.current) {
      const ease = still ? 1 : 1 - Math.exp(-3.2 * delta);
      if (target) camera.lng += ((((target.lng - camera.lng) % 360) + 540) % 360 - 180) * ease;
      else if (!still) camera.lng = (camera.lng + speed * delta) % 360;
      if (target || !still) camera.lat += ((target ? target.lat * 0.7 : tilt) - camera.lat) * ease;
    }

    // Room around the sphere for the raised routes.
    const radius = Math.min(width, height) / 2 / 1.08;
    const scale = radius / 170;
    const turn = camera.lng * radians;
    const sin = Math.sin(camera.lat * radians);
    const cos = Math.cos(camera.lat * radians);
    const project = (point) => {
      const across = Math.cos(point.lng - turn);
      return {
        x: width / 2 + radius * point.lift * point.cos * Math.sin(point.lng - turn),
        y: height / 2 - radius * point.lift * (cos * point.sin - sin * point.cos * across),
        // Above zero faces you.
        depth: sin * point.sin + cos * point.cos * across,
      };
    };
    const circle = (x, y, size) => {
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
    };

    const style = getComputedStyle(context.canvas);
    const ink = style.color;
    const accent = style.getPropertyValue("--color-emerald") || ink;

    context.fillStyle = context.strokeStyle = ink;
    circle(width / 2, height / 2, radius);
    context.globalAlpha = 0.035;
    context.fill();
    context.globalAlpha = 0.2;
    context.lineWidth = 1;
    context.stroke();

    const dots = land.map(project);
    shades.forEach((shade, index) => {
      const until = shades[index + 1]?.from ?? 2;
      const size = shade.size * scale;
      context.globalAlpha = shade.alpha;
      context.beginPath();
      for (const dot of dots) {
        if (dot.depth <= shade.from || dot.depth > until) continue;
        context.moveTo(dot.x + size, dot.y);
        context.arc(dot.x, dot.y, size, 0, Math.PI * 2);
      }
      context.fill();
    });

    // A lamp: a soft glow around a bright core. `flare` is 1 at the moment a plane lands.
    const lamp = (x, y, size, flare) => {
      context.fillStyle = context.strokeStyle = accent;
      context.globalAlpha = 0.06 + flare * 0.13;
      for (let ring = 1; ring <= 5; ring++) {
        circle(x, y, size * (1 + ring * (0.45 + flare * 0.6)));
        context.fill();
      }
      if (flare > 0.02) {
        context.globalAlpha = flare * 0.8;
        circle(x, y, size * (1.5 + (1 - flare) * 5));
        context.stroke();
      }
      context.globalAlpha = 1;
      circle(x, y, size * (1 + flare * 0.35));
      context.fill();
    };

    context.font = `500 ${Math.max(11, 10 * scale)}px "Host Grotesk Variable", system-ui, sans-serif`;
    context.textBaseline = "middle";
    context.lineJoin = "round";
    let homeFlare = 0;

    paths.forEach((path, index) => {
      const points = path.points.map(project);
      context.strokeStyle = accent;
      context.lineWidth = Math.max(1, scale);
      context.globalAlpha = 0.45;
      context.setLineDash([3 * scale, 5 * scale]);
      context.beginPath();
      points.forEach((point, step) => {
        if (point.depth > 0.02) context[step && points[step - 1].depth > 0.02 ? "lineTo" : "moveTo"](point.x, point.y);
      });
      context.stroke();
      context.setLineDash([]);

      const flight = flightAt(path.seconds, still ? path.seconds * 0.5 + (index % 2) * (path.seconds + rest) : time + index * 5.3);
      if (flight.landed === "home") homeFlare = Math.max(homeFlare, flight.flare);

      const end = points[steps];
      if (end.depth > 0.12) {
        lamp(end.x, end.y, 2.4 * scale, flight.landed === "away" ? flight.flare : 0);
      }

      if (flight.flying) {
        const at = (progress) => {
          const place = Math.max(0, Math.min(1, progress)) * steps;
          const from = points[Math.floor(place)];
          const to = points[Math.min(steps, Math.floor(place) + 1)];
          const part = place % 1;
          return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part, depth: from.depth };
        };
        const nose = flight.homeward ? -1 : 1;
        const here = at(flight.progress);
        if (here.depth > 0.02) {
          const behind = at(flight.progress - nose * 0.01);
          const ahead = at(flight.progress + nose * 0.01);
          // A short bright trail shows where it came from.
          context.strokeStyle = accent;
          context.lineWidth = 1.6 * scale;
          for (let piece = 0; piece < 8; piece++) {
            const a = at(flight.progress - nose * piece * 0.016);
            const b = at(flight.progress - nose * (piece + 1) * 0.016);
            if (b.depth < 0.02) break;
            context.globalAlpha = 0.9 * (1 - piece / 8);
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.stroke();
          }
          context.save();
          context.translate(here.x, here.y);
          context.rotate(Math.atan2(ahead.y - behind.y, ahead.x - behind.x));
          // Smaller on the ground, larger at the top of the climb.
          const size = Math.max(0.85, scale) * (0.75 + 0.5 * Math.sin(Math.PI * flight.progress));
          context.scale(size, size);
          context.globalAlpha = 1;
          context.fillStyle = ink;
          context.fill(plane());
          context.restore();
        }
      }
    });

    if (!home) return;
    const start = project(spot(home.lat, home.lng));
    if (start.depth < 0.05) return;
    lamp(start.x, start.y, 3.4 * scale, homeFlare);
    context.font = `600 ${Math.max(15, 14 * scale)}px "Host Grotesk Variable", system-ui, sans-serif`;
    context.textAlign = "right";
    context.globalCompositeOperation = "destination-out";
    context.lineWidth = 6;
    context.strokeText(home.name, start.x - 14 * scale, start.y);
    context.globalCompositeOperation = "source-over";
    context.fillStyle = ink;
    context.fillText(home.name, start.x - 14 * scale, start.y);
  });

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      onPointerDown={(event) => {
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        aim.current = undefined;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const held = drag.current;
        if (held?.id !== event.pointerId) return;
        const degrees = 150 / event.currentTarget.clientWidth;
        view.current.lng -= (event.clientX - held.x) * degrees;
        view.current.lat = Math.max(-60, Math.min(70, view.current.lat + (event.clientY - held.y) * degrees));
        held.x = event.clientX;
        held.y = event.clientY;
      }}
      onLostPointerCapture={() => (drag.current = null)}
      className={cn("block aspect-square w-full cursor-grab touch-pan-y select-none active:cursor-grabbing", className)}
    />
  );
}
