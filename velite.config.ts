import { readFileSync } from "node:fs";
import rehypeShiki from "@shikijs/rehype";
import type { Element, Root, RootContent } from "hast";
import rehypeSlug from "rehype-slug";
import { defineCollection, defineConfig, s } from "velite";

const computedFields = <T extends { slug: string }>(data: T) => ({
  ...data,
  slugAsParams: data.slug.split("/").slice(1).join("/"),
});

// First image referenced in the MDX body, used as the card cover.
const coverPattern = /!\[[^\]]*\]\((\/[^)\s]+\.(?:webp|png|jpe?g|gif))/u;
const projectFields = <T extends { slug: string; raw: string }>({
  raw,
  ...data
}: T) => ({
  ...computedFields(data),
  cover: raw.match(coverPattern)?.[1],
});

const titlePattern = /^title:\s*["']?(.+?)["']?\s*$/mu;
const headingPattern = /^h[2-6]$/u;

const textOf = (node: Element): string =>
  node.children
    .map((child) => {
      if (child.type === "text") {
        return child.value;
      }
      return child.type === "element" ? textOf(child) : "";
    })
    .join("");

/**
 * Names images written as `![](...)` after the project and the section they
 * are in, e.g. "Itwink, Logo: image 2". Real alt text in the MDX always wins.
 */
const rehypeImageAlt = () => (tree: Root, file: { path?: string }) => {
  const source = file.path ? readFileSync(file.path, "utf8") : "";
  const title = source.match(titlePattern)?.[1] ?? "Project";
  let section = "";
  let count = 0;

  const visit = (nodes: RootContent[]) => {
    for (const node of nodes) {
      if (node.type !== "element") {
        continue;
      }
      if (headingPattern.test(node.tagName)) {
        section = textOf(node);
      }
      if (node.tagName === "img") {
        count += 1;
        node.properties.alt ||= `${title}${section ? `, ${section}` : ""}: image ${count}`;
      }
      visit(node.children);
    }
  };
  visit(tree.children);
};

const projects = defineCollection({
  name: "Project",
  pattern: "projects/**/*.mdx",
  schema: s
    .object({
      body: s.mdx(),
      date: s.isodate().optional(),
      description: s.string(),
      headline: s.string(),
      icon: s.string().optional(),
      published: s.boolean().default(false),
      raw: s.raw(),
      repository: s.string().optional(),
      slug: s.path(),
      stack: s.array(s.string()).optional(),
      tags: s.array(s.string()).optional(),
      title: s.string(),
      url: s.string().optional(),
    })
    .transform(projectFields),
});

const experiments = defineCollection({
  name: "Experiment",
  pattern: "experiments/**/*.mdx",
  schema: s
    .object({
      body: s.mdx(),
      date: s.isodate().optional(),
      description: s.string(),
      icon: s.string().optional(),
      published: s.boolean().default(false),
      repository: s.string().optional(),
      slug: s.path(),
      tags: s.array(s.string()).optional(),
      title: s.string(),
      url: s.string().optional(),
    })
    .transform(computedFields),
});

const pages = defineCollection({
  name: "Page",
  pattern: "pages/**/*.mdx",
  schema: s
    .object({
      body: s.mdx(),
      description: s.string().optional(),
      slug: s.path(),
      title: s.string(),
    })
    .transform(computedFields),
});

export default defineConfig({
  collections: { experiments, pages, projects },
  mdx: {
    rehypePlugins: [
      rehypeSlug,
      [
        // biome-ignore lint/suspicious/noExplicitAny: rehypeShiki's plugin type is incompatible with Velite's MDX tuple type.
        rehypeShiki as any,
        {
          theme: "github-dark",
        },
      ],
      rehypeImageAlt,
    ],
    remarkPlugins: [],
  },
  output: {
    assets: "public/static",
    base: "/static/",
    clean: true,
    data: ".velite",
    name: "[name]-[hash:6].[ext]",
  },
  root: "./src/content",
});
