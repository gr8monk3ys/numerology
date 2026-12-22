import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ForecastForm } from "@/components/forecast/ForecastForm";

export const metadata: Metadata = pageMetadata("/forecast");

export default function ForecastPage() {
  return <ForecastForm />;
}
