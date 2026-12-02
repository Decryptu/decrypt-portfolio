import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const createConfig = async (): Promise<NextConfig> => {
  // Velite integration for Next.js 16
  // In Next.js 16, process.argv checking for 'dev' returns false
  // Use NODE_ENV instead
  const isDev = process.env.NODE_ENV === "development";
  const isBuild = process.env.NODE_ENV === "production";

  if (!process.env.VELITE_STARTED && (isDev || isBuild)) {
    process.env.VELITE_STARTED = "1";
    const { build } = await import("velite");
    await build({ clean: !isDev, watch: isDev });
  }

  return {
    experimental: {
      mdxRs: true,
    },
    // Vercel bills one transformation per unique (src, width, quality, format)
    // cache miss, so keep that matrix small and the cache long-lived.
    images: {
      // Source images are already webp; one output format only.
      formats: ["image/webp"],
      // Local images are fingerprinted by path and rarely change: cache 31 days
      // instead of the 4h default so transforms aren't re-billed on expiry.
      minimumCacheTTL: 2_678_400,
      // Default is 8 device + 7 image widths (15 variants per image).
      // 640 must stay: lib/dither.ts requests it for the canvas source.
      deviceSizes: [640, 1080, 1920],
      imageSizes: [32, 64, 256],
      qualities: [75],
    },
    pageExtensions: ["js", "jsx", "ts", "tsx", "md", "mdx"],
    redirects: async () => [
      {
        destination: "/projects/quota-bar",
        permanent: true,
        source: "/projects/claudemeter",
      },
      {
        destination: "/projects/pokerecomp",
        permanent: true,
        source: "/projects/gen2recomp",
      },
    ],
    turbopack: {
      root: __dirname,
    },
  };
};

export default createConfig;
