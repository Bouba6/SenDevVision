import { useEffect, useRef } from "react";

/*
 * A landscape filling the opening, held at the bottom. Drawn on a canvas, not shown as
 * an SVG: short of graphics memory, a browser leaves out pieces of a zoomed SVG, never of a canvas.
 * `door`: what a narrow screen is centred on, from 0 to 1 across the picture.
 */
export function Backdrop({ src, door = 0.5 }) {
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
      const center = width < height ? door : 0.5;
      const left = Math.min(0, Math.max(element.width - drawnWidth, element.width / 2 - drawnWidth * center));
      element.getContext("2d").drawImage(image, left, element.height - drawnHeight, drawnWidth, drawnHeight);
    };
    image.onload = draw;
    image.src = src;
    const resize = new ResizeObserver(draw);
    resize.observe(element);
    return () => {
      image.onload = null;
      resize.disconnect();
    };
  }, [src, door]);

  return <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />;
}
