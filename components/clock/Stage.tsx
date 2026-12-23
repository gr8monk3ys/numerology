import type { ClockState } from "@/lib/clock/state";
import { Clock, type ClockHandle } from "./Clock";

/**
 * How every calculator opens: the question and its form on one side, the clock
 * that answers it on the other, on the day ground, closed by the horizon.
 */
export function Stage({
  title,
  lead,
  clock,
  turn,
  handle,
  under,
  children,
}: {
  title: React.ReactNode;
  lead: React.ReactNode;
  clock: ClockState;
  turn?: number;
  handle?: React.Ref<ClockHandle>;
  /** What stands under the clock, such as a legend or the bell. */
  under?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="ground-day overflow-x-clip pt-16 lg:pt-20">
      <div className="container-page stage pt-8 pb-10 lg:pt-6">
        <div className="min-w-0">
          <h1>{title}</h1>
          {lead && <p className="mt-5 max-w-lg text-lg text-bone-200 lg:mt-7 lg:text-xl">{lead}</p>}
          <div className="mt-7 max-w-lg lg:mt-9">{children}</div>
        </div>
        <div className="stage-clock">
          <Clock state={clock} turn={turn} handle={handle} />
          {under && <div className="mt-5 text-center">{under}</div>}
        </div>
      </div>
      <div className="horizon" aria-hidden="true" />
    </section>
  );
}
