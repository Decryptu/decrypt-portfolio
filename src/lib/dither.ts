// Ordered (Bayer) dithering helpers shared by every dithered surface.

// 8x8 Bayer matrix, normalised to thresholds in (0, 1).
const bayer8Raw = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
  14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
  61, 29, 53, 21,
];
export const bayer8 = Float32Array.from(bayer8Raw, (v) => (v + 0.5) / 64);

// `& 7` is the cheap mod-8 wrap used in every hot loop.
export const threshold = (x: number, y: number) =>
  // biome-ignore lint/suspicious/noBitwiseOperators: intentional mod-8 wrap.
  bayer8[(y & 7) * 8 + (x & 7)];

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export interface Rgb {
  b: number;
  g: number;
  r: number;
}

// Theme inks for the dark site.
export const INK: Rgb = { b: 250, g: 250, r: 250 };
export const PAPER: Rgb = { b: 11, g: 9, r: 9 };
// Background texture cells (field, pointer light, halos): a dark grey that
// stays well under body text contrast. One value, used everywhere.
export const FIELD_RGB: [number, number, number] = [30, 30, 33];
export const FIELD_ALPHA = 255;

// Light-scheme pair for surfaces that follow prefers-color-scheme.
export const INK_LIGHT: Rgb = { b: 27, g: 24, r: 24 };
export const PAPER_LIGHT: Rgb = { b: 245, g: 244, r: 244 };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** For scrollIntoView: browsers do not apply the preference to it themselves. */
export const scrollBehavior = (): ScrollBehavior =>
  prefersReducedMotion() ? "auto" : "smooth";

/**
 * Dither an RGBA buffer in place.
 *
 * `levels` is the number of tones per channel: 2 gives 1-bit output, higher
 * values approach the source. `mono` collapses to luminance, mapping black to
 * `paper` and white to `ink`. `density` (0..1) drops pixels that have not "arrived" yet, which is
 * what makes an image build up dot by dot instead of fading in.
 */
export const ditherBuffer = (
  data: Uint8ClampedArray,
  width: number,
  height: number,
  {
    density = 1,
    levels = 2,
    mono = true,
    seed = 0,
    ink = INK,
    paper = PAPER,
    bg = paper,
  }: {
    /** Colour of cells that have not arrived yet (defaults to `paper`). */
    bg?: Rgb;
    density?: number;
    ink?: Rgb;
    levels?: number;
    mono?: boolean;
    paper?: Rgb;
    seed?: number;
  }
) => {
  const steps = Math.max(1, levels - 1);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const t = threshold(x, y);
      // A second, offset lookup decides arrival so it is not correlated with
      // the tone threshold (otherwise dark areas would always arrive last).
      const arrival = threshold(x + 3 + seed, y + 5 + seed);
      if (arrival > density) {
        data[i] = bg.r;
        data[i + 1] = bg.g;
        data[i + 2] = bg.b;
        data[i + 3] = 255;
        continue;
      }
      if (mono) {
        const lum =
          (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) /
          255;
        const q = Math.floor(lum * steps + t) / steps;
        data[i] = lerp(paper.r, ink.r, q);
        data[i + 1] = lerp(paper.g, ink.g, q);
        data[i + 2] = lerp(paper.b, ink.b, q);
      } else {
        data[i] = (Math.floor((data[i] / 255) * steps + t) / steps) * 255;
        data[i + 1] =
          (Math.floor((data[i + 1] / 255) * steps + t) / steps) * 255;
        data[i + 2] =
          (Math.floor((data[i + 2] / 255) * steps + t) / steps) * 255;
      }
      data[i + 3] = 255;
    }
  }
};

// Same-origin, resized source for canvas work, so a 2880px screenshot never
// has to be decoded just to be dithered down to 120px.
export const optimizedSrc = (src: string, width = 640) =>
  src.startsWith("/")
    ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`
    : src;
