"use client";

import clsx from "clsx";
import Link from "next/link";
import { useState } from "react";
import { sortTags } from "@/lib/tags";
import IconMapper from "../icons/icon-mapper";
import { PixelIcon } from "../icons/pixel-icon";
import { Card } from "./card";
import { DitherImage } from "./dither/dither-image";
import { DitherBar } from "./dither/dither-rule";
import { ViewCount } from "./view-count";

export interface WorkCardProject {
  cover?: string;
  date?: string;
  description: string;
  icon?: string;
  slugAsParams: string;
  tags?: string[];
  title: string;
}

interface Props {
  className?: string;
  project: WorkCardProject;
  showTags?: boolean;
  variant?: "feature" | "default" | "compact" | "tall";
}

const fileName = (src?: string) => src?.split("/").pop() ?? "untitled.webp";

type Variant = NonNullable<Props["variant"]>;

const compactSizes = "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw";

// Per-variant classes.
const styles: Record<
  Variant,
  {
    article: string;
    cover: string;
    description: string;
    iconSize: number;
    fit?: "crop";
    frame?: string;
    media?: string;
    readMore?: string;
    sizes: string;
    title: string;
  }
> = {
  compact: {
    article: "p-4 pt-3",
    cover: "aspect-[16/10]",
    description: "text-sm leading-6 line-clamp-2",
    iconSize: 20,
    sizes: compactSizes,
    title: "text-lg",
  },
  default: {
    article: "p-4 pt-4 md:p-5",
    cover: "aspect-[16/10]",
    description: "text-sm leading-6",
    iconSize: 20,
    sizes: compactSizes,
    title: "text-xl lg:text-2xl",
  },
  feature: {
    article: "p-4 pt-4 md:p-5",
    cover: "aspect-[16/11]",
    description: "leading-7",
    iconSize: 24,
    readMore: "flex",
    sizes: "(min-width: 1024px) 60vw, 100vw",
    title: "text-3xl sm:text-4xl",
  },
  // Spans two grid rows: the cover grows to fill the extra height, so the
  // card lines up with the two rows of compact cards beside it.
  tall: {
    article: "p-4 pt-3 lg:flex-none",
    cover: "aspect-[16/10] lg:aspect-auto lg:min-h-0 lg:flex-1",
    description: "text-sm leading-6 line-clamp-2 lg:line-clamp-4",
    fit: "crop",
    frame: "lg:flex lg:min-h-0 lg:flex-1 lg:flex-col",
    iconSize: 20,
    media: "lg:flex lg:min-h-0 lg:flex-1 lg:flex-col",
    readMore: "hidden lg:flex",
    sizes: compactSizes,
    title: "text-lg",
  },
};

/**
 * A project as a file being "received": the cover resolves through the
 * dither steps while the meta row counts up, then settles into the date and
 * view count once it is complete.
 */
export const WorkCard = ({
  project,
  variant = "default",
  showTags = false,
  className,
}: Props) => {
  const [progress, setProgress] = useState(0);
  const done = progress >= 1;
  const year = project.date ? new Date(project.date).getFullYear() : null;
  const style = styles[variant];

  return (
    <Card className={clsx("h-full", className)}>
      <Link
        className="@container flex h-full flex-col focus-visible:outline-none"
        href={`/projects/${project.slugAsParams}`}
      >
        <div className={style.media}>
          {project.cover ? (
            <div className={clsx("p-2 pb-0", style.frame)}>
              <DitherImage
                alt={project.title}
                className={clsx(
                  "rounded-lg border border-zinc-800/80",
                  style.cover
                )}
                fit={style.fit}
                onProgress={setProgress}
                sizes={style.sizes}
                src={project.cover}
              />
            </div>
          ) : null}

          <div className="px-4 pt-3">
            <div className="flex items-center justify-between gap-3 font-mono text-[11px] text-zinc-500">
              <span className="hidden truncate text-zinc-400 @[16rem]:block">
                {fileName(project.cover)}
              </span>
              <span className="ml-auto flex shrink-0 items-center gap-1.5 tabular-nums">
                {done ? (
                  <>
                    <PixelIcon
                      className="text-zinc-300"
                      name="check"
                      size={12}
                    />
                    {year ?? "soon"}
                    <span className="text-zinc-700">·</span>
                    <PixelIcon name="eye" size={12} />
                    <ViewCount slug={project.slugAsParams} type="projects" />
                  </>
                ) : (
                  <>resolving {Math.round(progress * 100)}%</>
                )}
              </span>
            </div>
            <DitherBar className="mt-2" value={progress} />
          </div>
        </div>

        <article className={clsx("flex flex-1 flex-col", style.article)}>
          <div className="flex items-center gap-2.5">
            {project.icon ? (
              <IconMapper
                className="shrink-0 text-zinc-300"
                name={project.icon}
                size={style.iconSize}
              />
            ) : null}
            <h3
              className={clsx(
                "font-display text-zinc-100 transition-colors group-hover:text-white",
                style.title
              )}
            >
              {project.title}
            </h3>
          </div>
          <p
            className={clsx(
              "mt-3 text-zinc-400 transition-colors group-hover:text-zinc-300",
              style.description
            )}
          >
            {project.description}
          </p>
          {showTags && project.tags?.length ? (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {sortTags(project.tags).map((tag) => (
                <span
                  className="rounded-sm border border-zinc-800 bg-zinc-900/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400"
                  key={tag}
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
          {style.readMore ? (
            <span
              className={clsx(
                "mt-auto items-center gap-2 pt-6 text-sm text-zinc-300 group-hover:text-white",
                style.readMore
              )}
            >
              Read the case study
              <PixelIcon
                className="transition-transform group-hover:translate-x-1"
                name="arrow-right"
                size={16}
              />
            </span>
          ) : null}
        </article>
      </Link>
    </Card>
  );
};

export default WorkCard;
