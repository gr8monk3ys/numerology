import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { GET as llms } from "@/app/llms.txt/route";
import { CORE_NUMBER_KEYS } from "@/lib/content";
import { PAGES, SITE_URL, pageMetadata, siteJsonLd } from "@/lib/seo";

describe("page metadata", () => {
  it.each(PAGES)("$path has a canonical URL, a 45-62 character title and a 120-160 character description", (page) => {
    const meta = pageMetadata(page.path);
    expect(meta.alternates?.canonical).toBe(page.path);
    expect(meta.openGraph).toMatchObject({ url: page.path, title: page.fullTitle, description: page.description });
    expect(page.fullTitle.length).toBeGreaterThanOrEqual(45);
    expect(page.fullTitle.length).toBeLessThanOrEqual(62);
    expect(page.description.length).toBeGreaterThanOrEqual(120);
    expect(page.description.length).toBeLessThanOrEqual(160);
  });
});

describe("robots.txt", () => {
  it("allows every crawler and names search and AI answer bots, then the sitemap", () => {
    const { rules, sitemap: map } = robots();
    const agents = [rules].flat().flatMap((rule) => [rule.userAgent].flat());
    for (const bot of ["*", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "Claude-SearchBot", "Claude-User",
      "ClaudeBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Bingbot"]) {
      expect(agents).toContain(bot);
    }
    expect(map).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("sitemap.xml", () => {
  it("lists every page and every number meaning, each with a last-modified date", () => {
    const urls = sitemap();
    expect(urls.map((u) => u.url)).toEqual([
      ...PAGES.map((p) => `${SITE_URL}${p.path === "/" ? "" : p.path}`),
      ...CORE_NUMBER_KEYS.map((n) => `${SITE_URL}/numbers/${n}`),
    ]);
    for (const u of urls) expect(u.lastModified).toBeInstanceOf(Date);
  });
});

describe("llms.txt", () => {
  it("says what Numen is and links every page with its description", async () => {
    const text = await llms().text();
    expect(text).toMatch(/^# Numen\n\n> Numen is /);
    for (const p of PAGES) expect(text).toContain(`(${SITE_URL}${p.path === "/" ? "" : p.path}): ${p.description}`);
    expect(text).toContain("https://lscaturchio.xyz");
  });
});

describe("JSON-LD", () => {
  it("describes a free web app made by the shared Person", () => {
    const graph = siteJsonLd()["@graph"];
    const app = graph.find((n) => n["@type"] === "WebApplication");
    expect(app).toMatchObject({ operatingSystem: "Web", offers: { price: "0" }, creator: { "@id": "https://lscaturchio.xyz/#person" } });
    expect(graph.map((n) => n["@type"])).toEqual(expect.arrayContaining(["WebSite", "Person"]));
  });
});
