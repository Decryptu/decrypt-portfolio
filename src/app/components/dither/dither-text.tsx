"use client";

import clsx from "clsx";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FIELD_ALPHA,
  FIELD_RGB,
  prefersReducedMotion,
  threshold,
} from "@/lib/dither";
import { useFrameLoop, useInView } from "./use-visibility";

interface Props {
  className?: string;
  /** CSS variable holding the font family, e.g. "--font-calsans". */
  fontVar: string;
  fontWeight?: number;
  /** Gap between the icon and text, as a fraction of fontSize. */
  iconGap?: number;
  /** Height of the icon relative to fontSize. */
  iconScale?: number;
  /** Optional transparent PNG rendered inline to the left of the text. */
  iconSrc?: string;
  /** Largest font size in px; it shrinks to fit the container. */
  maxFontSize?: number;
  text: string;
}

interface Raster {
  cell: number;
  ch: number;
  colors: Uint8Array;
  coverage: Float32Array;
  cw: number;
}

const INTRO_MS = 1600;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

// Rasterise an icon into the shared cell-resolution coverage + color maps.
// Dark linework drops to 0 so eyes, brows, and mouth stay crisp cutouts on the
// dark canvas, while light fills map close to 1.0 to match the dithered type.
const stampIconCoverage = (
  coverage: Float32Array,
  colors: Uint8Array,
  cw: number,
  ch: number,
  icon: HTMLImageElement,
  startX: number,
  iconW: number,
  iconH: number
) => {
  const iw = Math.max(1, Math.round(iconW));
  const ih = Math.max(1, Math.round(iconH));
  const off = document.createElement("canvas");
  off.width = iw;
  off.height = ih;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return;
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(icon, 0, 0, iw, ih);
  const src = ctx.getImageData(0, 0, iw, ih).data;
  const ox = Math.round(startX);
  const oy = Math.round((ch - ih) / 2 - ch * 0.02);

  const yStart = Math.max(0, -oy);
  const yEnd = Math.min(ih, ch - oy);
  const xStart = Math.max(0, -ox);
  const xEnd = Math.min(iw, cw - ox);

  for (let y = yStart; y < yEnd; y++) {
    const row = (oy + y) * cw + ox;
    for (let x = xStart; x < xEnd; x++) {
      const o = (y * iw + x) * 4;
      const alpha = src[o + 3] / 255;
      if (alpha <= 0) {
        continue;
      }
      const r = src[o];
      const g = src[o + 1];
      const b = src[o + 2];
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const v = Math.max(0, Math.min(1, (lum - 0.32) / 0.48));
      const c = alpha * v ** 0.75;
      const idx = row + x;
      if (c > coverage[idx]) {
        coverage[idx] = c;
        // Lift boundary pixels blended with dark outlines back to clean chroma.
        const peak = Math.max(r, g, b, 1);
        const boost = peak < 210 ? Math.min(1.5, 250 / peak) : 1;
        const ci = idx * 3;
        colors[ci] = Math.min(255, Math.round(r * boost));
        colors[ci + 1] = Math.min(255, Math.round(g * boost));
        colors[ci + 2] = Math.min(255, Math.round(b * boost));
      }
    }
  }
};

const rasterizeLockup = ({
  cw,
  ch,
  family,
  fontPx,
  fontWeight,
  icon,
  iconAspect,
  iconGap,
  iconScale,
  text,
}: {
  ch: number;
  cw: number;
  family: string;
  fontPx: number;
  fontWeight: number;
  icon: HTMLImageElement | null;
  iconAspect: number;
  iconGap: number;
  iconScale: number;
  text: string;
}): { colors: Uint8Array; coverage: Float32Array } | null => {
  const off = document.createElement("canvas");
  off.width = cw;
  off.height = ch;
  const octx = off.getContext("2d", { willReadFrequently: true });
  if (!octx) {
    return null;
  }
  octx.fillStyle = "#fff";
  octx.textBaseline = "middle";
  octx.font = `${fontWeight} ${fontPx}px ${family}`;

  let iconW = 0;
  let iconH = 0;
  let startX = 0;
  if (icon && iconAspect > 0) {
    iconH = fontPx * iconScale;
    iconW = iconH * iconAspect;
    const gap = fontPx * iconGap;
    const textW = octx.measureText(text).width;
    startX = (cw - (iconW + gap + textW)) / 2;
    octx.textAlign = "left";
    octx.fillText(text, startX + iconW + gap, ch / 2 + ch * 0.04);
  } else {
    octx.textAlign = "center";
    octx.fillText(text, cw / 2, ch / 2 + ch * 0.04);
  }

  const src = octx.getImageData(0, 0, cw, ch).data;
  const coverage = new Float32Array(cw * ch);
  const colors = new Uint8Array(cw * ch * 3);
  colors.fill(250);
  for (let i = 0; i < coverage.length; i++) {
    coverage[i] = src[i * 4 + 3] / 255;
  }
  if (icon && iconAspect > 0) {
    stampIconCoverage(coverage, colors, cw, ch, icon, startX, iconW, iconH);
  }
  return { colors, coverage };
};

const getIconAspect = (icon: HTMLImageElement | null) =>
  icon && icon.naturalHeight > 0 ? icon.naturalWidth / icon.naturalHeight : 0;

const measureLayout = ({
  family,
  fontWeight,
  iconAspect,
  iconGap,
  iconScale,
  maxFontSize,
  text,
  width,
}: {
  family: string;
  fontWeight: number;
  iconAspect: number;
  iconGap: number;
  iconScale: number;
  maxFontSize: number;
  text: string;
  width: number;
}) => {
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) {
    return null;
  }
  probe.font = `${fontWeight} 100px ${family}`;
  const extraAt100 =
    iconAspect > 0 ? 100 * (iconScale * iconAspect + iconGap) : 0;
  const totalAt100 = probe.measureText(text).width + extraAt100;
  const fontSize = Math.min(maxFontSize, (width * 0.92 * 100) / totalAt100);
  const cell = Math.max(2, Math.round(fontSize / 40));
  const cw = Math.ceil(width / cell);
  const ch = Math.ceil(Math.ceil(fontSize * 1.1) / cell);
  if (!(cw > 0 && ch > 0 && Number.isFinite(fontSize))) {
    return null;
  }
  return { cell, ch, cw, fontSize };
};

/**
 * Display type rendered as a live 1-bit bitmap. The glyphs are rasterised
 * once into a coverage map at cell resolution; every frame then thresholds
 * coverage x lighting through the Bayer matrix, so anti-aliased edges become
 * dither and the pointer acts as a light source.
 */
export const DitherText = ({
  text,
  fontVar,
  fontWeight = 600,
  iconSrc,
  iconScale = 0.86,
  iconGap = 0.22,
  maxFontSize = 168,
  className,
}: Props) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const raster = useRef<Raster | null>(null);
  const image = useRef<ImageData | null>(null);
  const pointer = useRef({ tx: -1e4, ty: -1e4, x: -1e4, y: -1e4 });
  const start = useRef(0);
  const reduced = useRef(false);
  // With reduced motion the type stands still: redraw only when this is set.
  const dirty = useRef(true);
  const [height, setHeight] = useState(maxFontSize * 1.1);
  const inView = useInView(wrapRef);

  useEffect(() => {
    reduced.current = prefersReducedMotion();
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!(wrap && canvas)) {
      return;
    }
    let cancelled = false;
    const iconPromise = iconSrc
      ? loadImage(iconSrc).catch(() => null)
      : Promise.resolve(null);

    const build = async () => {
      const family = getComputedStyle(document.documentElement)
        .getPropertyValue(fontVar)
        .trim();
      const [, icon] = await Promise.all([
        document.fonts.load(`${fontWeight} 100px ${family}`),
        iconPromise,
      ]);
      if (cancelled) {
        return;
      }
      const iconAspect = getIconAspect(icon);
      const layout = measureLayout({
        family,
        fontWeight,
        iconAspect,
        iconGap,
        iconScale,
        maxFontSize,
        text,
        width: wrap.clientWidth,
      });
      if (!layout) {
        return;
      }
      const { cell, ch, cw, fontSize } = layout;
      const lockup = rasterizeLockup({
        ch,
        cw,
        family,
        fontPx: fontSize / cell,
        fontWeight,
        icon,
        iconAspect,
        iconGap,
        iconScale,
        text,
      });
      if (!lockup) {
        return;
      }
      raster.current = {
        cell,
        ch,
        colors: lockup.colors,
        coverage: lockup.coverage,
        cw,
      };
      image.current = new ImageData(cw, ch);
      canvas.width = cw;
      canvas.height = ch;
      canvas.style.width = `${cw * cell}px`;
      canvas.style.height = `${ch * cell}px`;
      setHeight(ch * cell);
      dirty.current = true;
      if (!start.current) {
        start.current = performance.now();
      }
    };

    build();
    const observer = new ResizeObserver(() => build());
    observer.observe(wrap);

    const onMove = (event: PointerEvent) => {
      const r = raster.current;
      if (!r) {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      pointer.current.tx = (event.clientX - rect.left) / r.cell;
      pointer.current.ty = (event.clientY - rect.top) / r.cell;
      dirty.current = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelled = true;
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [fontVar, fontWeight, iconGap, iconScale, iconSrc, maxFontSize, text]);

  // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: one inlined per-cell loop; splitting it costs a call per cell per frame.
  const frame = useCallback((time: number) => {
    const r = raster.current;
    const img = image.current;
    const ctx = canvasRef.current?.getContext("2d");
    if (!(r && img && ctx) || img.width !== r.cw) {
      return;
    }
    if (reduced.current && !dirty.current) {
      return;
    }
    dirty.current = false;
    const { cw, ch, colors, coverage, cell } = r;
    const p = pointer.current;
    if (reduced.current || p.x < -1e3) {
      p.x = p.tx;
      p.y = p.ty;
    } else {
      p.x += (p.tx - p.x) * 0.1;
      p.y += (p.ty - p.y) * 0.1;
    }
    const t = reduced.current ? 10 : (time - start.current) / 1000;
    const intro = reduced.current
      ? 1
      : Math.min(1, (time - start.current) / INTRO_MS);
    const lightR = 220 / cell;
    const data = img.data;

    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const i = y * cw + x;
        const o = i * 4;
        const th = threshold(x, y);
        // Left-to-right arrival with a dithered leading edge.
        const arrive = (x / cw) * 0.7 + th * 0.3;
        if (arrive > intro * 1.05) {
          data[o + 3] = 0;
          continue;
        }
        const dx = x - p.x;
        const dy = (y - p.y) * 1.2;
        const d = Math.sqrt(dx * dx + dy * dy) / lightR;
        const light = d < 1 ? (1 - d) * (1 - d) : 0;
        const c = coverage[i];
        if (c > 0) {
          // Lit from above, a slow sheen sweeping across, brighter under the
          // pointer, and darker on the near edge of the arrival wave.
          const sheen = 0.12 * Math.sin(x * 0.09 - t * 1.4 + y * 0.05);
          const edge = Math.min(1, (intro * 1.05 - arrive) * 6);
          const tone =
            c * (1.08 - (y / ch) * 0.62 + sheen + light * 0.5) * edge;
          if (th < tone) {
            const ci = i * 3;
            data[o] = colors[ci];
            data[o + 1] = colors[ci + 1];
            data[o + 2] = colors[ci + 2];
            data[o + 3] = 255;
            continue;
          }
        }
        if (light * 0.22 > th) {
          data[o] = FIELD_RGB[0];
          data[o + 1] = FIELD_RGB[1];
          data[o + 2] = FIELD_RGB[2];
          data[o + 3] = FIELD_ALPHA;
        } else {
          data[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }, []);

  useFrameLoop(inView, frame);

  return (
    <div
      className={clsx("relative w-full", className)}
      ref={wrapRef}
      style={{ height }}
    >
      <span className="sr-only">{text}</span>
      <canvas
        className="pixelated absolute top-0 left-1/2 -translate-x-1/2"
        ref={canvasRef}
      />
    </div>
  );
};

export default DitherText;
