import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { NumbersGrid, type NumberCardData } from "@/components/numbers/NumbersGrid";
import { lifePathMeanings, correspondences, CORE_NUMBER_KEYS, pick } from "@/lib/content";
import { PageHeader } from "@/components/ui/SectionHeading";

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
    <div className="container-page py-14 sm:py-20">
      <PageHeader
        title={<>Meanings of the <em>numbers</em></>}
        subtitle="Every number is an archetype with its own personality, gifts and shadows. Explore the single digits and the master numbers."
        className="mb-8"
      />
      <NumbersGrid numbers={NUMBERS} />
    </div>
  );
}
