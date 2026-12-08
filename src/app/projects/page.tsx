import type { Metadata } from "next";
import { projects } from "#site/content";
import { pageMetadata } from "@/lib/seo";
import { sortTags } from "@/lib/tags";
import type { WorkCardProject } from "../components/work-card";
import { ProjectsContent } from "./projects-content";

// Only what the cards render: keeps the MDX bodies out of the client bundle.
const toCard = ({
  cover,
  date,
  description,
  icon,
  slugAsParams,
  tags,
  title,
}: (typeof projects)[number]): WorkCardProject => ({
  cover,
  date,
  description,
  icon,
  slugAsParams,
  tags,
  title,
});

export const metadata: Metadata = pageMetadata({
  description:
    "Client and personal work: products I scoped, built and run, from APIs, auth and self-hosted infrastructure to data pipelines, native tools and the design on top.",
  path: "/projects",
  title: "Projects: Product, Backend, Infrastructure & Design",
});

export default async function ProjectsPage() {
  // Find featured projects with fallbacks - using slugAsParams
  const featured = projects.find((project) => project.slugAsParams === "oak");
  const top2 = projects.find((project) => project.slugAsParams === "defillama");
  const top3 = projects.find((project) => project.slugAsParams === "cryptoast");

  // Check if featured projects exist
  if (!(featured && top2 && top3)) {
    throw new Error("Required featured projects not found");
  }

  const sorted = projects
    .filter((p) => p.published)
    .filter(
      (project) =>
        project.slugAsParams !== featured.slugAsParams &&
        project.slugAsParams !== top2.slugAsParams &&
        project.slugAsParams !== top3.slugAsParams
    )
    .sort(
      (a, b) =>
        new Date(b.date ?? Number.POSITIVE_INFINITY).getTime() -
        new Date(a.date ?? Number.POSITIVE_INFINITY).getTime()
    );

  // Unique tags from published projects, engineering first, then design
  const allTags = sortTags(
    new Set(projects.filter((p) => p.published).flatMap((p) => p.tags ?? []))
  );

  return (
    <div className="relative pb-32">
      <div className="relative mx-auto max-w-7xl space-y-10 p-6 md:space-y-14 md:pt-16 lg:px-8 lg:pt-24">
        <ProjectsContent
          allTags={allTags}
          featured={toCard(featured)}
          sorted={sorted.map(toCard)}
          top2={toCard(top2)}
          top3={toCard(top3)}
        />
      </div>
    </div>
  );
}
