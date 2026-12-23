import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "#site/content";
import { Mdx } from "@/app/components/mdx";
import { pageMetadata } from "@/lib/seo";
import { sortTags, tagLabels } from "@/lib/tags";
import { Header } from "./header";
import { Toc } from "./toc";

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return projects
    .filter((p) => p.published)
    .map((p) => ({
      slug: p.slugAsParams,
    }));
}

const pageTitle = (title: string, tags: string[]) => {
  const labels = [
    ...new Set(sortTags(tags).map((tag) => tagLabels[tag] ?? tag)),
  ].filter(
    (label) => !title.toLowerCase().includes(label.split(" ")[0].toLowerCase())
  );

  return labels.length > 0
    ? `${title}: ${labels.slice(0, 2).join(" & ")} Project`
    : title;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((entry) => entry.slugAsParams === slug);

  if (!project) {
    return {};
  }

  return pageMetadata({
    description: project.description,
    path: `/projects/${project.slugAsParams}`,
    title: pageTitle(project.title, project.tags ?? []),
  });
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;

  // Find project by slug (matching the slugAsParams)
  const project = projects.find((entry) => entry.slugAsParams === slug);

  if (!project) {
    notFound();
    return;
  }

  return (
    <div className="min-h-screen">
      {/* The counter is updated client-side so it cannot invalidate this static page. */}
      <Header project={project} views={0} />

      <div className="bg-zinc-50 dark:bg-zinc-950" data-covers-field>
        <div className="mx-auto flex max-w-6xl gap-8 px-4 pt-12 pb-32">
          <article className="prose prose-zinc dark:prose-invert prose-quoteless max-w-4xl min-w-0 flex-1">
            <Mdx code={project.body} ditherImages={false} />
          </article>
          <aside className="hidden w-56 shrink-0 lg:block">
            <div className="sticky top-24">
              <Toc />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
