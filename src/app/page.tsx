import type { Metadata } from "next";
import Link from "next/link";
import { lazy, Suspense } from "react";
import { Meteors } from "./components/meteors";

const Particles = lazy(() => import("./components/particles"));
const linkClassName =
  "text-zinc-300 underline decoration-zinc-600 underline-offset-4 duration-500 hover:text-white hover:decoration-zinc-300";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const current = [
  { href: "/projects/oak", label: "OAK Research", role: "CTO" },
  {
    href: "/projects/cryptoast",
    label: "Cryptoast",
    role: "app backend & infra",
  },
  { href: "/projects/defillama", label: "DefiLlama", role: "product & design" },
] as const;

const founded = [
  { href: "/projects/ipotracker", label: "IPO Tracker" },
  { href: "/projects/pokerestore", label: "PokéRestore" },
  { href: "/projects/lutincognito", label: "Lutincognito" },
  { href: "/projects/pokerecomp", label: "PokeRecomp" },
  { href: "/projects/pokeldn", label: "PokeLDN" },
] as const;

const capabilities = [
  "Product scoping",
  "Backend & APIs",
  "Auth & security",
  "Self-hosted infra",
  "Monitoring",
  "Data pipelines",
  "AI tooling",
  "Design",
] as const;

const listSeparator = (index: number, length: number) => {
  if (index === 0) {
    return "";
  }
  return index === length - 1 ? " and " : ", ";
};

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-linear-to-tl from-black via-zinc-600/20 to-black pt-16 pb-28">
      <div className="animate-fade-left animate-glow hidden h-px w-screen bg-linear-to-r from-zinc-300/0 via-zinc-300/50 to-zinc-300/0 md:block" />
      <Suspense fallback={null}>
        <Particles
          className="animate-fade-in absolute inset-0 -z-10"
          quantity={100}
        />
        <Meteors number={10} />
      </Suspense>
      <h1
        className="animate-title font-display text-edge-outline z-10 cursor-default bg-white bg-clip-text pb-4 text-6xl whitespace-nowrap text-transparent duration-1000 sm:text-8xl md:text-9xl"
        style={{ fontFamily: "var(--font-calsans)" }}
      >
        Decrypt
      </h1>
      <div className="animate-fade-right animate-glow hidden h-px w-screen bg-linear-to-r from-zinc-300/0 via-zinc-300/50 to-zinc-300/0 md:block" />

      <div className="animate-fade-in z-10 mx-6 mt-12 flex max-w-3xl flex-col items-center gap-6 text-center">
        <p className="text-xs font-medium tracking-[0.25em] text-zinc-400 uppercase">
          Forward deployed engineer
        </p>
        <h2 className="text-base leading-7 text-balance text-zinc-400 sm:text-lg sm:leading-8">
          I embed with a team, work out what the product actually needs, then
          ship it end to end: the feature, the API behind it, the auth that
          protects it, and the server, monitoring and backups that keep it
          running. Ten years in, starting from design, so it looks right too.
        </h2>

        <div className="space-y-2 text-sm leading-6 text-zinc-500">
          <p>
            Currently{" "}
            {current.map((item, index) => (
              <span key={item.href}>
                <span className="text-zinc-600">
                  {index === 0 ? "" : " · "}
                </span>
                {item.role} at{" "}
                <Link className={linkClassName} href={item.href}>
                  {item.label}
                </Link>
              </span>
            ))}
          </p>
          <p>
            I also build and run my own products:{" "}
            {founded.map((item, index) => (
              <span key={item.href}>
                {listSeparator(index, founded.length)}
                <Link className={linkClassName} href={item.href}>
                  {item.label}
                </Link>
              </span>
            ))}
            .
          </p>
        </div>

        <ul className="hidden max-w-xl flex-wrap justify-center gap-2 sm:flex">
          {capabilities.map((capability) => (
            <li
              className="rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-xs text-zinc-400"
              key={capability}
            >
              {capability}
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3 pt-2">
          <Link
            className="rounded-md bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 duration-300 hover:bg-white"
            href="/projects"
          >
            See the work <span aria-hidden="true">&rarr;</span>
          </Link>
          <Link
            className="rounded-md border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 duration-300 hover:border-zinc-400 hover:text-white"
            href="/contact"
          >
            Get in touch
          </Link>
        </div>
      </div>
    </div>
  );
}
