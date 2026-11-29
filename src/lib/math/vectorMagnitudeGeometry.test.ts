import { describe, expect, it } from "vitest";
import { vectorMagnitudeGeometry } from "./vectorMagnitudeGeometry";
import { constrainLaboratoryVector, vectorLaboratoryReducer } from "./vectorLaboratory";
import type { Vector2 } from "./vectors";

function area(points: readonly Vector2[]) {
  return Math.abs(points.reduce((sum, p, i) => {
    const q = points[(i + 1) % points.length];
    return sum + p.x * q.y - p.y * q.x;
  }, 0)) / 2;
}

describe("Euclidean magnitude geometry in an orthonormal basis", () => {
  it.each([[3, 4, 5], [-3, 4, 5], [3, -4, 5], [-3, -4, 5], [1.5, -2, 2.5], [0, -4, 4], [-3, 0, 3], [0, 0, 0]])(
    "derives lengths and areas for (%s,%s)", (x, y, length) => {
      const g = vectorMagnitudeGeometry({ x, y });
      expect(g.magnitude).toBeCloseTo(length, 12);
      expect(g.xLength).toBe(Math.abs(x));
      expect(g.yLength).toBe(Math.abs(y));
      expect(g.xSquared).toBeCloseTo(x * x, 12);
      expect(g.ySquared).toBeCloseTo(y * y, 12);
      expect(g.squaredMagnitude).toBeCloseTo(length * length, 12);
      for (const [square, side] of [[g.horizontalSquare, Math.abs(x)], [g.verticalSquare, Math.abs(y)]] as const) {
        if (side === 0) expect(square).toBeNull();
        else {
          expect(area(square!)).toBeCloseTo(side * side, 12);
          for (let i = 0; i < 4; i++) {
            const p = square![i], q = square![(i + 1) % 4], r = square![(i + 2) % 4];
            expect(Math.hypot(q.x - p.x, q.y - p.y)).toBeCloseTo(side, 12);
            expect((q.x - p.x) * (r.x - q.x) + (q.y - p.y) * (r.y - q.y)).toBeCloseTo(0, 12);
          }
        }
      }
      if (x === 0 || y === 0) {
        expect(g.triangle).toBeNull();
        expect(g.rightAngle).toBeNull();
      } else {
        expect(g.triangle).toEqual([{ x: 0, y: 0 }, { x, y: 0 }, { x, y }]);
        expect(area(g.triangle!)).toBeCloseTo(Math.abs(x * y) / 2, 12);
        expect(g.rightAngle).toHaveLength(3);
      }
    }
  );
  it("preserves magnitude when both components reverse", () => {
    const a = vectorMagnitudeGeometry({ x: 1.7, y: -3.1 });
    const b = vectorMagnitudeGeometry({ x: -1.7, y: 3.1 });
    expect(a.magnitude).toBe(b.magnitude);
    expect(a.squaredMagnitude).toBe(b.squaredMagnitude);
  });
  it.each([-2, -1, 0, 0.5, 2])("scales magnitude by the absolute scalar %s", (k) => {
    const original = vectorMagnitudeGeometry({ x: 1.2, y: -2.4 });
    const scaled = vectorMagnitudeGeometry({ x: k * 1.2, y: k * -2.4 });
    expect(scaled.magnitude).toBeCloseTo(Math.abs(k) * original.magnitude, 12);
  });
  it("gives equal magnitudes on the 3–4–5 circle", () => {
    for (const v of [{ x: 3, y: 4 }, { x: 0, y: 5 }, { x: -5, y: 0 }]) {
      expect(vectorMagnitudeGeometry(v).magnitude).toBe(5);
    }
  });
  it("keeps squares and right-angle marks in bounds across signs and zero components", () => {
    for (let x = -5; x <= 5; x += 0.5) for (let y = -5; y <= 5; y += 0.5) {
      const g = vectorMagnitudeGeometry({ x, y });
      for (const points of [g.horizontalSquare, g.verticalSquare, g.triangle, g.rightAngle]) {
        for (const p of points ?? []) {
          expect(Math.abs(p.x)).toBeLessThanOrEqual(5);
          expect(Math.abs(p.y)).toBeLessThanOrEqual(5);
        }
      }
      expect(g.magnitude).toBeLessThan(8); // Equal-length circle fits [-8,8]².
    }
  });
  it("keeps the right-angle mark inside very small triangles", () => {
    const g = vectorMagnitudeGeometry({ x: -0.1, y: 0.2 });
    for (const p of g.rightAngle!) {
      expect(p.x).toBeGreaterThanOrEqual(-0.1);
      expect(p.x).toBeLessThanOrEqual(0);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(0.2);
    }
  });
  it.each([NaN, Infinity, -Infinity, 1e200])("rejects nonfinite inputs or squared results (%s)", (value) => {
    expect(() => vectorMagnitudeGeometry({ x: value, y: 0 })).toThrow(RangeError);
    expect(() => vectorMagnitudeGeometry({ x: 0, y: value })).toThrow(RangeError);
  });
  it("derives all results from normalized drag/slider state and restores the 3–4–5 start", () => {
    const initialVector = Object.freeze({ x: 3, y: 4 });
    let state = constrainLaboratoryVector(initialVector);
    state = vectorLaboratoryReducer(state, { type: "set", vector: { x: -8, y: 4.73 } });
    expect(state).toEqual({ x: -5, y: 4.7 });
    expect(vectorMagnitudeGeometry(state).magnitude).toBeCloseTo(Math.hypot(-5, 4.7), 12);
    state = vectorLaboratoryReducer(state, { type: "component", axis: "y", value: 0 });
    expect(vectorMagnitudeGeometry(state).magnitude).toBe(5);
    state = vectorLaboratoryReducer(state, { type: "component", axis: "x", value: 0 });
    expect(vectorMagnitudeGeometry(state).magnitude).toBe(0);
    state = vectorLaboratoryReducer(state, { type: "reset", initialVector });
    expect(state).toEqual(initialVector);
    expect(vectorMagnitudeGeometry(state).magnitude).toBe(5);
  });
});
