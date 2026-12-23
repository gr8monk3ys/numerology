import clsx from "clsx";

/** Short named facts set side by side. Entries without a value are left out. */
export function Facts({ items, className }: { items: [label: string, value?: React.ReactNode][]; className?: string }) {
  return (
    <dl className={clsx("facts", className)}>
      {items.map(
        ([label, value]) =>
          value !== undefined && (
            <div key={label}>
              <dt className="label">{label}</dt>
              <dd>{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
