import clsx from "clsx";

/** One word set apart: ember for master numbers and karmic debts, gold for what applies now. */
export function Chip({
  children,
  tone = "plain",
}: {
  children: React.ReactNode;
  tone?: "plain" | "gold" | "ember";
}) {
  return <span className={clsx("tag", tone === "gold" && "tag-gold", tone === "ember" && "tag-ember")}>{children}</span>;
}

/** A run of single words, such as a number's keywords. */
export function Words({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={clsx("tags", className)}>
      {items.map((word) => (
        <li key={word} className="tag">
          {word}
        </li>
      ))}
    </ul>
  );
}
