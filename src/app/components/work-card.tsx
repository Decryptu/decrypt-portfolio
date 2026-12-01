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
  variant?: "feature" | "default" | "compact";
}

const fileName = (src?: string) => src?.split("/").pop() ?? "untitled.webp";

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
  const isFeature = variant === "feature";
  const isCompact = variant === "compact";

  return (
    <Card className={clsx("h-full", className)}>
      <Link
        className="@container flex h-full flex-col focus-visible:outline-none"
        href={`/projects/${project.slugAsParams}`}
      >
        {project.cover ? (
          <div className="p-2 pb-0">
            <DitherImage
              alt={project.title}
              className={clsx(
                "rounded-lg border border-zinc-800/80",
                isFeature ? "aspect-[16/11]" : "aspect-[16/10]"
              )}
              onProgress={setProgress}
              sizes={
                isFeature
                  ? "(min-width: 1024px) 60vw, 100vw"
                  : "(min-width: 1024px) 30vw, 100vw"
              }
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
                  <PixelIcon className="text-zinc-300" name="check" size={12} />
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

        <article
          className={clsx(
            "flex flex-1 flex-col",
            isCompact ? "p-4 pt-3" : "p-4 pt-4 md:p-5"
          )}
        >
          <div className="flex items-center gap-2.5">
            {project.icon ? (
              <IconMapper
                className="shrink-0 text-zinc-300"
                name={project.icon}
                size={isFeature ? 24 : 20}
              />
            ) : null}
            <h3
              className={clsx(
                "font-display text-zinc-100 transition-colors group-hover:text-white",
                isFeature && "text-3xl sm:text-4xl",
                variant === "default" && "text-xl lg:text-2xl",
                isCompact && "text-lg"
              )}
            >
              {project.title}
            </h3>
          </div>
          <p
            className={clsx(
              "mt-3 text-zinc-400 transition-colors group-hover:text-zinc-300",
              isFeature ? "leading-7" : "text-sm leading-6",
              isCompact && "line-clamp-2"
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
          {isFeature ? (
            <span className="mt-auto flex items-center gap-2 pt-6 text-sm text-zinc-300 group-hover:text-white">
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
