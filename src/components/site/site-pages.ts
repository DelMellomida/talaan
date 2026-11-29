import { site } from "../../config/site";

export const publicPages = {
  "/": {
    title: site.name,
    description: `${site.name} is a private money tracker that stores your records in your browser.`,
  },
  "/features": {
    title: "Features",
    description:
      "Track accounts, expenses, budgets, loans, and net worth in your browser.",
  },
  "/how-it-works": {
    title: "How it works",
    description:
      "The tracker saves records in this browser. Download a backup to keep a copy you can restore later.",
  },
  "/guides": {
    title: "Guides",
    description: "Browse guides to using a personal money tracker.",
  },
  "/privacy": {
    title: "Privacy",
    description: `${site.name} keeps your financial records in this browser. Clearing site data removes those records.`,
  },
  "/faq": {
    title: "Frequently asked questions",
    description: `${site.name} runs locally in your browser, with downloadable backups for restoring records.`,
  },
  "/about": {
    title: "About",
    description: `${site.name} is a private money tracker designed first for people in the Philippines.`,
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
