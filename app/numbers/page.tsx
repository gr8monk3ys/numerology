import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { NumbersStage } from "@/components/numbers/NumbersStage";
import { NumbersGrid, type NumberCardData } from "@/components/numbers/NumbersGrid";
import { lifePathMeanings, correspondences, CORE_NUMBER_KEYS, pick } from "@/lib/content";

export const metadata: Metadata = pageMetadata("/numbers");

// Built once at module scope: static content, the same for every request.
const NUMBERS: NumberCardData[] = CORE_NUMBER_KEYS.map((key) => {
  const meaning = pick(lifePathMeanings, key);
  const corr = pick(correspondences, key);
  return {
    key,
    isMaster: key === "11" || key === "22" || key === "33",
    title: meaning?.title ?? `Number ${key}`,
    summary: meaning?.summary,
    tarot: corr?.tarot,
    element: corr?.element,
  };
});

export default function NumbersIndexPage() {
  return (
    <>
      <NumbersStage numbers={NUMBERS.map(({ key, title }) => ({ key, title }))} />
      <NumbersGrid numbers={NUMBERS} />
    </>
  );
}
