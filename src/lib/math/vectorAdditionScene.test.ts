import { describe, expect, it } from "vitest";
import { additionMovementPoint, additionPredictionScene, vectorAdditionScene } from "./vectorAdditionScene";
import type { Vector2 } from "./vectors";

const examples = [
  { name: "ordinary", start: { x: 0, y: 0 }, addends: [{ x: 3, y: 0 }, { x: 2, y: 2 }] as const, B: { x: 3, y: 0 }, C: { x: 5, y: 2 }, D: { x: 2, y: 2 }, r: { x: 5, y: 2 } },
  { name: "cancellation", start: { x: 0, y: 0 }, addends: [{ x: 3, y: -2 }, { x: -3, y: 2 }] as const, B: { x: 3, y: -2 }, C: { x: 0, y: 0 }, D: { x: -3, y: 2 }, r: { x: 0, y: 0 } },
  { name: "signed translated", start: { x: 1, y: -2 }, addends: [{ x: -2, y: 3 }, { x: 1, y: -1 }] as const, B: { x: -1, y: 1 }, C: { x: 0, y: 0 }, D: { x: 2, y: -3 }, r: { x: -1, y: 2 } },
  { name: "zero first", start: { x: 2, y: 1 }, addends: [{ x: 0, y: 0 }, { x: -3, y: 2 }] as const, B: { x: 2, y: 1 }, C: { x: -1, y: 3 }, D: { x: -1, y: 3 }, r: { x: -3, y: 2 } },
  { name: "zero second", start: { x: 2, y: 1 }, addends: [{ x: -3, y: 2 }, { x: 0, y: 0 }] as const, B: { x: -1, y: 3 }, C: { x: -1, y: 3 }, D: { x: 2, y: 1 }, r: { x: -3, y: 2 } },
  { name: "all zero", start: { x: 1, y: 2 }, addends: [{ x: 0, y: 0 }, { x: 0, y: 0 }] as const, B: { x: 1, y: 2 }, C: { x: 1, y: 2 }, D: { x: 1, y: 2 }, r: { x: 0, y: 0 } },
];
describe("Pure addition geometry", () => {
  it.each(examples)("derives independent expected geometry: $name", example => {
    const scene = vectorAdditionScene(example);
    expect(scene.A).toEqual(example.start); expect(scene.B).toEqual(example.B);
    expect(scene.C).toEqual(example.C); expect(scene.resultant).toEqual(example.r);
    expect(scene.reversedIntermediate).toEqual(example.D);
    expect(scene.reversed[1].end).toEqual(example.C);
    expect(scene.forward.map(a => [a.start, a.end])).toEqual([[example.start, example.B], [example.B, example.C]]);
  });
  it("agrees with independently calculated component sums for all 2,401 operand pairs", () => {
    for (let ux = -3; ux <= 3; ux++) for (let uy = -3; uy <= 3; uy++) for (let vx = -3; vx <= 3; vx++) for (let vy = -3; vy <= 3; vy++) {
      const scene = vectorAdditionScene({ start: { x: 0, y: 0 }, addends: [{ x: ux, y: uy }, { x: vx, y: vy }] });
      expect(scene.resultant).toEqual({ x: ux + vx, y: uy + vy });
      expect(scene.C).toEqual(scene.reversed[1].end);
    }
  });
  it("keeps wrong submitted geometry distinct and immutable without clamping", () => {
    const input = { start: { x: 1, y: 1 }, addends: [{ x: 3, y: 0 }, { x: 2, y: 2 }] as [Vector2, Vector2] };
    const scene = vectorAdditionScene(input), vector = { x: -6, y: 6 }, prediction = additionPredictionScene(scene, vector);
    expect(prediction.end).toEqual({ x: -5, y: 7 });
    vector.x = 5; input.start.x = 9; input.addends[0].x = 0;
    expect(prediction.vector).toEqual({ x: -6, y: 6 }); expect(scene.A).toEqual({ x: 1, y: 1 });
    expect(Object.isFrozen(scene.forward[0])).toBe(true); expect(Object.isFrozen(prediction.end)).toBe(true);
  });
  it("interpolates exact segment endpoints and cancellation midpoint", () => {
    expect(additionMovementPoint({ x: 3, y: -2 }, { x: 0, y: 0 }, 0.5)).toEqual({ x: 1.5, y: -1 });
    expect(additionMovementPoint({ x: 3, y: -2 }, { x: 0, y: 0 }, 1)).toEqual({ x: 0, y: 0 });
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite geometry %s", value => {
    expect(() => vectorAdditionScene({ start: { x: value, y: 0 }, addends: [{ x: 1, y: 0 }, { x: 0, y: 1 }] })).toThrow(RangeError);
    expect(() => vectorAdditionScene({ start: { x: 0, y: 0 }, addends: [{ x: value, y: 0 }, { x: 0, y: 1 }] })).toThrow(RangeError);
    expect(() => additionMovementPoint({ x: 0, y: 0 }, { x: 1, y: 0 }, value)).toThrow(RangeError);
  });
  it("rejects overflowing derived results", () => {
    expect(() => vectorAdditionScene({ start: { x: Number.MAX_VALUE, y: 0 }, addends: [{ x: Number.MAX_VALUE, y: 0 }, { x: 0, y: 0 }] })).toThrow(RangeError);
    expect(() => vectorAdditionScene({ start: { x: 0, y: 0 }, addends: [{ x: Number.MAX_VALUE, y: 0 }, { x: Number.MAX_VALUE, y: 0 }] })).toThrow(RangeError);
    expect(() => vectorAdditionScene({ start: { x: 1e308, y: 0 }, addends: [{ x: -1e308, y: 0 }, { x: 1e308, y: 0 }] })).toThrow(RangeError); // Forward fits; reversed intermediate overflows.
  });
});
