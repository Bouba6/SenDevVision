/* Adapted from Trove (github.com/Bouba6/trove-ui). */
import { useCallback } from "react";
import { cn } from "@/lib/utils";
import { DotField } from "./DotField";

/** A word drawn in dots that part around the pointer. */
export function DotText({ text, spacing = 9, scatter, className }) {
  const layout = useCallback((width, height) => {
    const sample = document.createElement("canvas");
    sample.width = Math.max(1, Math.floor(width / spacing));
    sample.height = Math.max(1, Math.floor(height / spacing));
    const context = sample.getContext("2d", { willReadFrequently: true });
    if (!context) return [];
    const font = (size) => `800 ${size}px "Host Grotesk Variable", system-ui, sans-serif`;
    context.font = font(100);
    const size = Math.min(sample.height * 1.05, ((sample.width * 0.96) / context.measureText(text).width) * 100);
    context.font = font(size);
    context.textAlign = "left";
    context.textBaseline = "middle";
    context.fillText(text, 0, sample.height / 2 + size * 0.04);
    const { data } = context.getImageData(0, 0, sample.width, sample.height);
    const points = [];
    for (let row = 0; row < sample.height; row++) {
      for (let column = 0; column < sample.width; column++) {
        const ink = data[(row * sample.width + column) * 4 + 3] / 255;
        if (ink > 0.35) points.push({ x: (column + 0.5) * spacing, y: (row + 0.5) * spacing, radius: spacing * 0.44 * Math.sqrt(ink) });
      }
    }
    return points;
  }, [text, spacing]);

  return (
    <div className={cn("relative h-48 w-full", className)}>
      <span className="sr-only">{text}</span>
      <DotField layout={layout} layoutKey={`${text}-${spacing}`} scatter={scatter} />
    </div>
  );
}
