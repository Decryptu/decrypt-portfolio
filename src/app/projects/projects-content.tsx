"use client";

import { useCallback, useMemo, useState } from "react";
import { DitherRule } from "../components/dither/dither-rule";
import type { WorkCardProject } from "../components/work-card";
import { WorkCard } from "../components/work-card";
import { TagFilter } from "./tag-filter";

interface Props {
  allTags: string[];
  featured: WorkCardProject;
  sorted: WorkCardProject[];
  top2: WorkCardProject;
  top3: WorkCardProject;
}

const Divider = ({ label, count }: { count: number; label: string }) => (
  <div className="flex w-full items-center gap-4">
    <span className="flex shrink-0 items-baseline gap-2 font-mono text-[11px] text-zinc-500">
      {label}
      <span className="text-zinc-700 tabular-nums">
        {String(count).padStart(2, "0")}
      </span>
    </span>
    <DitherRule className="flex-1" from="start" />
  </div>
);

export const ProjectsContent: React.FC<Props> = ({
  featured,
  top2,
  top3,
  sorted,
  allTags,
}) => {
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const isVisible = useCallback(
    (project: WorkCardProject) =>
      activeTag === null || (project.tags?.includes(activeTag) ?? false),
    [activeTag]
  );

  const filteredSorted = useMemo(
    () => sorted.filter(isVisible),
    [sorted, isVisible]
  );
  const highlighted = [featured, top2, top3].filter(isVisible);
  const [lead, ...side] = highlighted;
  const leadIsFeatured = lead === featured;

  return (
    <>
      <div className="mx-auto max-w-2xl lg:mx-0">
        <h1 className="font-display text-4xl tracking-tight text-zinc-100 sm:text-5xl">
          Projects
        </h1>
        <p className="mt-4 leading-7 text-zinc-400">
          Products I scoped, built and keep running, for clients and for myself.
          Most of the work is behind the screenshots: APIs, auth, servers, data
          pipelines and monitoring. Further down is the brand and interface
          design work I started with.
        </p>
        <div className="mt-6">
          <TagFilter
            activeTag={activeTag}
            onTagChange={setActiveTag}
            tags={allTags}
          />
        </div>
      </div>

      {lead ? (
        <>
          <Divider count={highlighted.length} label="Featured" />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            <WorkCard
              className={side.length ? "lg:col-span-3" : "lg:col-span-5"}
              project={lead}
              showTags
              variant={leadIsFeatured ? "feature" : "default"}
            />
            {side.length ? (
              <div className="grid grid-cols-1 gap-4 lg:col-span-2">
                {side.map((project) => (
                  <WorkCard
                    key={project.slugAsParams}
                    project={project}
                    showTags
                    variant="compact"
                  />
                ))}
              </div>
            ) : null}
          </div>
        </>
      ) : null}

      {filteredSorted.length > 0 && (
        <>
          <Divider count={filteredSorted.length} label="Archive" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[0, 1, 2].map((column) => (
              <div className="flex flex-col gap-4 empty:hidden" key={column}>
                {filteredSorted
                  .filter((_, index) => index % 3 === column)
                  .map((project) => (
                    <WorkCard
                      className="md:grow md:shrink-0"
                      key={project.slugAsParams}
                      project={project}
                      showTags
                    />
                  ))}
              </div>
            ))}
          </div>
        </>
      )}

      {!lead && filteredSorted.length === 0 && (
        <p className="py-12 text-center font-mono text-xs text-zinc-500">
          No projects found with this tag.
        </p>
      )}
    </>
  );
};
