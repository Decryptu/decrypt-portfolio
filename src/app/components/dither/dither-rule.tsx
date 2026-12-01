"use client";

import clsx from "clsx";
import { useEffect, useRef } from "react";
import { prefersReducedMotion, threshold } from "@/lib/dither";
import { useInView } from "./use-visibility";

interface RuleProps {
  cell?: number;
  className?: string;
  /** Where the line is solid: centre fades both ways, start fades right. */
  from?: "center" | "start";
  rows?: number;
}

/**
 * A divider that dissolves into dither instead of a gradient. It draws itself
 * outward from its solid end the first time it scrolls into view.
 */
export const DitherRule = ({
  className,
  cell = 2,
  rows = 1,
  from = "center",
}: RuleProps) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!(canvas && ctx && inView)) {
      return;
    }
    const cw = Math.ceil(canvas.clientWidth / cell);
    canvas.width = cw;
    canvas.height = rows;
    const img = new ImageData(cw, rows);
    const startTime = performance.now();
    const duration = prefersReducedMotion() ? 0 : 900;
    let id = 0;
    // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: one inlined per-cell loop; splitting it costs a call per cell per frame.
    const draw = (now: number) => {
      const k = duration ? Math.min(1, (now - startTime) / duration) : 1;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cw; x++) {
          const u = from === "center" ? Math.abs(x / cw - 0.5) * 2 : x / cw;
          const tone = (1 - u) ** 1.3 * (k * 2 - u) * 1.2;
          const o = (y * cw + x) * 4;
          img.data[o] = 212;
          img.data[o + 1] = 212;
          img.data[o + 2] = 216;
          img.data[o + 3] = threshold(x, y) < tone ? 200 : 0;
        }
      }
      ctx.putImageData(img, 0, 0);
      if (k < 1) {
        id = requestAnimationFrame(draw);
      }
    };
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [inView, cell, rows, from]);

  return (
    <canvas
      className={clsx("pixelated block w-full", className)}
      ref={ref}
      style={{ height: rows * cell }}
    />
  );
};

interface BarProps {
  className?: string;
  /** 0..1 */
  value: number;
}

/**
 * Progress bar with a dithered leading edge: solid behind, scattered cells
 * where it is still "arriving".
 */
export const DitherBar = ({ value, className }: BarProps) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!(canvas && ctx)) {
      return;
    }
    const cell = 2;
    const cw = Math.max(1, Math.ceil(canvas.clientWidth / cell));
    const rows = 2;
    canvas.width = cw;
    canvas.height = rows;
    const img = new ImageData(cw, rows);
    const head = value * cw;
    const tail = 14;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cw; x++) {
        const o = (y * cw + x) * 4;
        const solid = value >= 1 || x < head - tail;
        const fringe = 1 - (x - (head - tail)) / tail;
        const on = solid || (value < 1 && threshold(x, y) < fringe);
        img.data[o] = 228;
        img.data[o + 1] = 228;
        img.data[o + 2] = 231;
        img.data[o + 3] = on ? 255 : 38;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [value]);

  return (
    <canvas
      className={clsx("pixelated block h-1 w-full", className)}
      ref={ref}
    />
  );
};
