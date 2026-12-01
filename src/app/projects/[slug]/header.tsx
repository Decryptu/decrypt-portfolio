"use client";
import Link from "next/link";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { DitherRule } from "../../components/dither/dither-rule";
import { PixelIcon } from "../../icons/pixel-icon";

interface Props {
  project: {
    slugAsParams: string;
    url?: string;
    title: string;
    description: string;
    repository?: string;
    stack?: string[];
  };
  views: number;
}

export const Header: React.FC<Props> = ({ project, views }) => {
  const ref = useRef<HTMLElement>(null);
  const [isIntersecting, setIntersecting] = useState(true);
  const [currentViews, setCurrentViews] = useState(views);

  const links: { label: string; href: string }[] = [];
  if (project.repository) {
    links.push({
      href: project.repository,
      label: "GitHub",
    });
  }
  if (project.url) {
    links.push({
      href: project.url,
      label: "Website",
    });
  }

  useEffect(() => {
    if (!ref.current) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) =>
      setIntersecting(entry.isIntersecting)
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let ignore = false;

    fetch("/api/incr", {
      body: JSON.stringify({
        slug: project.slugAsParams,
        type: "projects",
      }),
      headers: {
        "Content-Type": "application/json",
      },
      method: "POST",
    })
      .then(async (response) => {
        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as { views?: number };
        if (!ignore && typeof data.views === "number") {
          setCurrentViews(data.views);
        }
      })
      .catch((error) => {
        console.error("Failed to report view:", error);
      });

    return () => {
      ignore = true;
    };
  }, [project.slugAsParams]);

  const linkClasses = `duration-200 hover:font-medium ${
    isIntersecting
      ? " text-zinc-400 hover:text-zinc-100"
      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
  }`;

  return (
    <header className="relative isolate z-20 overflow-hidden" ref={ref}>
      <div
        className={`fixed inset-x-0 top-0 z-50 border-b duration-200 ${
          isIntersecting
            ? "border-transparent bg-transparent"
            : "border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80"
        }`}
      >
        <div className="container mx-auto flex flex-row-reverse items-center justify-between px-6 py-4">
          <div className="flex justify-between gap-8">
            <span
              className={`flex items-center gap-1.5 font-mono text-xs tabular-nums ${linkClasses}`}
              title="View counter for this page"
            >
              <PixelIcon name="eye" size={20} />
              {Intl.NumberFormat("en-US", {
                notation: "compact",
              }).format(currentViews)}
            </span>
            <Link
              aria-label="X (Twitter)"
              className={linkClasses}
              href="https://twitter.com/decrypttv"
              target="_blank"
            >
              <PixelIcon name="x" size={22} />
            </Link>
            <Link
              aria-label="GitHub"
              className={linkClasses}
              href="https://github.com/Decryptu"
              target="_blank"
            >
              <PixelIcon name="github" size={22} />
            </Link>
          </div>

          <Link
            className={`group flex items-center gap-2 font-mono text-xs ${linkClasses}`}
            href="/projects"
          >
            <PixelIcon
              className="transition-transform group-hover:-translate-x-0.5"
              name="arrow-left"
              size={22}
            />
            <span className="hidden sm:inline">projects</span>
          </Link>
        </div>
      </div>
      <div className="relative isolate container mx-auto overflow-hidden py-24 sm:py-32">
        <div className="mx-auto flex max-w-7xl flex-col items-center px-6 text-center lg:px-8">
          <div className="mx-auto max-w-2xl lg:mx-0">
            <h1 className="font-display text-4xl tracking-tight text-white sm:text-6xl">
              {project.title}
            </h1>
            <p className="mt-6 text-lg leading-8 text-zinc-300">
              {project.description}
            </p>
            {project.stack?.length ? (
              <ul className="mt-8 flex flex-wrap justify-center gap-2">
                {project.stack.map((item) => (
                  <li
                    className="rounded-sm border border-zinc-800 bg-zinc-950/80 px-2 py-1 font-mono text-[11px] text-zinc-400"
                    key={item}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="mx-auto mt-10 max-w-2xl lg:mx-0 lg:max-w-none">
            <div className="flex flex-wrap justify-center gap-3">
              {links.map((link, index) => (
                <Link
                  className={
                    index === links.length - 1
                      ? "flex items-center gap-2 rounded-md bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 duration-300 hover:bg-white"
                      : "flex items-center gap-2 rounded-md border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 duration-300 hover:border-zinc-400 hover:text-white"
                  }
                  href={link.href}
                  key={link.label}
                  target="_blank"
                >
                  <PixelIcon
                    name={link.label === "GitHub" ? "github" : "globe"}
                    size={16}
                  />
                  {link.label}
                  <PixelIcon name="arrow-up-right" size={14} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
      <DitherRule className="absolute inset-x-0 bottom-0" />
    </header>
  );
};
