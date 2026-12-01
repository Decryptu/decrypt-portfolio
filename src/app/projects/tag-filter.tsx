"use client";

import clsx from "clsx";

interface Props {
  activeTag: string | null;
  onTagChange: (tag: string | null) => void;
  tags: string[];
}

const chip =
  "cursor-pointer rounded-sm border px-2 py-1 font-mono text-[11px] transition-colors duration-150";
const idle =
  "border-zinc-800 bg-zinc-950/80 text-zinc-500 hover:border-zinc-600 hover:text-zinc-200";
// Active chips get the 50% Bayer fill instead of a flat colour.
const active = "bg-dither-50 border-zinc-400 text-zinc-50";

export const TagFilter: React.FC<Props> = ({
  tags,
  activeTag,
  onTagChange,
}) => (
  <div className="flex flex-wrap gap-1.5">
    {[null, ...tags].map((tag) => (
      <button
        aria-pressed={activeTag === tag}
        className={clsx(chip, activeTag === tag ? active : idle)}
        key={tag ?? "all"}
        onClick={() => onTagChange(tag)}
        type="button"
      >
        {tag ?? "All"}
      </button>
    ))}
  </div>
);
