import { Redis } from "@upstash/redis";
import { ipAddress } from "@vercel/functions";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { experiments, projects } from "#site/content";
import { shouldUseRedis } from "@/lib/redis-guard";

type ViewType = "projects" | "experiments";

// Only real pages have a counter: anything else would let a caller fill Redis
// with made-up keys.
const knownSlugs: Record<ViewType, Set<string>> = {
  experiments: new Set(experiments.map((entry) => entry.slugAsParams)),
  projects: new Set(projects.map((entry) => entry.slugAsParams)),
};

function isViewType(type: unknown): type is ViewType {
  return type === "projects" || type === "experiments";
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Check content type
    if (!request.headers.get("Content-Type")?.includes("application/json")) {
      return new NextResponse("must be json", {
        status: 400,
      });
    }

    const body = await request.json().catch(() => null);
    const slug = body?.slug;
    const type = body?.type;

    if (!isViewType(type)) {
      return new NextResponse("Type not found or invalid", { status: 400 });
    }

    if (typeof slug !== "string" || !knownSlugs[type].has(slug)) {
      return new NextResponse("Slug not found", { status: 400 });
    }

    // Locally we noop so dev pages don't try to reach Upstash.
    if (!shouldUseRedis()) {
      return NextResponse.json({ skipped: true, views: 0 }, { status: 202 });
    }

    const redis = Redis.fromEnv();
    const pageviewsKey = ["pageviews", type, slug].join(":");

    const ip = ipAddress(request);
    if (ip) {
      // Hash the IP in order to not store it directly in your db.
      const buf = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(ip)
      );
      const hash = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");

      // deduplicate the ip for each slug
      const isNew = await redis.set(
        ["deduplicate", type, hash, slug].join(":"),
        true,
        {
          ex: 24 * 60 * 60,
          nx: true,
        }
      );

      if (!isNew) {
        const views = (await redis.get<number>(pageviewsKey)) ?? 0;
        return NextResponse.json({ views }, { status: 202 });
      }
    }

    const views = await redis.incr(pageviewsKey);

    return NextResponse.json({ views }, { status: 202 });
  } catch (error) {
    console.error("Error in incr API:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// Handle other methods
export function GET() {
  return new NextResponse("Method not allowed", { status: 405 });
}

export function PUT() {
  return new NextResponse("Method not allowed", { status: 405 });
}

export function DELETE() {
  return new NextResponse("Method not allowed", { status: 405 });
}
