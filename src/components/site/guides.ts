import type { MarkdownInstance } from "astro";

interface GuideFrontmatter {
  title: string;
  description: string;
  lastUpdated: string;
}

const entries = import.meta.glob<MarkdownInstance<GuideFrontmatter>>(
  "../../content/guides/*.md",
  { eager: true },
);

export const guides = Object.entries(entries)
  .flatMap(([file, { Content, frontmatter }]) => {
    const slug = /\/([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/.exec(file)?.[1];
    if (!slug)
      throw new Error(
        `Guide file must use a lowercase hyphenated slug: ${file}`,
      );
    const { title, description, lastUpdated } = frontmatter;
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof lastUpdated !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(lastUpdated)
    ) {
      throw new Error(
        `Guide requires title, description, and a quoted YYYY-MM-DD lastUpdated: ${file}`,
      );
    }
    const date = new Date(lastUpdated);
    if (
      !Number.isFinite(date.valueOf()) ||
      date.toISOString().slice(0, 10) !== lastUpdated
    ) {
      throw new Error(`Guide requires a valid lastUpdated date: ${file}`);
    }
    return [
      {
        slug,
        path: `/guides/${slug}`,
        title,
        description,
        lastUpdated,
        Content,
      },
    ];
  })
  .sort(
    (a, b) =>
      b.lastUpdated.localeCompare(a.lastUpdated) ||
      a.slug.localeCompare(b.slug),
  );

export type Guide = (typeof guides)[number];
