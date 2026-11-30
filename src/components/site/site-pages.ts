import { site } from "../../config/site";
import { pageCopy } from "../../content/site-copy";

export const publicPages = {
  "/": {
    title: site.name,
    description: pageCopy["/"].description,
  },
  "/features": {
    title: "Features",
    description: pageCopy["/features"].description,
  },
  "/how-it-works": {
    title: "How it works",
    description: pageCopy["/how-it-works"].description,
  },
  "/guides": {
    title: "Guides",
    description: "Browse guides to using a personal money tracker.",
  },
  "/privacy": {
    title: "Privacy",
    description: pageCopy["/privacy"].description,
  },
  "/faq": {
    title: "Frequently asked questions",
    description: pageCopy["/faq"].description,
  },
  "/about": {
    title: "About",
    description: pageCopy["/about"].description,
  },
} as const;

export type PublicPath = keyof typeof publicPages;

export function publicUrl(path: string): string | undefined {
  return site.url ? new URL(path, site.url).href : undefined;
}

export function escapeXml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[character] ?? character,
  );
}
