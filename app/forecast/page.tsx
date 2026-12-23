import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ForecastForm } from "@/components/forecast/ForecastForm";

export const metadata: Metadata = pageMetadata("/forecast");

// Rebuilt daily, so the year it is served with turns over with the calendar.
export const revalidate = 86400;

export default function ForecastPage() {
  return <ForecastForm builtYear={new Date().getFullYear()} />;
}
