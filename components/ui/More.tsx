import { Plus } from "lucide-react";

/** Longer reading behind one line. A native disclosure: keyboard, find-in-page and no script. */
export function More({ summary, open, children }: { summary: React.ReactNode; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="more" open={open}>
      <summary>
        <Plus className="h-4 w-4" aria-hidden="true" />
        {summary}
      </summary>
      <div className="more-body">{children}</div>
    </details>
  );
}
