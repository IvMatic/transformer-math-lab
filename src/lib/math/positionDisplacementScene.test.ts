import { describe, expect, it } from "vitest";
import { positionDisplacementScene as scene } from "./positionDisplacementScene";
const A = Object.freeze({ x: 1, y: 1 }), B = Object.freeze({ x: 5, y: 4 });
describe("Shared position/displacement scene", () => {
  it("begins at A without a revealed arrow or notation", () => {
    expect(scene(A, B, 0)).toMatchObject({ point: A, showArrow: false, showNotation: false, phase: "movement" });
  });
  it("moves A→B, reveals AB, adds notation, then reverses B→A", () => {
    expect(scene(A, B, 0.15).point).toEqual({ x: 3, y: 2.5 });
    expect(scene(A, B, 0.3)).toMatchObject({ point: B, showArrow: true, arrow: { start: A, vector: { x: 0, y: 0 } } });
    expect(scene(A, B, 0.425).arrow.vector.x).toBeCloseTo(2, 14);
    expect(scene(A, B, 0.55)).toMatchObject({ showNotation: true, arrow: { vector: { x: 4, y: 3 }, end: B } });
    expect(scene(A, B, 0.7)).toMatchObject({ returning: true, point: B, arrow: { start: B } });
    expect(scene(A, B, 1)).toMatchObject({ point: A, arrow: { start: B, end: A, vector: { x: -4, y: -3 } } });
  });
  it.each([0.3, 0.55, 0.7, 0.95])("has continuous point motion across boundary %s", u => {
    const before = scene(A, B, u - 1e-10).point, after = scene(A, B, u + 1e-10).point;
    expect(before.x).toBeCloseTo(after.x, 7); expect(before.y).toBeCloseTo(after.y, 7);
  });
  it.each([{ x: -3, y: 2 }, { x: 3, y: -2 }, { x: 0, y: 4 }, { x: -4, y: 0 }, { x: 0, y: 0 }])("handles signed/zero components %o", v => {
    const zero = { x: 0, y: 0 }, final = scene(zero, v, 1);
    expect(final.point).toEqual(zero); expect(final.arrow.start).toBe(v);
    expect(final.arrow.vector.x).toBeCloseTo(-v.x, 14); expect(final.arrow.vector.y).toBeCloseTo(-v.y, 14);
  });
  it("clamps finite progress without mutation and is deterministic", () => {
    expect(scene(A, B, -10)).toEqual(scene(A, B, 0)); expect(scene(A, B, 10)).toEqual(scene(A, B, 1));
    expect(scene(A, B, 0.8)).toEqual(scene(A, B, 0.8)); expect(A).toEqual({ x: 1, y: 1 });
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite inputs %s", n => {
    expect(() => scene(A, B, n)).toThrow(RangeError);
    expect(() => scene({ x: n, y: 0 }, B, 0)).toThrow(RangeError);
    expect(() => scene(A, { x: 0, y: n }, 1)).toThrow(RangeError);
  });
});
