export const site = {
  name: "Talaan",
  url: "https://talaan.pages.dev",
  // [NEEDS HUMAN: final tagline]
  tagline: "",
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

export const voice = {
  // [NEEDS HUMAN: 2–3 sentences about the app]
  sentences: [] as readonly string[],
} as const;
