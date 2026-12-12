import type { Metadata } from "next";

// What search engines, link previews and AI assistants read: one list of the site's pages feeds each page's
// <head>, the sitemap and llms.txt, so the three can't disagree.

export const SITE_URL = "https://numen.lscaturchio.xyz";
export const SITE_NAME = "Numen";

export type Page = { path: string; fullTitle: string; description: string };

export const PAGES: readonly Page[] = [
  {
    path: "/",
    fullTitle: "Numen: Free Numerology Calculator for Name and Birth Date",
    description:
      "Numen is a free numerology calculator. Enter a name and birth date for your Life Path, Expression and Soul Urge numbers, angel numbers and Personal Year.",
  },
  {
    path: "/reading",
    fullTitle: "Full Numerology Reading by Name and Birth Date · Numen",
    description:
      "Enter your name and birth date for a complete numerology reading: Life Path, Expression, Soul Urge, Personality, karmic debts, pinnacles and forecasts.",
  },
  {
    path: "/compatibility",
    fullTitle: "Numerology Compatibility by Life Path Number · Numen",
    description:
      "Compare two Life Path numbers to reveal your numerological compatibility: a harmony score, shared strengths and guidance for the relationship.",
  },
  {
    path: "/forecast",
    fullTitle: "Personal Year Forecast and Numerology Cycles · Numen",
    description:
      "Discover your Personal Year, Month and Day, plus the four Pinnacles and Challenges that shape the seasons of your life, from your birth date.",
  },
  {
    path: "/angel-numbers",
    fullTitle: "Angel Number Meanings: 111, 222, 444 and 1234 · Numen",
    description:
      "Decode angel numbers like 111, 222, 444 and 1234: repeating sequences read as messages of guidance, with the meaning of each one explained.",
  },
  {
    path: "/numbers",
    fullTitle: "Numerology Number Meanings, 1 to 9 and 11, 22, 33 · Numen",
    description:
      "An encyclopedia of numerology number meanings: 1 through 9 plus the master numbers 11, 22 and 33, with tarot and astrological correspondences.",
  },
  {
    path: "/about",
    fullTitle: "How Numerology Works: Pythagorean and Chaldean · Numen",
    description:
      "The methods behind Numen: the Pythagorean and Chaldean systems, how numbers reduce, the master numbers 11, 22 and 33, and the karmic debt numbers.",
  },
];

/** A page's full address: "/" is the site itself, with no trailing slash. */
export const absolute = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;

/** The <head> of a page: title, description, canonical address and its link-preview card. */
export function seo(path: string, fullTitle: string, description?: string): Metadata {
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: { title: fullTitle, description, url: path, siteName: SITE_NAME, type: "website", locale: "en_US" },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}

/** The metadata of one of PAGES, by its path. */
export function pageMetadata(path: string): Metadata {
  const page = PAGES.find((p) => p.path === path);
  if (!page) throw new Error(`No page ${path} in lib/seo.ts PAGES`);
  return seo(page.path, page.fullTitle, page.description);
}

const PERSON_ID = "https://lscaturchio.xyz/#person";

/** The home page's structured data: the app, the site and the person who made them. Only facts the site shows. */
export function siteJsonLd() {
  const home = PAGES[0]!;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#app`,
        name: SITE_NAME,
        description: home.description,
        url: SITE_URL,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        creator: { "@id": PERSON_ID },
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: SITE_URL, creator: { "@id": PERSON_ID } },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: "Lorenzo Scaturchio",
        url: "https://lscaturchio.xyz",
        sameAs: ["https://github.com/gr8monk3ys", "https://linkedin.com/in/lorenzo-scaturchio"],
      },
    ],
  };
}
