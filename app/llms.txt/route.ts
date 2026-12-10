import { PAGES, SITE_NAME, absolute } from "@/lib/seo";

// A plain-text map of the site for AI assistants, built from the same page list as each page's <head>.
export const dynamic = "force-static";

export function GET(): Response {
  const text = [
    `# ${SITE_NAME}`,
    "",
    `> ${PAGES[0]!.description}`,
    "",
    "Free, with no sign-up. Pythagorean and Chaldean numerology; every calculation runs in the browser, so a name",
    "and birth date are never sent to a server. For reflection and entertainment.",
    "",
    "## Pages",
    ...PAGES.map((page) => `- [${page.fullTitle}](${absolute(page.path)}): ${page.description}`),
    "",
    "Made by Lorenzo Scaturchio (https://lscaturchio.xyz).",
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
