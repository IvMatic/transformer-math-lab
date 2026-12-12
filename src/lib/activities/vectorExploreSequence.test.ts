import { describe, expect, it } from "vitest";
import { VECTOR_EXPLORE_ACTIVITIES, createVectorExploreState, vectorExploreReducer, vectorExploreProgress, type VectorExploreState } from "./vectorExploreSequence";
const report = (state: VectorExploreState, completed: boolean, completedExperiences?: number) => vectorExploreReducer(state, {
  type: "completion", activityId: VECTOR_EXPLORE_ACTIVITIES[state.activeIndex].id, run: state.run, completed, completedExperiences,
});
const advance = (state: VectorExploreState) => vectorExploreReducer(state, { type: "advance", activityId: VECTOR_EXPLORE_ACTIVITIES[state.activeIndex].id, run: state.run });
const group = () => advance(report(createVectorExploreState(), true));
describe("Group 1 lesson-local sequence", () => {
  it("registers only implemented owners and counts experiences against the planned 13", () => {
    expect(VECTOR_EXPLORE_ACTIVITIES.map(a => [a.id, a.experienceCount])).toEqual([["movement", 1], ["A1", 4]]);
    expect(vectorExploreProgress(createVectorExploreState())).toEqual({ value: 0, max: 13 });
  });
  it("requires Movement success and explicit Continue", () => {
    const initial = createVectorExploreState(); expect(advance(initial)).toBe(initial);
    const checked = report(initial, true); expect(checked.activeIndex).toBe(0);
    expect(vectorExploreProgress(checked).value).toBe(1);
    expect(group()).toEqual({ activeIndex: 1, readyToAdvance: false, completedExperiences: 0, run: 0 });
  });
  it.each([0, 1, 2, 3, 4])("reports %s displacement experiences without automatic advancement", count => {
    const state = report(group(), count === 4, count);
    expect(vectorExploreProgress(state)).toEqual({ value: count + 1, max: 13 });
    expect(state.readyToAdvance).toBe(count === 4); expect(advance(state)).toBe(state);
  });
  it("reset invalidates this group while preserving Movement", () => {
    const state = report(report(group(), true, 4), false, 0);
    expect(state.readyToAdvance).toBe(false); expect(vectorExploreProgress(state).value).toBe(1);
  });
  it.each([-1, 5, 0.5, NaN, Infinity])("rejects invalid reported progress %s", value => {
    const state = group(); expect(report(state, false, value)).toBe(state);
  });
  it("rejects inconsistent completion/progress, duplicate events and stale owners/runs", () => {
    const state = group(); expect(report(state, true, 2)).toBe(state); expect(report(state, false, 4)).toBe(state);
    expect(vectorExploreReducer(state, { type: "completion", activityId: "movement", run: 0, completed: true })).toBe(state);
    expect(vectorExploreReducer(state, { type: "completion", activityId: "A1", run: -1, completed: true })).toBe(state);
    const checked = report(state, true, 4); expect(report(checked, true, 4)).toBe(checked);
  });
  it("is deterministic, immutable and independent between lessons", () => {
    const state = Object.freeze(createVectorExploreState());
    expect(report(state, true)).toEqual(report(state, true)); expect(state).toEqual(createVectorExploreState());
    expect(createVectorExploreState()).not.toBe(state);
  });
});
