import clsx from "clsx";

/** Section heading inside a page: title and, where it helps, a word beside it. */
export function SectionRow({ title, meta, className }: { title: React.ReactNode; meta?: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1", className)}>
      <h2>{title}</h2>
      {meta && <p className="label">{meta}</p>}
    </div>
  );
}
