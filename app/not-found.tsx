import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { analyzeAngelNumber } from "@/lib/numerology";
import { sequenceClock } from "@/lib/clock/state";
import { Stage } from "@/components/clock/Stage";

const LOST = sequenceClock(analyzeAngelNumber("404"));

export default function NotFound() {
  return (
    <Stage
      title="This path isn’t written anywhere"
      lead="The page you seek has drifted beyond the chart. 4 + 0 + 4 = 8, and that is all this address adds up to."
      clock={LOST}
    >
      <Link href="/" className="btn btn-primary">
        <ArrowLeft className="h-4 w-4" />
        Return to Numen
      </Link>
    </Stage>
  );
}
