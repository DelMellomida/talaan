import type { APIRoute } from "astro";
import { guides } from "../components/site/guides";
import {
  escapeXml,
  publicPages,
  publicUrl,
} from "../components/site/site-pages";

export const GET: APIRoute = () => {
  const paths = [
    ...Object.keys(publicPages),
    ...guides.map(({ path }) => path),
  ];
  const urls = paths
    .map(publicUrl)
    .filter((url): url is string => Boolean(url));
  const entries = urls
    .map((url) => `<url><loc>${escapeXml(url)}</loc></url>`)
    .join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
