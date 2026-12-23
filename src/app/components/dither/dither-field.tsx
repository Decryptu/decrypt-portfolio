"use client";

import { useEffect, useRef } from "react";
import {
  FIELD_ALPHA,
  FIELD_RGB,
  prefersReducedMotion,
  threshold,
} from "@/lib/dither";

const CELL = 5;
const INTENSITY = 0.16;
const LIGHT_RADIUS = 240;
// The drift is slow and the cells are big: 30 fps looks the same as 120. The
// 4ms of slack absorbs vsync jitter.
const FRAME_MS = 1000 / 30 - 4;

// Article bodies are opaque: nothing to draw while one fills the viewport.
const isCovered = () => {
  const rect = document
    .querySelector("[data-covers-field]")
    ?.getBoundingClientRect();
  return rect ? rect.top <= 0 && rect.bottom >= window.innerHeight : false;
};

/**
 * The site-wide 1-bit backdrop: slow interference waves plus a light that
 * follows the pointer, thresholded through an 8x8 Bayer matrix.
 *
 * It is one fixed, viewport-sized canvas mounted in the root layout, so it
 * has no section edges, keeps tracking the pointer while the page scrolls,
 * and survives client-side navigation. The waves drift with scroll so the
 * texture still feels attached to the page. Opaque surfaces (article body,
 * cards) simply cover it.
 *
 * With reduced motion the waves stand still, and it only redraws on scroll,
 * resize or pointer move.
 */
export const DitherField = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!(canvas && ctx)) {
      return;
    }
    const reduced = prefersReducedMotion();
    const pointer = { tx: -1e4, ty: -1e4, x: -1e4, y: -1e4 };
    let cw = 0;
    let ch = 0;
    let img = new ImageData(1, 1);
    let id = 0;
    let last = Number.NEGATIVE_INFINITY;

    const resize = () => {
      cw = Math.max(1, Math.ceil(window.innerWidth / CELL));
      ch = Math.max(1, Math.ceil(window.innerHeight / CELL));
      canvas.width = cw;
      canvas.height = ch;
      img = new ImageData(cw, ch);
      // Resizing clears the canvas: draw on the very next frame.
      last = Number.NEGATIVE_INFINITY;
    };

    const onMove = (event: PointerEvent) => {
      pointer.tx = event.clientX / CELL;
      pointer.ty = event.clientY / CELL;
    };
    const onLeave = () => {
      pointer.tx = -1e4;
      pointer.ty = -1e4;
    };

    // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: one inlined per-cell loop; splitting it costs a call per cell per frame.
    const frame = (time: number) => {
      id = reduced ? 0 : requestAnimationFrame(frame);
      const elapsed = time - last;
      if ((!reduced && elapsed < FRAME_MS) || isCovered()) {
        return;
      }
      last = time;
      if (reduced || pointer.x < -1e3) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      } else {
        // Same easing speed whatever the frame rate.
        const ease = 1 - 0.88 ** (Math.min(elapsed, 100) / (1000 / 60));
        pointer.x += (pointer.tx - pointer.x) * ease;
        pointer.y += (pointer.ty - pointer.y) * ease;
      }
      const t = reduced ? 0 : time / 1000;
      // Scroll drift at half speed: parallax, never a seam.
      const scroll = window.scrollY / CELL / 2;
      const r = LIGHT_RADIUS / CELL;
      // Narrow screens put body text over most of the field: keep it quieter.
      const strength = cw * CELL < 640 ? INTENSITY * 0.6 : INTENSITY;
      const data = img.data;
      const [cr, cg, cb] = FIELD_RGB;
      for (let y = 0; y < ch; y++) {
        const py = y + scroll;
        const wy = Math.sin(py * 0.045 - t * 0.35);
        for (let x = 0; x < cw; x++) {
          const wave =
            0.5 +
            0.25 * Math.sin(x * 0.03 + t * 0.4 + wy * 1.6) +
            0.25 * Math.cos((x + py) * 0.021 - t * 0.25);
          let v = wave * wave * strength;
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = (dx * dx + dy * dy) / (r * r);
          if (d2 < 1) {
            const f = 1 - Math.sqrt(d2);
            v += f * f * 0.4;
          }
          const i = (y * cw + x) * 4;
          if (threshold(x, y) < v) {
            data[i] = cr;
            data[i + 1] = cg;
            data[i + 2] = cb;
            data[i + 3] = FIELD_ALPHA;
          } else {
            data[i + 3] = 0;
          }
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const redraw = () => {
      if (reduced && !id) {
        id = requestAnimationFrame(frame);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", redraw);
    window.addEventListener("scroll", redraw, { passive: true });
    window.addEventListener("pointermove", redraw, { passive: true });
    document.documentElement.addEventListener("pointerleave", redraw);
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", redraw);
      window.removeEventListener("scroll", redraw);
      window.removeEventListener("pointermove", redraw);
      document.documentElement.removeEventListener("pointerleave", redraw);
    };
  }, []);

  return (
    <canvas
      className="pixelated animate-fade-in pointer-events-none fixed inset-0 z-0 h-full w-full"
      ref={canvasRef}
    />
  );
};

export default DitherField;
