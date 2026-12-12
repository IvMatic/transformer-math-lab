import { describe, expect, it } from "vitest";
import { displacementBetween, displacementReveal } from "../math/displacement";
import { createPlaybackState, playbackReducer } from "../animation/playback";
import { vectorDisplacementActivities } from "./vectorDisplacement";
import {
  DISCOVER_CHALLENGES, DISCOVER_DOMAIN, DISCOVER_STEP, DISCOVER_TOLERANCE, DISCOVER_EXPLANATION, DISCOVER_FEEDBACK, DISCOVER_REVEAL_DURATION_MS,
  createDiscoverDisplacementState, discoverDisplacementReducer, discoverArrowOptions, connectsJourneyEndpoints, discoverJourney, discoverCompletedExperiences, discoverFeedbackMessage,
  constrainDiscoverPosition, reachedDiscoverDestination, isDiscoverDisplacementComplete, type DiscoverCommand, type DiscoverDisplacementState,
} from "./discoverDisplacement";

function send(state: DiscoverDisplacementState, command: DiscoverCommand) {
  return discoverDisplacementReducer(state, { ...command, run: state.run, challengeId: DISCOVER_CHALLENGES[state.education.challengeIndex].id, stage: state.education.stage });
}
function arrive(state: DiscoverDisplacementState) {
  if (state.education.stage === "identify") return state;
  return send(send(state, { type: "move", point: DISCOVER_CHALLENGES[state.education.challengeIndex].end }), { type: "check" });
}
function identify(state: DiscoverDisplacementState) { return state.education.stage === "identify" ? state : send(arrive(state), { type: "continue" }); }
function finishReveal(state: DiscoverDisplacementState) {
  return state.education.stage === "revealing" ? send(state, { type: "finish-reveal", submissionId: state.education.submission!.id }) : state;
}
function explain(state: DiscoverDisplacementState) { return finishReveal(send(send(identify(state), { type: "choose", arrowId: DISCOVER_CHALLENGES[state.education.challengeIndex].reverseJourney ? "reverse" : "forward" }), { type: "check" })); }
function atChallenge(index: number) {
  let state = createDiscoverDisplacementState();
  for (let i = 0; i < index; i++) state = send(explain(state), { type: "continue" });
  return state;
}

describe("Discover displacement mathematics and authored inputs", () => {
  it("reuses exactly the approved A1 definitions and initializes at the first start", () => {
    expect(DISCOVER_CHALLENGES).toEqual(vectorDisplacementActivities[0].challenges);
    expect(DISCOVER_CHALLENGES.map(c => c.id)).toEqual(["A1-C1", "A1-C2", "A1-C3", "A1-C4"]);
    expect(createDiscoverDisplacementState()).toEqual({ position: { x: 1, y: 2 },
      education: { challengeIndex: 0, stage: "move", selectedArrow: null, feedback: null }, run: 0 });
  });
  it.each([
    [0, { x: 5.2, y: 2.1 }, { x: 5, y: 2 }, { x: 4, y: 0 }],
    [1, { x: -1.9, y: 2.8 }, { x: -2, y: 3 }, { x: 0, y: 5 }],
    [2, { x: 1.8, y: -1.1 }, { x: 2, y: -1 }, { x: 4, y: -3 }],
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
    expect(DISCOVER_DOMAIN).toEqual({ xMin: -6, xMax: 6, yMin: -6, yMax: 6 });
    expect(DISCOVER_STEP).toBe(0.1); expect(DISCOVER_TOLERANCE).toBe(0.3);
    expect(constrainDiscoverPosition({ x: -100, y: 100 })).toEqual({ x: -6, y: 6 });
    expect(constrainDiscoverPosition({ x: 100, y: -100 })).toEqual({ x: 6, y: -6 });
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
  it.each([-1, 4, 0.5, NaN, Infinity])("rejects an unavailable challenge index %s", index => {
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
    expect(checked.education).toMatchObject({ stage: "revealing", feedback: null });
    expect(finishReveal(checked).education).toMatchObject({ stage: "explain", feedback: "correct" });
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
    const wrong = finishReveal(send(selected, { type: "check" }));
    expect(wrong.education).toMatchObject({ stage: "review", challengeIndex: 0, feedback: arrowId });
    expect(wrong.position).toEqual({ x: 5, y: 2 });
    expect(send(wrong, { type: "continue" })).toBe(wrong);
    expect(send(wrong, { type: "choose", arrowId: "forward" })).toBe(wrong);
    const revision = send(send(wrong, { type: "retry" }), { type: "choose", arrowId: "forward" });
    expect(revision.education).toMatchObject({ stage: "identify", feedback: null });
    expect(finishReveal(send(revision, { type: "check" })).education.stage).toBe("explain");
  });
  it("enters the explanation after a correct horizontal reveal without advancing", () => {
    const state = explain(createDiscoverDisplacementState());
    expect(state.education).toMatchObject({ challengeIndex: 0, stage: "explain", selectedArrow: "forward", feedback: "correct" });
    expect(DISCOVER_FEEDBACK.correct).toBe(`${DISCOVER_EXPLANATION} A → B joins the initial and final positions.`);
    expect(DISCOVER_FEEDBACK.reverse).toContain("opposite displacement");
    expect(DISCOVER_FEEDBACK.origin).toContain("does not connect this journey");
    expect(DISCOVER_FEEDBACK.origin).toContain("same free vector");
    expect(send(state, { type: "choose", arrowId: "origin" })).toBe(state);
    expect(send(state, { type: "move", point: { x: 0, y: 0 } })).toBe(state);
  });
  it("advances exactly one challenge per explicit Continue and ignores stale callbacks", () => {
    const state = explain(createDiscoverDisplacementState());
    const old = { challengeId: "A1-C1", run: state.run, stage: state.education.stage };
    const next = send(state, { type: "continue" });
    expect(next.position).toEqual({ x: -2, y: -2 });
    expect(next.education).toEqual({ challengeIndex: 1, stage: "move", selectedArrow: null, feedback: null });
    expect(discoverDisplacementReducer(next, { ...old, type: "continue" })).toBe(next);
    expect(discoverDisplacementReducer(next, { ...old, type: "choose", arrowId: "forward" })).toBe(next);
  });
  it("preserves final correct feedback until Continue opens the concept without losing completion", () => {
    expect(isDiscoverDisplacementComplete(explain(createDiscoverDisplacementState()))).toBe(false);
    expect(isDiscoverDisplacementComplete(explain(atChallenge(1)))).toBe(false);
    expect(isDiscoverDisplacementComplete(identify(atChallenge(3)))).toBe(false);
    const fourth = explain(atChallenge(3));
    expect(fourth.education.stage).toBe("explain");
    expect(isDiscoverDisplacementComplete(fourth)).toBe(true);
    expect(fourth.education.challengeIndex).toBe(3);
    expect(fourth.education.feedback).toBe("correct");
    expect(fourth.position).toEqual({ x: 2, y: -1 });
    const concept = send(fourth, { type: "continue" });
    expect(concept.education).toMatchObject({ stage: "concept", challengeIndex: 3, feedback: null });
    expect(concept.position).toEqual(fourth.position);
    expect(isDiscoverDisplacementComplete(concept)).toBe(true);
    for (const command of [{ type: "continue" }, { type: "check" }, { type: "choose", arrowId: "forward" },
      { type: "move", point: { x: 1, y: 2 } }] as const) expect(send(concept, command)).toBe(concept);
  });
  it("rejects stale Continue events from an earlier step of the same challenge", () => {
    const arrived = arrive(createDiscoverDisplacementState());
    const oldContinue = { type: "continue" as const, challengeId: "A1-C1", run: arrived.run, stage: arrived.education.stage };
    const choices = discoverDisplacementReducer(arrived, oldContinue);
    expect(discoverDisplacementReducer(choices, oldContinue)).toBe(choices);
    const correct = finishReveal(send(send(choices, { type: "choose", arrowId: "forward" }), { type: "check" }));
    expect(discoverDisplacementReducer(correct, oldContinue)).toBe(correct);
    expect(send(correct, { type: "continue" }).education.challengeIndex).toBe(1);
  });
  it("normal progression is forward-only and duplicate checks/answers/Continue cannot skip tasks", () => {
    let state = createDiscoverDisplacementState();
    for (let index = 0; index < 4; index++) {
      expect(state.education.challengeIndex).toBe(index);
      if (index < 3) {
      state = send(state, { type: "move", point: DISCOVER_CHALLENGES[index].end });
      const check = { type: "check" as const, challengeId: DISCOVER_CHALLENGES[index].id, run: state.run, stage: state.education.stage };
      state = discoverDisplacementReducer(state, check);
      expect(discoverDisplacementReducer(state, check)).toBe(state);
      state = send(state, { type: "continue" });
      }
      const choose = { type: "choose" as const, arrowId: (index === 3 ? "reverse" : "forward") as "forward" | "reverse", challengeId: DISCOVER_CHALLENGES[index].id, run: state.run, stage: state.education.stage };
      state = discoverDisplacementReducer(state, choose);
      expect(discoverDisplacementReducer(state, choose)).toBe(state);
      const arrowCheck = { ...choose, type: "check" as const };
      state = discoverDisplacementReducer(state, arrowCheck);
      expect(discoverDisplacementReducer(state, arrowCheck)).toBe(state);
      state = finishReveal(state);
      const advance = { type: "continue" as const, challengeId: DISCOVER_CHALLENGES[index].id, run: state.run, stage: state.education.stage };
      state = discoverDisplacementReducer(state, advance);
      expect(discoverDisplacementReducer(state, advance)).toBe(state);
      expect(state.education.challengeIndex).toBe(Math.min(index + 1, 3));
    }
    expect(isDiscoverDisplacementComplete(state)).toBe(true);
  });
  it.each(["move", "arrived", "identify", "explain", "concept"] as const)("Start over intentionally restores challenge one from %s", stage => {
    const state = stage === "move" ? atChallenge(1) : stage === "arrived" ? arrive(atChallenge(1))
      : stage === "identify" ? identify(atChallenge(1)) : stage === "explain" ? explain(atChallenge(3)) : send(explain(atChallenge(3)), { type: "continue" });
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
  it("distributes journeys across all four quadrants and crosses each axis", () => {
    const quadrants = new Set(DISCOVER_CHALLENGES.flatMap(c => [c.start, c.end]).map(p => `${Math.sign(p.x)},${Math.sign(p.y)}`));
    expect(quadrants).toEqual(new Set(["1,1", "-1,-1", "-1,1", "1,-1"]));
    expect(DISCOVER_CHALLENGES[1].start.y * DISCOVER_CHALLENGES[1].end.y).toBeLessThan(0);
    const diagonal = DISCOVER_CHALLENGES[2];
    expect(diagonal.start.x * diagonal.end.x).toBeLessThan(0); expect(diagonal.start.y * diagonal.end.y).toBeLessThan(0);
    expect(discoverJourney(DISCOVER_CHALLENGES[3])).toEqual({ start: diagonal.end, end: diagonal.start });
  });
  it.each([0, 1, 2, 3])("validates every selected operation for experience %s and derives progress only after evaluation", index => {
    const initial = identify(atChallenge(index));
    expect(discoverCompletedExperiences(initial)).toBe(index);
    for (const option of discoverArrowOptions(index)) {
      const state = send(send(initial, { type: "choose", arrowId: option.id }), { type: "check" });
      expect(state.education.feedback).toBeNull(); expect(discoverCompletedExperiences(state)).toBe(index);
      expect(state.education.submission!.arrow).toEqual(option);
      const result = finishReveal(state), correct = option.id === (index === 3 ? "reverse" : "forward");
      expect(result.education.stage).toBe(correct ? "explain" : "review");
      expect(discoverCompletedExperiences(result)).toBe(index + Number(correct));
      expect(discoverFeedbackMessage(result.education.feedback!, DISCOVER_CHALLENGES[index]).length).toBeGreaterThan(10);
      for (const p of [option.start, option.end]) {
        expect(p.x > DISCOVER_DOMAIN.xMin && p.x < DISCOVER_DOMAIN.xMax && p.y > DISCOVER_DOMAIN.yMin && p.y < DISCOVER_DOMAIN.yMax).toBe(true);
      }
    }
  });
  it.each([
    ["forward", { x: 1, y: 2 }, { x: 5, y: 2 }, { x: 3, y: 2 }, "correct", "explain"],
    ["reverse", { x: 5, y: 2 }, { x: 1, y: 2 }, { x: 3, y: 2 }, "reverse", "review"],
    ["origin", { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 2, y: 0 }, "origin", "review"],
  ] as const)("captures and reveals the submitted %s arrow without substituting the answer", (arrowId, start, end, midpoint, feedback, stage) => {
    const draft = send(identify(createDiscoverDisplacementState()), { type: "choose", arrowId });
    const checked = send(draft, { type: "check" });
    const submission = checked.education.submission!;
    expect(draft.education.submission).toBeUndefined();
    expect(checked.education).toMatchObject({ stage: "revealing", selectedArrow: arrowId, feedback: null });
    expect(submission.arrow).toEqual({ id: arrowId, start, end });
    for (const object of [submission, submission.arrow, submission.arrow.start, submission.arrow.end]) expect(Object.isFrozen(object)).toBe(true);
    expect(displacementReveal(submission.arrow.start, submission.arrow.end, 0).end).toEqual(start);
    expect(displacementReveal(submission.arrow.start, submission.arrow.end, 0.5).end).toEqual(midpoint);
    expect(displacementReveal(submission.arrow.start, submission.arrow.end, 1).end).toEqual(end);
    for (const command of [{ type: "check" }, { type: "continue" }, { type: "retry" }, { type: "choose", arrowId: "forward" }] as const) {
      expect(send(checked, command)).toBe(checked);
    }
    const result = finishReveal(checked);
    expect(result.education).toMatchObject({ stage, feedback, submission });
    expect(result.position).toEqual({ x: 5, y: 2 }); // The journey's B does not move to the submitted arrow.
    expect(send(result, { type: "finish-reveal", submissionId: submission.id })).toBe(result);
  });
  it("preserves a wrong result until explicit retry, retaining selection with a fresh submission identity", () => {
    const wrong = finishReveal(send(send(identify(createDiscoverDisplacementState()), { type: "choose", arrowId: "reverse" }), { type: "check" }));
    expect(send(wrong, { type: "check" })).toBe(wrong);
    expect(send(wrong, { type: "continue" })).toBe(wrong);
    const retry = send(wrong, { type: "retry" });
    expect(retry.education).toMatchObject({ stage: "identify", feedback: null, selectedArrow: "reverse" });
    const next = send(retry, { type: "check" });
    expect(next.education.submission!.id).toBe(wrong.education.submission!.id + 1);
    expect(send(next, { type: "finish-reveal", submissionId: wrong.education.submission!.id })).toBe(next);
    expect(finishReveal(next).education.feedback).toBe("reverse");
  });
  it.each([false, true])("reset cancels horizontal submission state before/after evaluation (%s)", evaluated => {
    let state = send(send(identify(createDiscoverDisplacementState()), { type: "choose", arrowId: "origin" }), { type: "check" });
    if (evaluated) state = finishReveal(state);
    const late = { type: "finish-reveal" as const, submissionId: state.education.submission!.id,
      challengeId: "A1-C1", run: state.run, stage: "revealing" as const };
    const reset = send(state, { type: "reset" });
    const next = send(send(identify(reset), { type: "choose", arrowId: "forward" }), { type: "check" });
    expect(reset.education.submission).toBeUndefined();
    expect(discoverDisplacementReducer(next, late)).toBe(next);
    expect(finishReveal(next).education.feedback).toBe("correct");
  });
  it.each([1, 2])("uses the submitted-answer lifecycle for challenge %s", index => {
    const choices = identify(atChallenge(index));
    const wrong = send(send(choices, { type: "choose", arrowId: "reverse" }), { type: "check" });
    expect(wrong.education).toMatchObject({ stage: "revealing", feedback: null });
    const retry = send(finishReveal(wrong), { type: "retry" });
    const correct = finishReveal(send(send(retry, { type: "choose", arrowId: "forward" }), { type: "check" }));
    expect(correct.education).toMatchObject({ stage: "explain", feedback: "correct" });
    expect(correct.education.submission!.arrow.id).toBe("forward");
  });
  it.each([
    [0, { x: 3, y: 2 }], [1, { x: -2, y: 0.5 }], [2, { x: 0, y: 0.5 }], [3, { x: 0, y: 0.5 }],
  ] as const)("keeps A fixed and grows linearly to the exact B for challenge %s", (index, midpoint) => {
    const { start, end } = discoverJourney(DISCOVER_CHALLENGES[index]);
    const config = { durationMs: DISCOVER_REVEAL_DURATION_MS, maxFrameMs: 100 };
    expect(config.durationMs).toBe(700);
    let timeline = playbackReducer(createPlaybackState(), { type: "play" }, config);
    expect(displacementReveal(start, end, timeline.position)).toMatchObject({ start, end: start });
    const zero = displacementReveal(start, end, 0).vector; expect(zero.x === 0 && zero.y === 0).toBe(true);
    for (let i = 0; i < 7; i++) timeline = playbackReducer(timeline, { type: "advance", elapsedMs: 100 }, config);
    expect(timeline).toMatchObject({ status: "completed", position: 1 });
    expect(displacementReveal(start, end, 0.5)).toMatchObject({ start, end: midpoint });
    expect(displacementReveal(start, end, timeline.position)).toMatchObject({ start, end });
    expect(isDiscoverDisplacementComplete(atChallenge(index))).toBe(false); // Frames never answer the question.
  });
});
