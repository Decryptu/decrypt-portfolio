import Link from "next/link";
import { useMemo } from "react";
import type { experiments } from "#site/content";
import { ViewCount } from "../components/view-count";
import IconMapper from "../icons/icon-mapper";
import { PixelIcon } from "../icons/pixel-icon";

interface Props {
  experiment: (typeof experiments)[number];
}

export const Article: React.FC<Props> = ({ experiment }) => {
  // Memoize the date formatter
  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
      }),
    []
  );
  // Avoid redundant new Date instantiation
  const experimentDate = experiment.date ? new Date(experiment.date) : null;

  return (
    <Link
      className="block h-full"
      href={`/experiments/${experiment.slugAsParams}`}
    >
      <article className="flex h-full flex-col p-4 md:p-8">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-zinc-400 duration-1000 group-hover:border-zinc-200 group-hover:text-white">
            {experimentDate ? (
              <time dateTime={experimentDate.toISOString()}>
                {dateFormatter.format(experimentDate)}
              </time>
            ) : (
              <span>SOON</span>
            )}
          </span>
          <span className="flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
            <PixelIcon name="eye" size={14} />
            <ViewCount slug={experiment.slugAsParams} type="experiments" />
          </span>
        </div>
        <div className="flex items-center gap-2">
          {experiment.icon ? (
            <IconMapper
              className="mt-1 h-4 w-4 text-zinc-200 sm:h-6 sm:w-6"
              name={experiment.icon}
            />
          ) : null}
          <h2 className="font-display z-20 text-xl font-medium text-zinc-200 duration-1000 group-hover:text-white lg:text-3xl">
            {experiment.title}
          </h2>
        </div>
        <p className="z-20 mt-4 text-sm text-zinc-400 duration-1000 group-hover:text-zinc-200">
          {experiment.description}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {experiment.tags?.map((tag) => (
            <span
              className="rounded-sm border border-zinc-800 bg-zinc-900/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400"
              key={tag}
            >
              {tag}
            </span>
          ))}
        </div>
      </article>
    </Link>
  );
};
