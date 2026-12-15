import { describe, expect, it } from "vitest";
import { COMPONENT_VALUES, DESTINATIONS, SIGNED_VECTORS, createGroupBState, evaluateGroupB, groupBFeedback, groupBReady, groupBReducer, type GroupBCommand, type GroupBKind, type GroupBState } from "./vectorComponents";
const send = (s: GroupBState, command: GroupBCommand) => groupBReducer(s, { ...command, run: s.run, stage: s.stage });
const components = (x: number, y: number) => send(send(createGroupBState("components"), { type: "component", value: x }), { type: "component", value: y });
const finish = (s: GroupBState) => send(s, { type: "finish", id: s.submission!.id });

describe("Lesson 01 Group B mathematics and submissions", () => {
  it("preserves null versus zero and independently revisable component slots", () => {
    let s = createGroupBState("components"); expect(groupBReady(s.draft)).toBe(false);
    s = send(s, { type: "component", value: 0 }); expect(s.draft).toMatchObject({ values: [0, null], active: 1 });
    expect(groupBReady(s.draft)).toBe(false);
    s = send(s, { type: "component", value: 0 }); expect(groupBReady(s.draft)).toBe(true);
    s = send(send(s, { type: "slot", index: 0 }), { type: "component", value: -6 });
    expect(s.draft).toMatchObject({ values: [-6, 0] }); expect(s.submission).toBeNull();
  });
  it("exhaustively evaluates all 169 permitted component pairs without correcting or clamping", () => {
    expect(COMPONENT_VALUES).toEqual([-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6]);
    let correct = 0;
    for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) {
      const s = send(components(x, y), { type: "check" });
      expect(s.submission).toMatchObject({ start: { x: 1, y: 1 }, vector: { x, y }, end: { x: 1+x, y: 1+y }, correct: x === 4 && y === 3 });
      expect(groupBFeedback(s)).toBeNull();
      expect(Object.isFrozen(s.submission)).toBe(true);
      if (s.submission?.correct) correct++;
    }
    expect(correct).toBe(1);
  });
  it("exhaustively validates all 16 signed-vector subsets, including partial and extra answers", () => {
    for (let mask = 0; mask < 16; mask++) {
      let s = createGroupBState("signed");
      SIGNED_VECTORS.forEach((v, i) => { if (mask & (1 << i)) s = send(s, { type: "toggle", id: v.id }); });
      if (mask === 0) { expect(send(s, { type: "check" })).toBe(s); continue; }
      s = send(s, { type: "check" }); expect(s.submission?.correct).toBe(mask === 9);
      expect(groupBFeedback(s)).toBeNull();
      s = finish(s); expect(groupBFeedback(s)).toContain(mask === 9 ? "not equal" : "negative first component");
    }
  });
  it("supports deselection and answer-order independent exact sets", () => {
    let s = createGroupBState("signed");
    s = send(send(s, { type: "toggle", id: "left-two" }), { type: "toggle", id: "left-four" });
    expect(send(s, { type: "check" }).submission?.correct).toBe(true);
    s = send(s, { type: "toggle", id: "left-two" }); expect(s.draft).toMatchObject({ selected: ["left-four"] });
  });
  it.each([
    ["correct", { x: 0, y: 1 }, { x: 3, y: -2 }, true],
    ["too-far", { x: 3, y: -1 }, { x: 6, y: -4 }, false],
    ["vertical-only", { x: -3, y: 1 }, { x: 0, y: -2 }, false],
    ["horizontal-only", { x: 0, y: 3 }, { x: 3, y: 0 }, false],
  ] as const)("captures the actual submitted destination %s", (id, end, vector, correct) => {
    const s = send(send(createGroupBState("destination"), { type: "destination", id }), { type: "check" });
    expect(s.submission).toMatchObject({ start: { x: -3, y: 3 }, end, vector, correct });
    expect(groupBFeedback(finish(s))).toContain(correct ? "(0, 1)" : "reference change is (3, −2)");
    expect(DESTINATIONS.map(d => d.point)).toEqual([{x:0,y:1},{x:3,y:-1},{x:-3,y:1},{x:0,y:3}]);
  });
  it.each([NaN, Infinity, -Infinity, 6.1, -7, 7])("rejects invalid component selection %s", value => {
    const s = createGroupBState("components"); expect(send(s, { type: "component", value })).toBe(s);
    expect(() => evaluateGroupB({ kind: "components", values: [value, 0], active: 0 })).toThrow(RangeError);
  });
  it.each(["components", "signed", "destination"] as const)("guards %s lifecycle, retry, reset and stale callbacks", kind => {
    let s = kind === "components" ? components(-6, 6) : kind === "signed" ? send(createGroupBState(kind), { type: "toggle", id: "right-four" }) : send(createGroupBState(kind), { type: "destination", id: "too-far" });
    const draft = s.draft; s = send(s, { type: "check" }); const submitted = s;
    expect(send(s, { type: "check" })).toBe(s); expect(send(s, { type: "component", value: 4 })).toBe(s);
    expect(send(s, { type: "toggle", id: "left-four" })).toBe(s); expect(send(s, { type: "destination", id: "correct" })).toBe(s);
    expect(send(s, { type: "finish", id: 99 })).toBe(s);
    s = finish(s); expect(s.submission).toBe(submitted.submission);
    expect(groupBFeedback(s)).not.toBeNull(); s = send(s, { type: "retry" });
    expect(s.draft).toBe(draft); expect(s.submission).toBeNull(); expect(groupBReady(s.draft)).toBe(true);
    s = send(s, { type: "check" }); expect(s.submission!.id).toBe(2);
    const reset = send(s, { type: "reset" }); expect(reset).toEqual({ ...createGroupBState(kind), run: 1 });
    expect(groupBReducer(reset, { type: "finish", id: s.submission!.id, stage: "animating", run: 0 })).toBe(reset);
  });
  it("validates malformed external configurations and leaves inputs untouched", () => {
    for (const values of [[], [4], [4, 3, 0]]) {
      const draft = { kind: "components" as const, values: values as unknown as readonly [number, number], active: 0 as const };
      expect(groupBReady(draft)).toBe(false); expect(() => evaluateGroupB(draft)).toThrow(RangeError);
    }
    expect(() => createGroupBState("other" as GroupBKind)).toThrow(RangeError);
    expect(() => evaluateGroupB({ kind: "signed", selected: ["left-four", "left-four"] })).toThrow(RangeError);
    expect(() => evaluateGroupB({ kind: "destination", selected: "other" as any })).toThrow(RangeError);
    expect(() => evaluateGroupB({ kind: "signed", selected: ["other" as any] })).toThrow(RangeError);
    const s = Object.freeze(components(4,3)); Object.freeze(s.draft);
    expect(send(s, {type:"check"})).toEqual(send(s, {type:"check"})); expect(s.submission).toBeNull();
    expect(send(createGroupBState("signed"), {type:"toggle",id:"other" as any})).toEqual(createGroupBState("signed"));
  });
});
