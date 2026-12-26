import { useEffect, useRef } from "react";
import { useCanvas } from "@/lib/useCanvas";
import { drawFireworks, newShow } from "./fireworks";

/*
 * A landscape filling the opening, held at the bottom. Drawn on a canvas, not shown as
 * an SVG: short of graphics memory, a browser leaves out pieces of a zoomed SVG, never of a canvas.
 */
export function Backdrop({ src }) {
  const canvas = useRef(null);

  useEffect(() => {
    const element = canvas.current;
    const image = new Image();
    const draw = () => {
      const [width, height] = [element.clientWidth, element.clientHeight];
      if (!image.naturalWidth || !width || !height) return;
      const ratio = Math.min(devicePixelRatio, 1.5);
      element.width = width * ratio;
      element.height = height * ratio;
      const scale = Math.max(element.width / image.naturalWidth, element.height / image.naturalHeight);
      const [drawnWidth, drawnHeight] = [image.naturalWidth * scale, image.naturalHeight * scale];
      element.getContext("2d").drawImage(image, (element.width - drawnWidth) / 2, element.height - drawnHeight, drawnWidth, drawnHeight);
    };
    image.onload = draw;
    image.src = src;
    const resize = new ResizeObserver(draw);
    resize.observe(element);
    return () => {
      image.onload = null;
      resize.disconnect();
    };
  }, [src]);

  return <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />;
}

/* Rockets stay on the sides, away from the greeting and the logo. */
const beside = () => (Math.random() < 0.5 ? 0.06 + Math.random() * 0.22 : 0.72 + Math.random() * 0.22);

export function Fireworks() {
  const canvas = useRef(null);
  const show = useRef(newShow());
  useCanvas(canvas, (frame) => drawFireworks(show.current, frame, { place: beside, ground: 0.8 }), 1.5);
  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-3/4 w-full" />;
}
