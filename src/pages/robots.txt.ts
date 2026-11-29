import type { APIRoute } from "astro";
import { site } from "../config/site";
import { publicUrl } from "../components/site/site-pages";

export const GET: APIRoute = () => {
  const sitemapUrl = publicUrl("/sitemap.xml");
  const rules = ["User-agent: *", "Allow: /", `Disallow: ${site.appHref}`];
  if (sitemapUrl) rules.push(`Sitemap: ${sitemapUrl}`);
  return new Response(`${rules.join("\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
