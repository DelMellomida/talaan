import type { APIRoute } from "astro";
import { site } from "../config/site";
import { publicPages, publicUrl } from "../components/site/site-pages";

export const GET: APIRoute = () => {
  const links = site.publicNav.map(({ label, href }) => {
    const { description } = publicPages[href];
    return `- [${label}](${publicUrl(href) ?? href}): ${description}`;
  });
  const body = [
    `# ${site.name}`,
    `> ${publicPages["/"].description} It defaults to Philippine pesos.`,
    "The public site explains how the tracker organizes accounts, transactions, loans, budgets, savings goals, and net worth. Users can download backups to keep a copy outside the browser.",
    `## Public pages\n\n${links.join("\n")}`,
  ].join("\n\n");
  return new Response(`${body}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
