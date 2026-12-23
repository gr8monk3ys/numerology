import { describe, expect, it } from "vitest";
import { nextDetail } from "./pace";

const every = (ms: number) => [ms, ms, ms, ms, ms];

describe("nextDetail", () => {
  it("leaves a clock that keeps up alone, a phone held at 30 frames a second included", () => {
    expect(nextDetail(every(17), 1)).toBe(1);
    expect(nextDetail(every(34), 0.7)).toBe(0.7);
  });
  it("draws less when frames run long", () => {
    expect(nextDetail(every(55), 1)).toBeLessThan(1);
  });
  it("is not put off by one long frame", () => {
    expect(nextDetail([17, 17, 400, 17, 17], 1)).toBe(1);
  });
  it("gives up at once when the page would freeze", () => {
    expect(nextDetail(every(250), 1)).toBe(0);
  });
  it("gives up when drawing less was not enough, however it got there", () => {
    let detail = 1;
    for (let i = 0; i < 6 && detail; i++) detail = nextDetail(every(90), detail);
    expect(detail).toBe(0);
  });
});
