import { describe, expect, it } from "vitest";
import { createMovementState, constrainMovementPoint, reachedMovementDestination, movementReducer as reduce, MOVEMENT_INITIAL, MOVEMENT_DESTINATION as target, MOVEMENT_TOLERANCE } from "./movement";

describe("Movement activity state and destination checking", () => {
  it("starts away from the destination with no feedback", () => {
    expect(createMovementState()).toEqual({ point: MOVEMENT_INITIAL, hasInput: false, feedback: null });
    expect(reachedMovementDestination(MOVEMENT_INITIAL)).toBe(false);
    expect(Object.isFrozen(target)).toBe(true);
  });
  it("checks Euclidean distance, including decimal boundary roundoff", () => {
    expect(reachedMovementDestination(target)).toBe(true);
    expect(reachedMovementDestination({ x: target.x, y: target.y + MOVEMENT_TOLERANCE })).toBe(true);
    expect(reachedMovementDestination({ x: target.x + 0.2, y: target.y + 0.2 })).toBe(true);
    expect(reachedMovementDestination({ x: target.x + 0.3, y: target.y + 0.3 })).toBe(false);
    expect(reachedMovementDestination({ x: target.x, y: target.y + MOVEMENT_TOLERANCE + 0.0001 })).toBe(false);
  });
  it("uses the same bounded tenths for pointer and keyboard updates", () => {
    expect(constrainMovementPoint({ x: 100, y: -100 })).toEqual({ x: 6, y: 0 });
    expect(constrainMovementPoint({ x: -1.26, y: 0.24 })).toEqual({ x: 0, y: 0.2 });
    const pointer = reduce(createMovementState(), { type: "move", point: { x: 1.26, y: 1 } });
    const keyboard = reduce(createMovementState(), { type: "component", axis: "x", value: 1.26 });
    expect(pointer.point).toEqual(keyboard.point);
  });
  it("evaluates only on Check and clears either submitted result after edits", () => {
    const wrong = reduce(reduce(createMovementState(), { type: "move", point: { x: 2, y: 1 } }), { type: "check" });
    expect(wrong.feedback).toBe(false);
    const moved = reduce(wrong, { type: "move", point: target });
    expect(moved.feedback).toBeNull();
    const correct = reduce(moved, { type: "check" });
    expect(correct.feedback).toBe(true);
    expect(reduce(correct, { type: "component", axis: "y", value: 0 }).feedback).toBeNull();
    expect(correct.point).toEqual(target);
  });
  it("translates the latest authoritative point without mutating state", () => {
    const original = Object.freeze(createMovementState()); Object.freeze(original.point);
    const first = reduce(original, { type: "translate", displacement: { x: 0.1, y: 0 } });
    const next = reduce(first, { type: "translate", displacement: { x: 0, y: 0.1 } });
    expect(next).toEqual({ point: { x: 1.1, y: 1.1 }, hasInput: true, feedback: null });
    expect(original).toEqual(createMovementState());
  });
  it.each([
    [{ x: 0.1, y: 0 }, { x: 6, y: 1 }], [{ x: -0.1, y: 0 }, { x: 0, y: 1 }],
    [{ x: 0, y: 0.1 }, { x: 1, y: 5 }], [{ x: 0, y: -0.1 }, { x: 1, y: 0 }],
  ])("clamps repeated directional displacement %o", (displacement, expected) => {
    let state = reduce(createMovementState(), { type: "check" });
    for (let i = 0; i < 100; i++) state = reduce(state, { type: "translate", displacement });
    expect(state).toEqual({ point: expected, hasInput: true, feedback: null });
  });
  it("restores initial position and clears feedback without mutating state or the destination", () => {
    const original = Object.freeze(createMovementState()); Object.freeze(original.point);
    const moved = reduce(original, { type: "move", point: Object.freeze({ ...target }) });
    expect(reduce(reduce(moved, { type: "check" }), { type: "reset" })).toEqual(createMovementState());
    expect(original.point).toEqual(MOVEMENT_INITIAL); expect(target).toEqual({ x: 5, y: 4 });
  });
  it("permits unlimited checks and independent instances", () => {
    let a = reduce(createMovementState(), { type: "translate", displacement: { x: 0.1, y: 0 } }); const b = createMovementState();
    for (let i = 0; i < 50; i++) a = reduce(a, { type: "check" });
    expect(a.feedback).toBe(false); expect(b.feedback).toBeNull();
    expect(reduce(reduce(a, { type: "move", point: target }), { type: "check" }).feedback).toBe(true);
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite positions %s without changing existing state", value => {
    const before = createMovementState();
    expect(() => reduce(before, { type: "move", point: { x: value, y: 0 } })).toThrow(RangeError);
    expect(() => reduce(before, { type: "component", axis: "y", value })).toThrow(RangeError);
    expect(() => reduce(before, { type: "translate", displacement: { x: value, y: 0 } })).toThrow(RangeError);
    expect(() => reachedMovementDestination({ x: 0, y: value })).toThrow(RangeError);
    expect(before).toEqual(createMovementState());
  });
  it("rejects unanswered checks and ignores moves that snap to the same position", () => {
    const initial = createMovementState();
    expect(reduce(initial, { type: "check" })).toBe(initial);
    expect(reduce(initial, { type: "move", point: { x: 1.01, y: 1.01 } })).toBe(initial);
    expect(reduce(initial, { type: "translate", displacement: { x: 0, y: 0 } })).toBe(initial);
    const boundary = reduce(initial, { type: "move", point: { x: 6, y: 5 } });
    const checked = reduce(boundary, { type: "check" });
    expect(reduce(checked, { type: "translate", displacement: { x: 1, y: 1 } })).toBe(checked);
  });
  it("enables Check for any genuine edit and retains readiness on returning to the start", () => {
    const initial = createMovementState();
    const edited = reduce(initial, { type: "component", axis: "x", value: 1.1 });
    expect(edited.hasInput).toBe(true); expect(edited.feedback).toBeNull();
    const returned = reduce(edited, { type: "move", point: MOVEMENT_INITIAL });
    expect(returned.hasInput).toBe(true);
    expect(reduce(returned, { type: "check" }).feedback).toBe(false);
    expect(reduce(returned, { type: "reset" })).toEqual(initial);
  });
});
