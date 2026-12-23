import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ReadingForm } from "@/components/reading/ReadingForm";

export const metadata: Metadata = pageMetadata("/reading");

export default function ReadingPage() {
  return <ReadingForm />;
}
