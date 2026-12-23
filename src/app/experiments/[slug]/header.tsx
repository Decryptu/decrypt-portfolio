"use client";
import Link from "next/link";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { PixelIcon } from "../../icons/pixel-icon";

interface Props {
  experiment: {
    slugAsParams: string;
    url?: string;
    title: string;
    description: string;
    repository?: string;
  };
  views: number;
}

export const Header: React.FC<Props> = ({ experiment, views }) => {
  const ref = useRef<HTMLElement>(null);
  const [isIntersecting, setIntersecting] = useState(true);
  const [currentViews, setCurrentViews] = useState(views);

  const links: { label: string; href: string }[] = [];
  if (experiment.repository) {
    links.push({
      href: experiment.repository,
      label: "GitHub",
    });
  }
  if (experiment.url) {
    links.push({
      href: experiment.url,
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
        slug: experiment.slugAsParams,
        type: "experiments",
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
  }, [experiment.slugAsParams]);

  const iconClasses = `w-6 h-6 duration-200 hover:font-medium ${
    isIntersecting
      ? " text-zinc-400 hover:text-zinc-100"
      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
  }`;

  const linkClasses = `duration-200 hover:font-medium ${
    isIntersecting
      ? " text-zinc-400 hover:text-zinc-100"
      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
  }`;

  return (
    <header className="relative isolate z-20 overflow-hidden" ref={ref}>
      <div
        className={`fixed inset-x-0 top-0 z-50 border-b backdrop-blur duration-200 lg:bg-transparent lg:backdrop-blur-none ${
          isIntersecting
            ? "border-transparent bg-zinc-900/0"
            : "border-zinc-200 bg-white/10 lg:border-transparent dark:border-zinc-600 dark:bg-white/5"
        }`}
      >
        <div className="container mx-auto flex flex-row-reverse items-center justify-between p-6">
          <div className="flex justify-between gap-8">
            <span
              className={`flex items-center gap-1 duration-200 hover:font-medium ${linkClasses}`}
              title="View counter for this page"
            >
              <PixelIcon name="eye" size={20} />{" "}
              {Intl.NumberFormat("en-US", {
                notation: "compact",
              }).format(currentViews)}
            </span>
            <Link
              aria-label="X (Twitter)"
              href="https://twitter.com/decrypttv"
              target="_blank"
            >
              <PixelIcon className={iconClasses} name="x" size={22} />
            </Link>
            <Link
              aria-label="GitHub"
              href="https://github.com/Decryptu"
              target="_blank"
            >
              <PixelIcon className={iconClasses} name="github" size={22} />
            </Link>
          </div>

          <Link
            aria-label="Back to experiments"
            className={linkClasses}
            href="/experiments"
          >
            <PixelIcon name="arrow-left" size={22} />
          </Link>
        </div>
      </div>
      <div className="relative isolate container mx-auto overflow-hidden py-24 sm:py-32">
        <div className="mx-auto flex max-w-7xl flex-col items-center px-6 text-center lg:px-8">
          <div className="mx-auto max-w-2xl lg:mx-0">
            <h1 className="font-display text-4xl font-bold text-white sm:text-6xl">
              {experiment.title}
            </h1>
            <p className="mt-6 text-lg leading-8 text-zinc-300">
              {experiment.description}
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-2xl lg:mx-0 lg:max-w-none">
            <div className="grid grid-cols-1 gap-x-8 gap-y-6 text-base leading-7 font-semibold text-white sm:grid-cols-2 md:flex lg:gap-x-10">
              {links.map((link) => (
                <Link href={link.href} key={link.label} target="_blank">
                  {link.label} <span aria-hidden="true">&rarr;</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
