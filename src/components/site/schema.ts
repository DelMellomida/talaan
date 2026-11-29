import { site } from "../../config/site";
import { publicUrl } from "./site-pages";

export type SchemaNode = { "@type": string; [key: string]: unknown };
export type Breadcrumb = { name: string; path: string };

export function identityGraph(): SchemaNode[] {
  const url = publicUrl("/");
  if (!url) return [];

  return [
    {
      "@type": "Organization",
      "@id": `${url}#organization`,
      name: site.name,
      url,
    },
    {
      "@type": "WebSite",
      "@id": `${url}#website`,
      name: site.name,
      url,
      inLanguage: "en",
      publisher: { "@id": `${url}#organization` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${url}#application`,
      name: site.name,
      url,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web browser",
      description:
        "A private money tracker that stores your records in your browser.",
      offers: { "@type": "Offer", price: 0, priceCurrency: "PHP" },
    },
  ];
}

export function breadcrumbSchema(
  breadcrumbs: readonly Breadcrumb[],
): SchemaNode[] {
  if (breadcrumbs.length < 2 || !publicUrl("/")) return [];

  return [
    {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map(({ name, path }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: publicUrl(path),
      })),
    },
  ];
}

export function faqSchema(
  entries: readonly { question: string; answer: string }[],
): SchemaNode[] {
  if (entries.length === 0) return [];

  return [
    {
      "@type": "FAQPage",
      mainEntity: entries.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ];
}

export function articleSchema(
  path: string,
  title: string,
  description: string,
  lastUpdated: string,
): SchemaNode[] {
  const url = publicUrl(path);
  if (!url) return [];

  return [
    {
      "@type": "Article",
      headline: title,
      description,
      dateModified: lastUpdated,
      inLanguage: "en",
      mainEntityOfPage: url,
    },
  ];
}

export function howToSchema(
  title: string,
  description: string,
  steps: readonly string[],
): SchemaNode[] {
  if (steps.length === 0) return [];

  return [
    {
      "@type": "HowTo",
      name: title,
      description,
      step: steps.map((text) => ({ "@type": "HowToStep", text })),
    },
  ];
}

export function serializeSchema(nodes: readonly SchemaNode[]): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": nodes,
  }).replace(/</g, "\\u003c");
}
