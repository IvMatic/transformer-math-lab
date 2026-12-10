import { describe, expect, it } from "vitest";
import { displacementBetween, displacementReveal } from "../math/displacement";
import { createPlaybackState, playbackReducer } from "../animation/playback";
import { vectorDisplacementActivities } from "./vectorDisplacement";
import {
  DISCOVER_CHALLENGES, DISCOVER_DOMAIN, DISCOVER_STEP, DISCOVER_TOLERANCE, DISCOVER_EXPLANATION, DISCOVER_FEEDBACK, DISCOVER_REVEAL_DURATION_MS,
  createDiscoverDisplacementState, discoverDisplacementReducer, discoverArrowOptions, connectsJourneyEndpoints,
  constrainDiscoverPosition, reachedDiscoverDestination, isDiscoverDisplacementComplete, type DiscoverCommand, type DiscoverDisplacementState,
} from "./discoverDisplacement";

function send(state: DiscoverDisplacementState, command: DiscoverCommand) {
  return discoverDisplacementReducer(state, { ...command, run: state.run, challengeId: DISCOVER_CHALLENGES[state.education.challengeIndex].id, stage: state.education.stage });
}
function arrive(state: DiscoverDisplacementState) {
  return send(send(state, { type: "move", point: DISCOVER_CHALLENGES[state.education.challengeIndex].end }), { type: "check" });
}
function identify(state: DiscoverDisplacementState) { return send(arrive(state), { type: "continue" }); }
function explain(state: DiscoverDisplacementState) { return send(send(identify(state), { type: "choose", arrowId: "forward" }), { type: "check" }); }
function atChallenge(index: number) {
  let state = createDiscoverDisplacementState();
  for (let i = 0; i < index; i++) state = send(explain(state), { type: "continue" });
  return state;
}

describe("Discover displacement mathematics and authored inputs", () => {
  it("reuses exactly the approved A1 definitions and initializes at the first start", () => {
    expect(DISCOVER_CHALLENGES).toEqual(vectorDisplacementActivities[0].challenges);
    expect(DISCOVER_CHALLENGES.map(c => c.id)).toEqual(["A1-C1", "A1-C2", "A1-C3"]);
    expect(createDiscoverDisplacementState()).toEqual({ position: { x: 1, y: 2 },
      education: { challengeIndex: 0, stage: "move", selectedArrow: null, feedback: null }, run: 0 });
  });
  it.each([
    [0, { x: 5.2, y: 2.1 }, { x: 5, y: 2 }, { x: 4, y: 0 }],
    [1, { x: 3.1, y: 3.8 }, { x: 3, y: 4 }, { x: 0, y: 3 }],
    [2, { x: 3.8, y: 3.1 }, { x: 4, y: 3 }, { x: 3, y: 2 }],
  ] as const)("establishes exact endpoints and displacement for challenge %s after a tolerant Check", (index, near, end, expected) => {
    const challenge = DISCOVER_CHALLENGES[index], moved = send(atChallenge(index), { type: "move", point: near });
    expect(moved.position).not.toEqual(end);
    const checked = send(moved, { type: "check" });
    expect(checked.position).toEqual(end);
    expect(checked.education).toMatchObject({ stage: "arrived", feedback: "arrived" });
    expect(displacementBetween(challenge.start, checked.position)).toEqual(expected);
    const arrows = discoverArrowOptions(index);
    expect(arrows.filter(arrow => connectsJourneyEndpoints(challenge, arrow))).toHaveLength(1);
    expect(arrows.find(arrow => connectsJourneyEndpoints(challenge, arrow))!.end).toEqual(end);
  });
  it("uses bounded tenths without altering Movement's policy", () => {
    expect(DISCOVER_DOMAIN).toEqual({ xMin: -1, xMax: 6, yMin: -1, yMax: 5 });
    expect(DISCOVER_STEP).toBe(0.1); expect(DISCOVER_TOLERANCE).toBe(0.3);
    expect(constrainDiscoverPosition({ x: -100, y: 100 })).toEqual({ x: -1, y: 5 });
    expect(constrainDiscoverPosition({ x: 100, y: -100 })).toEqual({ x: 6, y: -1 });
    expect(constrainDiscoverPosition({ x: 1.26, y: -0.37 })).toEqual({ x: 1.3, y: -0.4 });
    const a = send(createDiscoverDisplacementState(), { type: "move", point: { x: 1.26, y: -0.37 } });
    const b = send(a, { type: "translate", displacement: { x: 0.1, y: 0.1 } });
    expect(b.position).toEqual({ x: 1.4, y: -0.3 });
  });
  it("checks an inclusive Euclidean tolerance and rejects positions beyond it", () => {
    const challenge = DISCOVER_CHALLENGES[0];
    expect(reachedDiscoverDestination({ x: 5.3, y: 2 }, challenge)).toBe(true);
    expect(reachedDiscoverDestination({ x: 5.30001, y: 2 }, challenge)).toBe(false);
    expect(reachedDiscoverDestination({ x: 5.2, y: 2.2 }, challenge)).toBe(true);
    expect(reachedDiscoverDestination({ x: 5.3, y: 2.3 }, challenge)).toBe(false);
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite positions %s", value => {
    expect(() => constrainDiscoverPosition({ x: value, y: 0 })).toThrow(RangeError);
    expect(() => reachedDiscoverDestination({ x: 0, y: value }, DISCOVER_CHALLENGES[0])).toThrow(RangeError);
    expect(() => connectsJourneyEndpoints(DISCOVER_CHALLENGES[0], { id: "forward", start: { x: 1, y: 2 }, end: { x: value, y: 2 } })).toThrow(RangeError);
  });
  it.each([0, 1, 2])("validates actual endpoints/direction, not just components or option IDs, for %s", index => {
    const challenge = DISCOVER_CHALLENGES[index], arrows = discoverArrowOptions(index);
    const correct = arrows.find(a => a.id === "forward")!, origin = arrows.find(a => a.id === "origin")!;
    expect(connectsJourneyEndpoints(challenge, correct)).toBe(true);
    expect(connectsJourneyEndpoints(challenge, arrows.find(a => a.id === "reverse")!)).toBe(false);
    expect(displacementBetween(origin.start, origin.end)).toEqual(displacementBetween(correct.start, correct.end));
    expect(connectsJourneyEndpoints(challenge, origin)).toBe(false);
    expect(connectsJourneyEndpoints(challenge, { ...correct, id: "reverse" })).toBe(true);
    expect(connectsJourneyEndpoints(challenge, { ...correct, end: { x: correct.end.x + 0.00001, y: correct.end.y } })).toBe(false);
  });
  it("varies the correct placement deterministically across all three positions", () => {
    expect([0, 1, 2].map(index => discoverArrowOptions(index).findIndex(arrow => connectsJourneyEndpoints(DISCOVER_CHALLENGES[index], arrow)))).toEqual([1, 2, 0]);
    expect(discoverArrowOptions(0)).toEqual(discoverArrowOptions(0));
  });
  it.each([-1, 3, 0.5, NaN, Infinity])("rejects an unavailable challenge index %s", index => {
    expect(() => discoverArrowOptions(index)).toThrow(RangeError);
  });
});

describe("Discover displacement educational lifecycle", () => {
  it("requires explicit Check after selection, handles an empty answer and clears outdated feedback on revision", () => {
    const state = identify(createDiscoverDisplacementState());
    const empty = send(state, { type: "check" });
    expect(empty.education).toMatchObject({ stage: "identify", feedback: "selection", selectedArrow: null });
    const selected = send(empty, { type: "choose", arrowId: "forward" });
    expect(selected.education).toMatchObject({ stage: "identify", feedback: null, selectedArrow: "forward" });
    expect(isDiscoverDisplacementComplete(selected)).toBe(false);
    expect(send(selected, { type: "continue" })).toBe(selected);
    const checked = send(selected, { type: "check" });
    expect(checked.education).toMatchObject({ stage: "explain", feedback: "correct" });
    expect(send(checked, { type: "check" })).toBe(checked);
  });
  it("requires movement validation before arrow identification and disallows early Continue", () => {
    const initial = createDiscoverDisplacementState();
    expect(send(initial, { type: "choose", arrowId: "forward" })).toBe(initial);
    expect(send(initial, { type: "continue" })).toBe(initial);
    const atEnd = send(initial, { type: "move", point: DISCOVER_CHALLENGES[0].end });
    expect(atEnd.education.stage).toBe("move");
    expect(send(atEnd, { type: "choose", arrowId: "forward" })).toBe(atEnd);
  });
  it("keeps incorrect destination checks in context and clears feedback on movement", () => {
    const checked = send(createDiscoverDisplacementState(), { type: "check" });
    expect(checked.education).toMatchObject({ stage: "move", challengeIndex: 0, feedback: "destination" });
    expect(checked.position).toEqual({ x: 1, y: 2 });
    expect(send(checked, { type: "translate", displacement: { x: 0.1, y: 0 } }).education.feedback).toBeNull();
  });
  it("acknowledges a correct destination before a single explicit Continue opens arrow identification", () => {
    const state = arrive(createDiscoverDisplacementState());
    expect(state.education).toMatchObject({ challengeIndex: 0, stage: "arrived", feedback: "arrived" });
    expect(DISCOVER_FEEDBACK.arrived).toContain("A marks where you started");
    expect(send(state, { type: "check" })).toBe(state);
    expect(send(state, { type: "choose", arrowId: "forward" })).toBe(state);
    expect(send(state, { type: "move", point: { x: 0, y: 0 } })).toBe(state);
    const next = send(state, { type: "continue" });
    expect(next.education).toMatchObject({ challengeIndex: 0, stage: "identify", feedback: null });
    expect(next.position).toEqual({ x: 5, y: 2 });
    expect(send(next, { type: "continue" })).toBe(next);
    expect(isDiscoverDisplacementComplete(next)).toBe(false);
  });
  it.each(["reverse", "origin"] as const)("preserves endpoints and permits retries after choosing %s", arrowId => {
    const state = identify(createDiscoverDisplacementState());
    const selected = send(state, { type: "choose", arrowId });
    expect(selected.education).toMatchObject({ stage: "identify", selectedArrow: arrowId, feedback: null });
    const wrong = send(selected, { type: "check" });
    expect(wrong.education).toMatchObject({ stage: "identify", challengeIndex: 0, feedback: arrowId });
    expect(wrong.position).toEqual({ x: 5, y: 2 });
    expect(send(wrong, { type: "continue" })).toBe(wrong);
    const revision = send(wrong, { type: "choose", arrowId: "forward" });
    expect(revision.education).toMatchObject({ stage: "identify", feedback: null });
    expect(send(revision, { type: "check" }).education.stage).toBe("explain");
  });
  it("automatically enters the explanation after a correct answer without advancing", () => {
    const state = explain(createDiscoverDisplacementState());
    expect(state.education).toEqual({ challengeIndex: 0, stage: "explain", selectedArrow: "forward", feedback: "correct" });
    expect(DISCOVER_FEEDBACK.correct).toBe(`${DISCOVER_EXPLANATION} A → B joins the initial and final positions.`);
    expect(DISCOVER_FEEDBACK.reverse).toBe("Which position did you start from, and which did you finish at?");
    expect(DISCOVER_FEEDBACK.origin).toContain("The origin is not where you started. Look for your initial position.");
    expect(DISCOVER_FEEDBACK.origin).toContain("same free vector");
    expect(send(state, { type: "choose", arrowId: "origin" })).toBe(state);
    expect(send(state, { type: "move", point: { x: 0, y: 0 } })).toBe(state);
  });
  it("advances exactly one challenge per explicit Continue and ignores stale callbacks", () => {
    const state = explain(createDiscoverDisplacementState());
    const old = { challengeId: "A1-C1", run: state.run, stage: state.education.stage };
    const next = send(state, { type: "continue" });
    expect(next.position).toEqual({ x: 3, y: 1 });
    expect(next.education).toEqual({ challengeIndex: 1, stage: "move", selectedArrow: null, feedback: null });
    expect(discoverDisplacementReducer(next, { ...old, type: "continue" })).toBe(next);
    expect(discoverDisplacementReducer(next, { ...old, type: "choose", arrowId: "forward" })).toBe(next);
  });
  it("preserves final correct feedback until Continue opens the concept without losing completion", () => {
    expect(isDiscoverDisplacementComplete(explain(createDiscoverDisplacementState()))).toBe(false);
    expect(isDiscoverDisplacementComplete(explain(atChallenge(1)))).toBe(false);
    expect(isDiscoverDisplacementComplete(identify(atChallenge(2)))).toBe(false);
    const third = explain(atChallenge(2));
    expect(third.education.stage).toBe("explain");
    expect(isDiscoverDisplacementComplete(third)).toBe(true);
    expect(third.education.challengeIndex).toBe(2);
    expect(third.education.feedback).toBe("correct");
    expect(third.position).toEqual({ x: 4, y: 3 });
    const concept = send(third, { type: "continue" });
    expect(concept.education).toMatchObject({ stage: "concept", challengeIndex: 2, feedback: null });
    expect(concept.position).toEqual(third.position);
    expect(isDiscoverDisplacementComplete(concept)).toBe(true);
    for (const command of [{ type: "continue" }, { type: "check" }, { type: "choose", arrowId: "forward" },
      { type: "move", point: { x: 1, y: 2 } }] as const) expect(send(concept, command)).toBe(concept);
  });
  it("rejects stale Continue events from an earlier step of the same challenge", () => {
    const arrived = arrive(createDiscoverDisplacementState());
    const oldContinue = { type: "continue" as const, challengeId: "A1-C1", run: arrived.run, stage: arrived.education.stage };
    const choices = discoverDisplacementReducer(arrived, oldContinue);
    expect(discoverDisplacementReducer(choices, oldContinue)).toBe(choices);
    const correct = send(send(choices, { type: "choose", arrowId: "forward" }), { type: "check" });
    expect(discoverDisplacementReducer(correct, oldContinue)).toBe(correct);
    expect(send(correct, { type: "continue" }).education.challengeIndex).toBe(1);
  });
  it("normal progression is forward-only and duplicate checks/answers/Continue cannot skip tasks", () => {
    let state = createDiscoverDisplacementState();
    for (let index = 0; index < 3; index++) {
      expect(state.education.challengeIndex).toBe(index);
      state = send(state, { type: "move", point: DISCOVER_CHALLENGES[index].end });
      const check = { type: "check" as const, challengeId: DISCOVER_CHALLENGES[index].id, run: state.run, stage: state.education.stage };
      state = discoverDisplacementReducer(state, check);
      expect(discoverDisplacementReducer(state, check)).toBe(state);
      state = send(state, { type: "continue" });
      const choose = { type: "choose" as const, arrowId: "forward" as const, challengeId: check.challengeId, run: state.run, stage: state.education.stage };
      state = discoverDisplacementReducer(state, choose);
      expect(discoverDisplacementReducer(state, choose)).toBe(state);
      const arrowCheck = { ...choose, type: "check" as const };
      state = discoverDisplacementReducer(state, arrowCheck);
      expect(discoverDisplacementReducer(state, arrowCheck)).toBe(state);
      const advance = { type: "continue" as const, challengeId: check.challengeId, run: state.run, stage: state.education.stage };
      state = discoverDisplacementReducer(state, advance);
      expect(discoverDisplacementReducer(state, advance)).toBe(state);
      expect(state.education.challengeIndex).toBe(Math.min(index + 1, 2));
    }
    expect(isDiscoverDisplacementComplete(state)).toBe(true);
  });
  it.each(["move", "arrived", "identify", "explain", "concept"] as const)("Start over intentionally restores challenge one from %s", stage => {
    const state = stage === "move" ? atChallenge(1) : stage === "arrived" ? arrive(atChallenge(1))
      : stage === "identify" ? identify(atChallenge(1)) : stage === "explain" ? explain(atChallenge(2)) : send(explain(atChallenge(2)), { type: "continue" });
    const reset = send(state, { type: "reset" });
    expect(reset).toEqual({ ...createDiscoverDisplacementState(), run: state.run + 1 });
    expect(discoverDisplacementReducer(reset, { type: "move", point: { x: 5, y: 2 }, challengeId: DISCOVER_CHALLENGES[state.education.challengeIndex].id, run: state.run, stage: "move" })).toBe(reset);
  });
  it("does not mutate mathematical inputs or state", () => {
    const state = createDiscoverDisplacementState(), definitions = JSON.stringify(DISCOVER_CHALLENGES);
    Object.freeze(state.position); Object.freeze(state.education); Object.freeze(state);
    expect(send(state, { type: "translate", displacement: { x: 0.1, y: 0 } }).position).toEqual({ x: 1.1, y: 2 });
    expect(state.position).toEqual({ x: 1, y: 2 });
    expect(JSON.stringify(DISCOVER_CHALLENGES)).toBe(definitions);
  });
});

describe("Discover feedback scene composition", () => {
  it.each([
    [0, { x: 3, y: 2 }], [1, { x: 3, y: 2.5 }], [2, { x: 2.5, y: 2 }],
  ] as const)("keeps A fixed and grows linearly to the exact B for challenge %s", (index, midpoint) => {
    const { start, end } = DISCOVER_CHALLENGES[index];
    const config = { durationMs: DISCOVER_REVEAL_DURATION_MS, maxFrameMs: 100 };
    expect(config.durationMs).toBe(700);
    let timeline = playbackReducer(createPlaybackState(), { type: "play" }, config);
    expect(displacementReveal(start, end, timeline.position)).toMatchObject({ start, end: start, vector: { x: 0, y: 0 } });
    for (let i = 0; i < 7; i++) timeline = playbackReducer(timeline, { type: "advance", elapsedMs: 100 }, config);
    expect(timeline).toMatchObject({ status: "completed", position: 1 });
    expect(displacementReveal(start, end, 0.5)).toMatchObject({ start, end: midpoint });
    expect(displacementReveal(start, end, timeline.position)).toMatchObject({ start, end });
    expect(isDiscoverDisplacementComplete(atChallenge(index))).toBe(false); // Frames never answer the question.
  });
});
