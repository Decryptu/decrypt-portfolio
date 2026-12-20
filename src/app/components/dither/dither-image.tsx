"use client";

import clsx from "clsx";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Rgb } from "@/lib/dither";
import {
  ditherBuffer,
  INK_LIGHT,
  optimizedSrc,
  PAPER_LIGHT,
  prefersReducedMotion,
} from "@/lib/dither";
import { useInView } from "./use-visibility";

interface Step {
  bg?: Rgb;
  cell: number;
  density?: number;
  ink?: Rgb;
  levels: number;
  mono: boolean;
  paper?: Rgb;
}

// The resolve sequence: sparse 1-bit blocks, denser and finer 1-bit, a few
// grey tones, then colour with more levels each step, then the real image.
const STEPS: Step[] = [
  { cell: 24, density: 0.18, levels: 2, mono: true },
  { cell: 24, density: 0.45, levels: 2, mono: true },
  { cell: 16, density: 0.8, levels: 2, mono: true },
  { cell: 12, levels: 2, mono: true },
  { cell: 8, levels: 3, mono: true },
  { cell: 6, levels: 4, mono: true },
  { cell: 6, levels: 2, mono: false },
  { cell: 4, levels: 3, mono: false },
  { cell: 3, levels: 4, mono: false },
  { cell: 2, levels: 6, mono: false },
];
type Fit = "cover" | "fill" | "contain";
/** `crop` is `cover` without the fallback to `contain` for odd ratios. */
type RequestedFit = Fit | "crop";

interface Framing {
  fit: Fit;
  /** Maximum size in CSS pixels for a low-resolution source. */
  maxSize?: { width: number; height: number };
  /** Inset on each side, relative to the corresponding box dimension. */
  pad: number;
  /** Tiny sources (pixel art, app icons) are scaled without smoothing. */
  pixelated: boolean;
}

// A logo or app icon in a 16:10 box would lose its edges to `cover`, and a
// 128px sprite would be blown up to mush, so those get centred and padded.
const chooseFit = (
  img: HTMLImageElement,
  boxRatio: number,
  requested: RequestedFit
): Framing => {
  const w = img.naturalWidth;
  const ratio = w / img.naturalHeight;
  if (requested === "fill") {
    return { fit: "fill", pad: 0, pixelated: false };
  }
  const tiny = w <= 320;
  const mismatched =
    requested !== "crop" && (ratio < boxRatio * 0.75 || ratio > boxRatio * 1.6);
  if (tiny || mismatched || requested === "contain") {
    return {
      fit: "contain",
      maxSize: tiny ? { width: w, height: img.naturalHeight } : undefined,
      pad: tiny ? 0.2 : 0.08,
      pixelated: w <= 160,
    };
  }
  return { fit: "cover", pad: 0, pixelated: false };
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

// Draw `img` into a canvas of cw x ch, framed like the final <img>.
const drawSource = (
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number,
  ch: number,
  framing: Framing,
  position: number,
  cell: number
) => {
  ctx.imageSmoothingEnabled = !framing.pixelated;
  ctx.imageSmoothingQuality = "high";
  if (framing.fit === "fill") {
    ctx.drawImage(img, 0, 0, cw, ch);
    return;
  }
  if (framing.fit === "contain") {
    ctx.fillStyle = "#09090b";
    ctx.fillRect(0, 0, cw, ch);
    const available = 1 - framing.pad * 2;
    const scale = Math.min(
      (cw * available) / img.naturalWidth,
      (ch * available) / img.naturalHeight,
      framing.maxSize ? 1 / cell : Number.POSITIVE_INFINITY
    );
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    return;
  }
  const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
  const sw = cw / scale;
  const sh = ch / scale;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) * position;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
};

const renderStep = (
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  width: number,
  height: number,
  step: Step,
  framing: Framing,
  position: number
) => {
  const cw = Math.max(1, Math.ceil(width / step.cell));
  const ch = Math.max(1, Math.ceil(height / step.cell));
  canvas.width = cw;
  canvas.height = ch;
  // Cells stay square: the canvas may overhang the box by under one cell.
  canvas.style.width = `${cw * step.cell}px`;
  canvas.style.height = `${ch * step.cell}px`;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return;
  }
  drawSource(ctx, img, cw, ch, framing, position, step.cell);
  const data = ctx.getImageData(0, 0, cw, ch);
  ditherBuffer(data.data, cw, ch, step);
  ctx.putImageData(data, 0, 0);
};

// On light pages, mono steps print dark ink on light paper instead.
const lightScheme = (adaptive: boolean) =>
  adaptive && !window.matchMedia("(prefers-color-scheme: dark)").matches;
const themed = (step: Step, light: boolean): Step =>
  light
    ? { ...step, bg: PAPER_LIGHT, ink: PAPER_LIGHT, paper: INK_LIGHT }
    : step;

interface Props {
  /** Follow prefers-color-scheme (for the light/dark article body). */
  adaptive?: boolean;
  alt: string;
  className?: string;
  /** Image box styling (aspect ratio, rounding) for the `cover` fit. */
  fit?: RequestedFit;
  height?: number;
  imgClassName?: string;
  onProgress?: (progress: number) => void;
  /** Vertical crop anchor for `cover`, 0 = top, 0.5 = centre, 1 = bottom. */
  position?: number;
  priority?: boolean;
  /** Re-run the resolve when this changes (e.g. hover). */
  replayKey?: number;
  sizes?: string;
  src: string;
  /** Milliseconds per resolve step. */
  stepMs?: number;
  width?: number;
}

export const DitherImage = ({
  adaptive = false,
  src,
  alt,
  className,
  imgClassName,
  fit = "cover",
  onProgress,
  position = 0.5,
  priority = false,
  replayKey = 0,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  stepMs = 47.5,
  width = 1600,
  height = 1000,
}: Props) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [framing, setFraming] = useState<Framing>({
    fit: fit === "crop" ? "cover" : fit,
    pad: 0,
    pixelated: false,
  });
  const [resolved, setResolved] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const inView = useInView(boxRef, { once: true, rootMargin: "-10% 0px" });
  const progressRef = useRef(onProgress);
  progressRef.current = onProgress;

  // In `fill` mode the box takes the image's own aspect ratio, which is only
  // known once it has loaded.
  const ready = inView && (fit !== "fill" || imgLoaded);

  // biome-ignore lint/correctness/useExhaustiveDependencies: replayKey is a trigger.
  useEffect(() => {
    if (!ready) {
      return;
    }
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!(box && canvas)) {
      return;
    }
    const reducedMotion = prefersReducedMotion();
    if (reducedMotion && fit === "fill") {
      setResolved(true);
      progressRef.current?.(1);
      return;
    }
    let cancelled = false;
    let timer = 0;
    setResolved(false);
    const run = async () => {
      let img: HTMLImageElement;
      try {
        img = await loadImage(optimizedSrc(src));
      } catch {
        if (!cancelled) {
          setResolved(true);
          progressRef.current?.(1);
        }
        return;
      }
      if (cancelled) {
        return;
      }
      const rect = box.getBoundingClientRect();
      const frame = chooseFit(img, rect.width / Math.max(1, rect.height), fit);
      setFraming(frame);
      if (reducedMotion) {
        setResolved(true);
        progressRef.current?.(1);
        return;
      }
      const light = lightScheme(adaptive);
      let i = 0;
      const next = () => {
        if (cancelled) {
          return;
        }
        const { width: w, height: h } = box.getBoundingClientRect();
        if (i < STEPS.length) {
          renderStep(
            canvas,
            img,
            w,
            h,
            themed(STEPS[i], light),
            frame,
            position
          );
          i++;
          progressRef.current?.(i / (STEPS.length + 1));
          // Ease out: the coarse steps linger, the fine ones fly by.
          timer = window.setTimeout(next, stepMs * (1.25 - i / STEPS.length));
        } else {
          setResolved(true);
          progressRef.current?.(1);
        }
      };
      next();
    };
    run();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [ready, src, fit, position, stepMs, replayKey, adaptive]);

  const showImage = resolved && imgLoaded;
  const containedSize = `${100 - framing.pad * 200}%`;

  let imageStyle: React.CSSProperties | undefined;
  if (framing.fit === "contain") {
    imageStyle = {
      height: containedSize,
      maxHeight: framing.maxSize?.height,
      maxWidth: framing.maxSize?.width,
      width: containedSize,
    };
  } else if (fit === "cover" || fit === "crop") {
    imageStyle = { objectPosition: `50% ${position * 100}%` };
  }

  return (
    <div
      className={clsx(
        "relative overflow-hidden",
        adaptive ? "bg-zinc-100 dark:bg-zinc-950" : "bg-zinc-950",
        className
      )}
      ref={boxRef}
    >
      <Image
        alt={alt}
        className={clsx(
          fit === "fill" && "block h-auto w-full",
          framing.fit === "cover" &&
            "absolute inset-0 h-full w-full object-cover",
          framing.fit === "contain" && "absolute inset-0 m-auto object-contain",
          framing.pixelated && "pixelated",
          "transition-opacity duration-150",
          showImage ? "opacity-100" : "opacity-0",
          imgClassName
        )}
        height={height}
        onLoad={() => setImgLoaded(true)}
        priority={priority}
        sizes={sizes}
        src={src}
        style={imageStyle}
        width={width}
      />
      <canvas
        className={clsx(
          "pixelated pointer-events-none absolute top-0 left-0",
          showImage ? "opacity-0" : "opacity-100"
        )}
        ref={canvasRef}
        style={{ transition: "opacity 80ms steps(4)" }}
      />
    </div>
  );
};

export default DitherImage;
