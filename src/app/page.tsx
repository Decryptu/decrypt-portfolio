import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "#site/content";
import { DitherRule } from "./components/dither/dither-rule";
import { DitherText } from "./components/dither/dither-text";
import type { WorkCardProject } from "./components/work-card";
import { WorkCard } from "./components/work-card";
import { PixelIcon } from "./icons/pixel-icon";

const linkClassName =
  "text-zinc-300 underline decoration-zinc-600 underline-offset-4 duration-500 hover:text-white hover:decoration-zinc-300";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const current = [
  { href: "/projects/oak", label: "OAK Research", role: "CTO" },
  { href: "/projects/defillama", label: "DefiLlama", role: "product & design" },
  {
    href: "/projects/cryptoast",
    label: "Cryptoast",
    role: "app backend & infra",
  },
] as const;

const founded = [
  { href: "/projects/kytelis", label: "Kytelis" },
  { href: "/projects/cardmarketcap", label: "CardMarketCap" },
  { href: "/projects/ipotracker", label: "IPO Tracker" },
  { href: "/projects/pokerestore", label: "PokéRestore" },
  { href: "/projects/lutincognito", label: "Lutincognito" },
  { href: "/projects/pokerecomp", label: "PokeRecomp" },
  { href: "/projects/pokeldn", label: "PokeLDN" },
] as const;

// Featured in the large tile of "Products I run"; the rest fill around it.
const featuredProduct = "pokeldn";

const listSeparator = (index: number, length: number) => {
  if (index === 0) {
    return "";
  }
  return index === length - 1 ? " and " : ", ";
};

const slugOf = (href: string) => href.split("/").pop() ?? "";

// Only the fields the client cards need, so the MDX bodies stay on the server.
const pick = (slug: string): WorkCardProject | null => {
  const project = projects.find((p) => p.slugAsParams === slug);
  if (!project) {
    return null;
  }
  const { cover, date, description, icon, slugAsParams, tags, title } = project;
  return { cover, date, description, icon, slugAsParams, tags, title };
};

const SectionHeading = ({
  index,
  title,
  children,
}: {
  children?: React.ReactNode;
  index: string;
  title: string;
}) => (
  <div className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
    <div className="flex items-baseline gap-4">
      <span className="font-mono text-xs text-zinc-600 tabular-nums">
        {index}
      </span>
      <h2 className="font-display text-3xl text-zinc-100 sm:text-4xl">
        {title}
      </h2>
    </div>
    {children ? (
      <p className="max-w-md text-sm leading-6 text-zinc-500 md:text-right">
        {children}
      </p>
    ) : null}
  </div>
);

export default function Home() {
  const [lead, ...rest] = current
    .map((item) => pick(slugOf(item.href)))
    .filter((p): p is WorkCardProject => p !== null);
  const own = founded
    .map((item) => pick(slugOf(item.href)))
    .filter((p): p is WorkCardProject => p !== null);
  const ownLead = own.find((p) => p.slugAsParams === featuredProduct);
  // The featured card fills the first column across both rows; the other six
  // sit three by three beside it.
  const ownOthers = own.filter((p) => p !== ownLead);

  return (
    <div className="w-full overflow-hidden pb-32">
      {/* Hero */}
      <section className="relative flex min-h-[100svh] w-full flex-col items-center justify-center pt-16 pb-28 md:pb-36">
        <DitherRule className="relative hidden md:block" />
        <h1 className="relative z-10 w-full max-w-6xl px-4 py-2">
          <DitherText
            fontVar="--font-calsans"
            iconSrc="/images/decrypt-head.png"
            text="Decrypt"
          />
        </h1>
        <DitherRule className="relative hidden md:block" />

        <div className="animate-fade-in relative z-10 mx-6 mt-12 flex max-w-3xl flex-col items-center gap-6 text-center">
          <p className="text-base leading-7 text-balance text-zinc-400 sm:text-lg sm:leading-8">
            I'm a forward deployed engineer. I embed with a team, work out what
            the product actually needs, then ship it end to end: the feature,
            the API behind it, the auth that protects it, and the server,
            monitoring and backups that keep it running. Ten years in, starting
            from design, so it looks right too.
          </p>

          <div className="text-sm leading-6 text-balance text-zinc-500">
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
                  <Link
                    className={`${linkClassName} whitespace-nowrap`}
                    href={item.href}
                  >
                    {item.label}
                  </Link>
                </span>
              ))}
              .
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Link
              className="group flex items-center gap-2 rounded-md bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 duration-300 hover:bg-white"
              href="/projects"
            >
              See the work
              <PixelIcon
                className="transition-transform duration-200 group-hover:translate-x-0.5"
                name="arrow-right"
                size={16}
              />
            </Link>
            <Link
              className="flex items-center gap-2 rounded-md border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 duration-300 hover:border-zinc-400 hover:text-white"
              href="/contact"
            >
              <PixelIcon name="mail" size={16} />
              Get in touch
            </Link>
          </div>
        </div>

        <a
          aria-label="Scroll to selected work"
          className="animate-fade-in absolute bottom-24 hidden text-zinc-600 transition-colors hover:text-zinc-300 md:block"
          href="#work"
        >
          <PixelIcon className="animate-bounce" name="arrow-down" size={20} />
        </a>
      </section>

      {/* Selected work */}
      <section
        className="mx-auto max-w-7xl scroll-mt-12 px-6 pt-16 lg:px-8"
        id="work"
      >
        <SectionHeading index="01" title="Where I work now" />
        {lead ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            <WorkCard
              className="lg:col-span-3"
              project={lead}
              variant="feature"
            />
            <div className="grid grid-cols-1 gap-4 lg:col-span-2">
              {rest.map((project) => (
                <WorkCard
                  key={project.slugAsParams}
                  project={project}
                  variant="compact"
                />
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section className="mx-auto max-w-7xl px-6 pt-24 lg:px-8">
        <SectionHeading index="02" title="Products I run" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ownLead ? (
            <WorkCard
              className="sm:col-span-2 lg:col-span-1 lg:row-span-2"
              project={ownLead}
              variant="tall"
            />
          ) : null}
          {ownOthers.map((project) => (
            <WorkCard
              key={project.slugAsParams}
              project={project}
              variant="compact"
            />
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Link
            className="group flex items-center gap-2 font-mono text-xs text-zinc-500 transition-colors hover:text-zinc-200"
            href="/projects"
          >
            All projects
            <PixelIcon
              className="transition-transform group-hover:translate-x-0.5"
              name="arrow-right"
              size={14}
            />
          </Link>
        </div>
      </section>
    </div>
  );
}
