import type { MetadataRoute } from "next";
import { CORE_NUMBER_KEYS } from "@/lib/content";
import { PAGES, absolute } from "@/lib/seo";

// Every page, then each number's meaning. lastModified is the build: the site changes only when it is rebuilt.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    ...PAGES.map((page) => ({ url: absolute(page.path), lastModified })),
    ...CORE_NUMBER_KEYS.map((number) => ({ url: absolute(`/numbers/${number}`), lastModified })),
  ];
}
