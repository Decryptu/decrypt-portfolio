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
  /** Largest font size in px; it shrinks to fit the container. */
  maxFontSize?: number;
  text: string;
}

interface Raster {
  cell: number;
  ch: number;
  coverage: Float32Array;
  cw: number;
}

const INTRO_MS = 1600;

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

    const build = async () => {
      const family = getComputedStyle(document.documentElement)
        .getPropertyValue(fontVar)
        .trim();
      const width = wrap.clientWidth;
      // Fit the word to the container, then pick a cell size that keeps
      // roughly 40 cells of cap height: chunky but still legible.
      const probe = document.createElement("canvas").getContext("2d");
      if (!probe) {
        return;
      }
      await document.fonts.load(`${fontWeight} 100px ${family}`);
      if (cancelled) {
        return;
      }
      probe.font = `${fontWeight} 100px ${family}`;
      const at100 = probe.measureText(text).width;
      const fontSize = Math.min(maxFontSize, (width * 0.92 * 100) / at100);
      const cell = Math.max(2, Math.round(fontSize / 40));
      const h = Math.ceil(fontSize * 1.1);
      const cw = Math.ceil(width / cell);
      const ch = Math.ceil(h / cell);

      // The wrapper can measure 0 wide (hidden tab, mid-navigation, first
      // layout pass); a 0-sized canvas makes getImageData throw.
      if (!(cw > 0 && ch > 0 && Number.isFinite(fontSize))) {
        return;
      }
      const off = document.createElement("canvas");
      off.width = cw;
      off.height = ch;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) {
        return;
      }
      octx.fillStyle = "#fff";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.font = `${fontWeight} ${fontSize / cell}px ${family}`;
      octx.fillText(text, cw / 2, ch / 2 + ch * 0.04);
      const src = octx.getImageData(0, 0, cw, ch).data;
      const coverage = new Float32Array(cw * ch);
      for (let i = 0; i < coverage.length; i++) {
        coverage[i] = src[i * 4 + 3] / 255;
      }
      raster.current = { cell, ch, coverage, cw };
      image.current = new ImageData(cw, ch);
      canvas.width = cw;
      canvas.height = ch;
      canvas.style.width = `${cw * cell}px`;
      canvas.style.height = `${ch * cell}px`;
      setHeight(ch * cell);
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
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelled = true;
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [fontVar, fontWeight, maxFontSize, text]);

  // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: one inlined per-cell loop; splitting it costs a call per cell per frame.
  const frame = useCallback((time: number) => {
    const r = raster.current;
    const img = image.current;
    const ctx = canvasRef.current?.getContext("2d");
    if (!(r && img && ctx) || img.width !== r.cw) {
      return;
    }
    const { cw, ch, coverage, cell } = r;
    const p = pointer.current;
    if (p.x < -1e3) {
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
            data[o] = 250;
            data[o + 1] = 250;
            data[o + 2] = 250;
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
