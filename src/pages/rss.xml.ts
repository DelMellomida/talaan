import type { APIRoute } from "astro";
import { guides } from "../components/site/guides";
import {
  escapeXml,
  publicPages,
  publicUrl,
} from "../components/site/site-pages";
import { site } from "../config/site";

export const GET: APIRoute = () => {
  const guideIndexUrl = publicUrl("/guides");
  const indexLink = guideIndexUrl ? escapeXml(guideIndexUrl) : "/guides";
  const items = guides
    .map(({ path, title, description, lastUpdated }) => {
      const url = publicUrl(path);
      if (!url) return "";
      const link = escapeXml(url);
      return `<item><title>${escapeXml(title)}</title><link>${link}</link><guid>${link}</guid><description>${escapeXml(description)}</description><pubDate>${new Date(lastUpdated).toUTCString()}</pubDate></item>`;
    })
    .join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${escapeXml(site.name)} guides</title><link>${indexLink}</link><description>${escapeXml(publicPages["/guides"].description)}</description><language>en</language>${items}</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
};
