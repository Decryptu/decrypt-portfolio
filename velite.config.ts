import rehypeShiki from "@shikijs/rehype";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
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

const projects = defineCollection({
  name: "Project",
  pattern: "projects/**/*.mdx",
  schema: s
    .object({
      body: s.mdx(),
      date: s.isodate().optional(),
      description: s.string(),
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
      [
        rehypeAutolinkHeadings,
        {
          properties: {
            ariaLabel: "Link to section",
            className: ["subheading-anchor"],
          },
        },
      ],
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
