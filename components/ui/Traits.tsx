/** What a number gives and what it asks, side by side. */
export function Traits({
  strengths,
  challenges,
  strengthsLabel = "Strengths",
  heading: Heading = "h4",
}: {
  strengths?: string[];
  challenges?: string[];
  strengthsLabel?: string;
  /** One level below the heading it stands under. */
  heading?: "h3" | "h4";
}) {
  const columns = [
    { label: strengthsLabel, items: strengths, mark: "+", tone: "text-sage-400" },
    { label: "Challenges", items: challenges, mark: "−", tone: "text-bone-400" },
  ];
  return (
    <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
      {columns.map(
        ({ label, items, mark, tone }) =>
          items && (
            <div key={label}>
              <Heading className="label">{label}</Heading>
              <ul className="mt-2 space-y-1.5 text-bone-200">
                {items.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className={tone}>{mark}</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ),
      )}
    </div>
  );
}
