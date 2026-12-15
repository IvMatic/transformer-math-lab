import { describe, expect, it } from "vitest";
import { VECTOR_EXPLORE_ACTIVITIES as steps, createVectorExploreState as initial, vectorExploreReducer as reduce, vectorExploreProgress as progress, type VectorExploreState } from "./vectorExploreSequence";
const report = (s: VectorExploreState, completed: boolean) => reduce(s, { type: "completion", activityId: steps[s.activeIndex].id, run: s.run, completed });
const advance = (s: VectorExploreState) => reduce(s, { type: "advance", activityId: steps[s.activeIndex].id, run: s.run });
describe("Eight-step lesson-local coordinator", () => {
  it("declares exactly eight implemented learning steps", () => {
    expect(steps.map(s => s.id)).toEqual(["movement", "horizontal-displacement", "vertical-displacement", "displacement-discovery", "both-components", "reverse-displacement", "multiple-point-displacement", "component-discovery"]);
    expect(steps.every(s => s.implemented)).toBe(true);
    expect(progress(initial())).toEqual({ value: 0, max: 8 });
  });
  it("requires success/readiness and explicit advancement, with one count per step", () => {
    let s = initial();
    for (let index = 0; index < 8; index++) {
      expect(s.activeIndex).toBe(index); expect(advance(s)).toBe(s);
      s = report(s, true); expect(progress(s)).toEqual({ value: index + 1, max: 8 });
      expect(s.finished).toBe(false);
      if (index < 7) s = advance(s);
    }
    s = advance(s); expect(s.finished).toBe(true); expect(s.activeIndex).toBe(7);
    expect(advance(s)).toBe(s); expect(report(s, false)).toBe(s); expect(progress(s)).toEqual({ value: 8, max: 8 });
  });
  it("editing/reset removes only current readiness and preserves the completed prefix", () => {
    const second = advance(report(initial(), true));
    expect(progress(report(report(second, true), false))).toEqual({ value: 1, max: 8 });
  });
  it("rejects stale step identities, runs and duplicate reports", () => {
    const s = advance(report(initial(), true));
    expect(reduce(s, { type: "completion", activityId: "movement", run: 0, completed: true })).toBe(s);
    expect(reduce(s, { type: "completion", activityId: "horizontal-displacement", run: -1, completed: true })).toBe(s);
    expect(report(s, false)).toBe(s);
    const ready = report(s, true); expect(report(ready, true)).toBe(ready);
  });
  it("is deterministic, immutable and independent", () => {
    const s = Object.freeze(initial()); expect(report(s, true)).toEqual(report(s, true)); expect(s).toEqual(initial());
  });
});
