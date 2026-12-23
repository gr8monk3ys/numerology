/** Frames looked at before judging. */
export const SAMPLE = 5;

/**
 * How finely the lit clock should draw next, 1 being every pixel, judged by
 * the last few gaps between frames in milliseconds. 0 means this device can't
 * keep up, and the drawn clock should carry on alone: a slow picture must
 * never hold up the page behind it.
 */
export function nextDetail(gaps: number[], detail: number): number {
  const typical = [...gaps].sort((a, b) => a - b)[gaps.length >> 1] ?? 0;
  if (typical > 120) return 0;
  if (typical <= 40) return detail;
  const less = detail * 0.7;
  if (less > 0.34) return less;
  return typical > 70 ? 0 : detail;
}
