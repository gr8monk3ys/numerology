import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ReadingForm } from "@/components/reading/ReadingForm";
import { PageHeader, StatusBadge } from "@/components/ui/SectionHeading";

export const metadata: Metadata = pageMetadata("/reading");

export default function ReadingPage() {
  return (
    <div className="container-page py-14 sm:py-20">
      <PageHeader
        title={<>Cast your <em>numerology</em> reading</>}
        subtitle="Core numbers, karmic signature, letters, Chaldean vibration, tarot, cycles and correspondences. Every reduction is shown in full."
        meta={<StatusBadge>Runs locally</StatusBadge>}
        className="mb-10"
      />
      <ReadingForm />
    </div>
  );
}
