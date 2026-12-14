import { describe, expect, it } from "vitest";
import { createDisplacementPrediction, displacementPredictionOptions, displacementPredictionReducer as reduce, displacementPredictionFeedback, evaluateDisplacementPrediction, type DisplacementPredictionState, type PredictionCommand } from "./displacementPrediction";
const send = (s: DisplacementPredictionState, command: PredictionCommand) => reduce(s, { ...command, run: s.run, stage: s.stage });
const submitted = (direction: "outward" | "return", id: "forward" | "reverse" | "origin") => send(send(createDisplacementPrediction(direction), { type: "choose", id }), { type: "check" });
describe("Group A submitted displacement", () => {
  it("uses exactly the approved A→B, B→A, O→B geometries", () => {
    expect(displacementPredictionOptions()).toEqual([
      { id: "forward", start: { x: 1, y: 1 }, end: { x: 5, y: 4 } },
      { id: "reverse", start: { x: 5, y: 4 }, end: { x: 1, y: 1 } },
      { id: "origin", start: { x: 0, y: 0 }, end: { x: 5, y: 4 } },
    ]);
    expect(displacementPredictionOptions().every(a => Object.isFrozen(a) && Object.isFrozen(a.start) && Object.isFrozen(a.end))).toBe(true);
  });
  it.each([
    ["outward", "forward", true, { x: 4, y: 3 }], ["outward", "reverse", false, { x: -4, y: -3 }], ["outward", "origin", false, { x: 5, y: 4 }],
    ["return", "forward", false, { x: 4, y: 3 }], ["return", "reverse", true, { x: -4, y: -3 }], ["return", "origin", false, { x: 5, y: 4 }],
  ] as const)("evaluates %s / %s without correcting geometry", (direction, id, correct, vector) => {
    const s = submitted(direction, id);
    expect(s.stage).toBe("animating"); expect(s.submission).toMatchObject({ correct, vector });
    expect(displacementPredictionFeedback(s)).toBeNull();
    const final = send(s, { type: "finish", submissionId: s.submission!.id });
    expect(final.stage).toBe("evaluated"); expect(final.submission).toBe(s.submission);
    expect(displacementPredictionFeedback(final)).not.toBeNull();
  });
  it("has no submission or evaluation on selection, and rejects an empty Check", () => {
    const s = createDisplacementPrediction(); expect(send(s, { type: "check" })).toBe(s);
    const chosen = send(s, { type: "choose", id: "origin" });
    expect(chosen.submission).toBeNull(); expect(displacementPredictionFeedback(chosen)).toBeNull();
  });
  it("freezes submission, blocks conflicting choices and duplicate submissions during animation", () => {
    const s = submitted("outward", "reverse");
    expect(Object.isFrozen(s.submission)).toBe(true);
    expect(send(s, { type: "choose", id: "forward" })).toBe(s);
    expect(send(s, { type: "check" })).toBe(s);
    expect(send(s, { type: "retry" })).toBe(s);
    expect(send(s, { type: "finish", submissionId: 99 })).toBe(s);
  });
  it("retains wrong geometry until retry, retains selection, and gives later attempts fresh identities", () => {
    let s = submitted("outward", "origin"); const first = s.submission!;
    s = send(s, { type: "finish", submissionId: first.id });
    expect(displacementPredictionFeedback(s)).toContain("different displacement");
    s = send(s, { type: "retry" }); expect(s.selection).toBe("origin"); expect(s.submission).toBeNull();
    s = send(s, { type: "choose", id: "forward" }); s = send(s, { type: "check" });
    expect(s.submission!.id).toBe(first.id + 1);
    expect(send(s, { type: "finish", submissionId: first.id })).toBe(s);
  });
  it("resets during animation and ignores callbacks from the old run/stage", () => {
    const s = submitted("return", "reverse"), reset = send(s, { type: "reset" });
    expect(reset).toEqual({ ...createDisplacementPrediction("return"), run: 1 });
    expect(reduce(reset, { type: "finish", submissionId: s.submission!.id, stage: "animating", run: s.run })).toBe(reset);
    expect(reduce(reset, { type: "reset", stage: "predict", run: 0 })).toBe(reset);
  });
  it("does not imply translated equivalent free vectors are invalid", () => {
    const opposite = send(submitted("outward", "reverse"), { type: "finish", submissionId: 1 });
    expect(displacementPredictionFeedback(opposite)).toContain("opposite displacement");
    expect(evaluateDisplacementPrediction("outward", "origin").vector).toEqual({ x: 5, y: 4 });
  });
  it("validates unexpected configuration without accepting an unrecognized selection", () => {
    expect(() => createDisplacementPrediction("invalid" as any)).toThrow(RangeError);
    expect(() => evaluateDisplacementPrediction("outward", "invalid" as any)).toThrow(RangeError);
    const state = createDisplacementPrediction(); expect(send(state, { type: "choose", id: "invalid" as any })).toBe(state);
  });
  it("is deterministic, leaves input untouched and keeps instances independent", () => {
    const s = Object.freeze(createDisplacementPrediction());
    expect(send(s, { type: "choose", id: "forward" })).toEqual(send(s, { type: "choose", id: "forward" }));
    expect(s).toEqual(createDisplacementPrediction()); expect(createDisplacementPrediction()).not.toBe(s);
  });
});
