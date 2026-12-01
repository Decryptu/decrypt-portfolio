"use client";

import { threshold } from "@/lib/dither";

// A radial falloff, Bayer-dithered into hard square cells, as a data URL.
// Used as a CSS mask so cursor lenses and spotlights dissolve in blocks
// instead of a soft blur.
const cache = new Map<string, string>();

export const ditheredRadialMask = (radius = 160, cell = 4): string => {
  const key = `${radius}:${cell}`;
  const cached = cache.get(key);
  if (cached) {
    return cached;
  }
  const size = radius * 2;
  const cells = Math.ceil(size / cell);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return "";
  }
  ctx.fillStyle = "#000";
  const c = cells / 2;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const d = Math.hypot(x + 0.5 - c, y + 0.5 - c) / c;
      const v = (1 - d) ** 1.4 * 1.6;
      if (threshold(x, y) < v) {
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }
  }
  const url = canvas.toDataURL("image/png");
  cache.set(key, url);
  return url;
};
