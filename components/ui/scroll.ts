/** Bring a fresh result into view, without the glide where the visitor asked for less motion. */
export function revealResult(id: string, block: ScrollLogicalPosition = "start"): void {
  requestAnimationFrame(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: still ? "auto" : "smooth", block });
  });
}
