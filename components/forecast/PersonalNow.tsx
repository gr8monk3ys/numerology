import type { PersonalCycles } from "@/lib/numerology";

/** The three wheels turning at once: this year, this month, today. */
export function PersonalNow({ personal }: { personal: PersonalCycles }) {
  const wheels = [
    ["Personal year", personal.year],
    ["Personal month", personal.month],
    ["Personal day", personal.day],
  ] as const;
  return (
    <dl className="mt-10 grid grid-cols-3 gap-x-5">
      {wheels.map(([label, insight], i) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt className="mt-4 leading-tight text-bone-300">{label}</dt>
          <dd className={`numeral text-[clamp(5rem,11vw,9rem)] ${insight.isMaster ? "text-ember-300" : i ? "text-day-400" : ""}`}>{insight.value}</dd>
        </div>
      ))}
    </dl>
  );
}
