export const site = {
  name: "Talaan",
  // [NEEDS HUMAN] Set the production origin after the domain is confirmed.
  url: null as string | null,
  // [NEEDS HUMAN] Set the final human-approved tagline.
  tagline: null as string | null,
  publicNav: [
    { label: "Home", href: "/" },
    { label: "Features", href: "/features" },
    { label: "How it works", href: "/how-it-works" },
    { label: "Guides", href: "/guides" },
    { label: "FAQ", href: "/faq" },
    { label: "About", href: "/about" },
    { label: "Privacy", href: "/privacy" },
  ],
  appHref: "/app",
} as const;
