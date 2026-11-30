import { site } from "../config/site";

type CopyRoute =
  "/" | "/features" | "/how-it-works" | "/faq" | "/about" | "/privacy";

interface CopySection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
}

interface CopyLink {
  readonly href: string;
  readonly label: string;
}

interface PageCopy {
  readonly summaryHeading: string;
  readonly description: string;
  readonly lastUpdated: string;
  readonly sections: readonly CopySection[];
  readonly links: readonly CopyLink[];
  readonly voicePlaceholder?: string;
}

const lastUpdated = "2026-11-30";

export const pageCopy: Readonly<Record<CopyRoute, PageCopy>> = {
  "/": {
    summaryHeading: `What is ${site.name}?`,
    description: `${site.name} is a free personal money tracker that stores your financial records in the browser you use. It starts in Philippine pesos.`,
    lastUpdated,
    voicePlaceholder: "[NEEDS HUMAN: Home voice sentences]",
    sections: [
      {
        heading: "What can you see in one place?",
        paragraphs: [
          "See what you own, what you owe, and where your money went this month. Record cash, bank accounts, cards, and loans in the same tracker.",
          "Start with your opening balances or load demo records to explore the tracker. You can clear the demo records when you are ready to enter your own.",
        ],
      },
    ],
    links: [
      { href: site.appHref, label: "Open the money tracker" },
      { href: "/how-it-works", label: "See how it works" },
    ],
  },
  "/features": {
    summaryHeading: "What can you track?",
    description:
      "Track accounts, spending, budgets, loans, savings goals, and net worth using the transactions you enter.",
    lastUpdated,
    sections: [
      {
        heading: "How do you keep balances current?",
        paragraphs: [
          "Add your accounts and enter income, expenses, transfers, and debt payments. Use transfers to move money between your own accounts and debt payments to track payments to a card or loan.",
          "Record a credit card limit and due day. For loans, enter the principal, annual rate, and term to see a modeled payment and remaining balance.",
        ],
      },
      {
        heading: "How do budgets and goals work?",
        paragraphs: [
          "Set a spending limit for each expense category and compare it with the amount recorded in the period. Set a savings target and optionally link a savings account to track progress.",
        ],
      },
      {
        heading: "How has your money changed?",
        paragraphs: [
          "Review income, spending, debt payments, and net cash flow by month. Open net worth history to compare what you owned and owed at each month end.",
          "Charts have data tables so you can read the figures directly.",
        ],
      },
    ],
    links: [
      { href: "/how-it-works", label: "Set up your first account" },
      { href: "/guides", label: "Read the tracking guides" },
    ],
  },
  "/how-it-works": {
    summaryHeading: "How do you start tracking?",
    description:
      "Start with an account and its opening balance. Add transactions as they happen, then check the month you want to review.",
    lastUpdated,
    sections: [
      {
        heading: "What belongs in an opening balance?",
        paragraphs: [
          "Use the amount you had or owed just before the first transaction you plan to record. Starting with a balance from after that transaction would count it twice.",
          "Try the demo if you want to see how balances change before adding your own records.",
        ],
      },
      {
        heading: "How do you record money moving?",
        paragraphs: [
          "Use Income for money received and Expense for a purchase. Use Transfer to move money between your own accounts. Use Debt Payment when you pay a card or loan balance.",
        ],
      },
      {
        heading: "How do you move your records to another browser?",
        paragraphs: [
          "Make a backup, take it to the new browser, and restore it there. Export another backup before clearing site data or replacing records in an existing tracker.",
        ],
      },
    ],
    links: [
      { href: site.appHref, label: "Open the money tracker" },
      { href: "/guides/move-from-excel", label: "Move records from Excel" },
      { href: "/privacy", label: "Read about browser storage" },
    ],
  },
  "/faq": {
    summaryHeading: "How does the tracker work?",
    description:
      "The tracker runs in your browser without a sign-in. Use backups to keep a copy of your records or move them to a different browser.",
    lastUpdated,
    sections: [],
    links: [{ href: "/privacy", label: "More about privacy" }],
  },
  "/about": {
    summaryHeading: `Who is ${site.name} for?`,
    description: `${site.name} is an English-language money tracker designed first for people in the Philippines. It starts in Philippine pesos and lets you choose a different currency in Settings.`,
    lastUpdated,
    voicePlaceholder: "[NEEDS HUMAN: About voice sentences]",
    sections: [
      {
        heading: "Why keep a separate money tracker?",
        paragraphs: [
          "A bank balance tells you how much is in one account. A tracker brings cash, bank accounts, cards, and loans together so you can see what is available and what is already owed.",
          "Enter your records manually or bring them in from a supported file. The project is open source under the MIT license.",
        ],
      },
    ],
    links: [
      { href: "/features", label: "Explore the tracker features" },
      { href: "/privacy", label: "Read the privacy details" },
    ],
  },
  "/privacy": {
    summaryHeading: "Where are your financial records stored?",
    description:
      "Your browser stores the records you enter or import, along with tracker settings and the date of your last successful backup. The tracker uses IndexedDB, storage provided by your browser.",
    lastUpdated,
    sections: [
      {
        heading: "What does the website collect?",
        paragraphs: [
          "The tracker has no sign-in, bank connection, analytics, or tracking cookies. It does not send the financial records you enter or import to a tracker server.",
          "Cloudflare serves the website files and receives ordinary requests for pages and assets. Your financial records stay in browser storage unless you choose to export them.",
        ],
      },
      {
        heading: "Who can open your records or backups?",
        paragraphs: [
          "Browser storage is tied to the site's address and your browser profile. Anyone with access to the same unlocked profile may be able to read your tracker records.",
          "Ordinary exports are readable by anyone with access to the file. An encrypted backup requires its passphrase to restore. A forgotten passphrase cannot be recovered. Encrypting a backup protects that file only.",
        ],
      },
      {
        heading: "How do you remove your records?",
        paragraphs: [
          "Use the tracker's data controls or clear this site's data in your browser. Download a backup first if you want to restore the records later. Delete any exported files separately if you want to remove those copies too.",
        ],
      },
    ],
    links: [
      { href: "/faq", label: "Find answers about browser storage and backups" },
    ],
  },
};

export const faqEntries = [
  {
    question: "Do you need an account?",
    answer: `${site.name} runs without a sign-in. You can open the tracker and add a money account such as Cash or Savings to record a balance.`,
  },
  {
    question: "What happens if you clear your browser data?",
    answer:
      "Clearing this site's data deletes the tracker records in that browser profile. Download a backup first so you can restore the records later.",
  },
  {
    question: "Can you sync between devices?",
    answer:
      "There is no automatic sync. Export a backup and restore it in the browser where you want to use the tracker next.",
  },
  {
    question: "Can you bring in records from Excel?",
    answer:
      "You can preview and import the supported Excel tracker format. For a different spreadsheet, export the transactions as CSV and map its columns before importing.",
  },
  {
    question: "Can you recover an encrypted backup passphrase?",
    answer:
      "A forgotten passphrase cannot be recovered. Keep it somewhere you can find when you need to restore the backup.",
  },
] as const;
