import { describe, expect, it } from "vitest";
import { vectorDisplacementActivities } from "./vectorDisplacement";
import {
  VECTOR_EXPLORE_ACTIVITIES, createVectorExploreState, vectorExploreProgress, vectorExploreReducer,
  type VectorExploreState,
} from "./vectorExploreSequence";

const complete = (state: VectorExploreState, completed = true) => vectorExploreReducer(state, {
  type: "completion", activityId: VECTOR_EXPLORE_ACTIVITIES[state.activeIndex].id, run: state.run, completed,
});
const advance = (state: VectorExploreState) => vectorExploreReducer(state, {
  type: "advance", activityId: VECTOR_EXPLORE_ACTIVITIES[state.activeIndex].id, run: state.run,
});
function finishLesson() {
  let state = createVectorExploreState();
  for (const _activity of VECTOR_EXPLORE_ACTIVITIES) state = advance(complete(state));
  return state;
}

describe("Lesson-local vector Explore coordination", () => {
  it("uses the approved five-activity order and existing displacement metadata", () => {
    expect(VECTOR_EXPLORE_ACTIVITIES.map(activity => activity.id)).toEqual(["movement", "A1", "A2", "A3", "A4"]);
    expect(VECTOR_EXPLORE_ACTIVITIES.slice(1)).toEqual(vectorDisplacementActivities.map(({ id, title }) => ({ id, title })));
  });
  it("starts at Movement with no completion and a five-activity denominator", () => {
    const state = createVectorExploreState();
    expect(state).toEqual({ activeIndex: 0, readyToAdvance: false, run: 0 });
    expect(vectorExploreProgress(state)).toEqual({ value: 0, max: 5 });
  });
  it("does not advance an unanswered or incorrect activity", () => {
    const state = createVectorExploreState();
    expect(advance(state)).toBe(state);
    expect(advance(complete(state, false))).toBe(state);
  });
  it("records current success without advancing or completing the lesson", () => {
    const state = complete(createVectorExploreState());
    expect(state.activeIndex).toBe(0);
    expect(state.readyToAdvance).toBe(true);
    expect(vectorExploreProgress(state)).toEqual({ value: 1, max: 5 });
  });
  it("requires a separate advance and starts the next activity unanswered", () => {
    const state = advance(complete(createVectorExploreState()));
    expect(state).toEqual({ activeIndex: 1, readyToAdvance: false, run: 0 });
    expect(vectorExploreProgress(state)).toEqual({ value: 1, max: 5 });
    expect(advance(state)).toBe(state);
  });
  it("ignores out-of-order completions and repeated stale advance/completion events", () => {
    const initial = createVectorExploreState();
    expect(vectorExploreReducer(initial, { type: "completion", activityId: "A1", run: 0, completed: true })).toBe(initial);
    const ready = complete(initial);
    expect(complete(ready)).toBe(ready);
    const next = advance(ready);
    for (const type of ["completion", "advance"] as const) {
      expect(vectorExploreReducer(next, { type, activityId: "movement", run: 0, completed: true })).toBe(next);
    }
  });
  it("invalidates only current readiness on editing/reset and cannot then advance", () => {
    const state = complete(advance(complete(createVectorExploreState())));
    const edited = complete(state, false);
    expect(edited).toEqual({ activeIndex: 1, readyToAdvance: false, run: 0 });
    expect(vectorExploreProgress(edited)).toEqual({ value: 1, max: 5 });
    expect(advance(edited)).toBe(edited);
  });
  it("requires completion and explicit advancement for each of all five activities", () => {
    let state = createVectorExploreState();
    for (let index = 0; index < 5; index++) {
      expect(state.activeIndex).toBe(index);
      expect(advance(state)).toBe(state);
      state = complete(state);
      expect(state.activeIndex).toBeLessThan(5);
      expect(vectorExploreProgress(state).value).toBe(index + 1);
      state = advance(state);
    }
    expect(state.activeIndex).toBe(5);
    expect(vectorExploreProgress(state)).toEqual({ value: 5, max: 5 });
    expect(vectorExploreReducer(state, { type: "advance", activityId: "A4", run: 0 })).toBe(state);
    expect(vectorExploreReducer(state, { type: "completion", activityId: "A4", run: 0, completed: true })).toBe(state);
  });
  it("restarts only after final completion and ignores callbacks from the prior run", () => {
    const initial = createVectorExploreState();
    expect(vectorExploreReducer(initial, { type: "restart" })).toBe(initial);
    const restarted = vectorExploreReducer(finishLesson(), { type: "restart" });
    expect(restarted).toEqual({ activeIndex: 0, readyToAdvance: false, run: 1 });
    expect(vectorExploreProgress(restarted)).toEqual({ value: 0, max: 5 });
    expect(vectorExploreReducer(restarted, { type: "completion", activityId: "movement", run: 0, completed: true })).toBe(restarted);
    expect(vectorExploreReducer(restarted, { type: "advance", activityId: "movement", run: 0 })).toBe(restarted);
  });
  it("is deterministic, immutable and independent between lesson instances", () => {
    const initial = Object.freeze(createVectorExploreState());
    expect(complete(initial)).toEqual(complete(initial));
    expect(initial).toEqual(createVectorExploreState());
    expect(complete(initial)).not.toBe(initial);
    expect(createVectorExploreState()).not.toBe(initial);
  });
});
