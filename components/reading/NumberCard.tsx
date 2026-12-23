import type { Point } from "@/lib/clock/geometry";
import type { NumberInsight } from "@/lib/numerology";
import type { NumberMeaning } from "@/lib/content";
import { Figure } from "@/components/clock/Figure";
import { Chip, Words } from "@/components/ui/Chip";
import { More } from "@/components/ui/More";
import { Traits } from "@/components/ui/Traits";

export interface NumberCardProps {
  label: string;
  insight: NumberInsight;
  /** What it is summed from, in a sentence. */
  source: string;
  /** The whole sum, one line per step. */
  working: string[];
  figure: Point[];
  meaning?: NumberMeaning;
  /** The heading where there is no meaning entry for this number. */
  title?: string;
  open?: boolean;
  /** Names the state of the clock standing beside the page. */
  clock: string;
  children?: React.ReactNode;
}

/** One number of a reading: the figure it draws, its sum in full, then what it means. */
export function NumberCard({ label, insight, source, working, figure, meaning, title, open, clock, children }: NumberCardProps) {
  const flagged = insight.isMaster || insight.karmicDebt !== null;
  return (
    <article className="reckoning" data-clock={clock}>
      <Figure threads={[{ points: figure, tone: flagged ? "ember" : "leaf" }]} />
      <div className="reckoning-head">
        <h3 className="flex items-end gap-5">
          <span className={`numeral text-7xl lg:text-8xl ${flagged ? "text-ember-300" : ""}`}>{insight.value}</span>
          <span>
            <span className="label block">{label}</span>
            <span className="block text-2xl lg:text-3xl">{meaning?.title ?? title ?? `Number ${insight.value}`}</span>
          </span>
        </h3>
      </div>
      <div className="reckoning-body">
        <p className="mt-5 text-bone-300">{source}</p>
        <p className="working mt-1">
          {working.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
        {flagged && (
          <div className="tags mt-1">
            {insight.isMaster && <Chip tone="ember">Master number, kept whole</Chip>}
            {insight.karmicDebt && <Chip tone="ember">Carries karmic debt {insight.karmicDebt}</Chip>}
          </div>
        )}
        {meaning?.summary && <p className="mt-5 text-lg text-bone-50">{meaning.summary}</p>}
        {children}
        {meaning && (
          <div className="mt-2">
            <More summary={`${label} ${insight.value} in depth`} open={open}>
              <Words items={meaning.keywords} />
              {meaning.detailed && <p className="whitespace-pre-line text-bone-200">{meaning.detailed}</p>}
              <Traits strengths={meaning.strengths} challenges={meaning.challenges} />
            </More>
          </div>
        )}
      </div>
    </article>
  );
}
