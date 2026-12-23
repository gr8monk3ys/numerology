import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { CompatibilityForm } from "@/components/compatibility/CompatibilityForm";

export const metadata: Metadata = pageMetadata("/compatibility");

export default function CompatibilityPage() {
  return <CompatibilityForm />;
}
