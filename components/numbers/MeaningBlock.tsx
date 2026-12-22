import { Words } from "@/components/ui/Chip";
import { Traits } from "@/components/ui/Traits";
import type { NumberMeaning } from "@/lib/content";

/** What a number means in one position of a reading. */
export function MeaningBlock({ context, meaning }: { context: string; meaning?: NumberMeaning }) {
  if (!meaning) return null;
  return (
    <article className="grid gap-x-14 gap-y-5 lg:grid-cols-[minmax(14rem,1fr)_2.4fr]">
      <div>
        <p className="label">As your {context}</p>
        <h3 className="text-3xl">{meaning.title}</h3>
        <Words items={meaning.keywords} className="mt-3" />
      </div>
      <div className="grid gap-5">
        <p className="text-lg text-bone-50">{meaning.summary}</p>
        {meaning.detailed && <p className="whitespace-pre-line text-bone-200">{meaning.detailed}</p>}
        <Traits strengths={meaning.strengths} challenges={meaning.challenges} />
      </div>
    </article>
  );
}
