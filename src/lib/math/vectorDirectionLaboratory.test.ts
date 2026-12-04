import { describe, expect, it } from "vitest";
import {
  normalizeAngle, degreesToRadians, radiansToDegrees, polarToVector, vectorToPolar,
  unitDirectionVector, scaleDirectionVector, constrainDirectionVector, directionComponentLimit,
  directionLaboratoryReducer as reduce,
} from "./vectorDirectionLaboratory";
import { vectorMagnitude } from "./vectors";

const TOLERANCE = 1e-12; // Absolute mathematical-unit/radian tolerance in this bounded laboratory.
const tau = 2 * Math.PI;

describe("Numerically stable unit direction", () => {
  // Dimensionless magnitude error and angular error in radians for these fixtures.
  const unitTolerance = 8 * Number.EPSILON;
  it.each([
    [Number.MIN_VALUE, Number.MIN_VALUE],
    [Number.MIN_VALUE, 2 * Number.MIN_VALUE],
    [3 * Number.MIN_VALUE, Number.MIN_VALUE],
    [-Number.MIN_VALUE, Number.MIN_VALUE],
    [Number.MIN_VALUE, -Number.MIN_VALUE],
    [-Number.MIN_VALUE, -2 * Number.MIN_VALUE],
    [Number.MIN_VALUE, 0], [-Number.MIN_VALUE, 0],
    [0, Number.MIN_VALUE], [0, -Number.MIN_VALUE],
    [2 ** -1022, Number.MIN_VALUE],
    [1e308, 1e308],
    [Number.MAX_VALUE, Number.MAX_VALUE],
    [-Number.MAX_VALUE, Number.MAX_VALUE],
    [Number.MAX_VALUE, Number.MAX_VALUE / 2],
    [Number.MAX_VALUE, Number.MIN_VALUE],
    [3, 4], [-3, -4], [1.25, -2.5], [1, -0],
  ])("returns a finite unit vector with the same direction for (%s, %s)", (x, y) => {
    const vector = Object.freeze({ x, y });
    const unit = unitDirectionVector(vector)!;
    expect(unit).not.toBeNull();
    expect(Number.isFinite(unit.x) && Number.isFinite(unit.y)).toBe(true);
    expect(Math.abs(Math.hypot(unit.x, unit.y) - 1)).toBeLessThanOrEqual(unitTolerance);
    const angleDifference = Math.atan2(unit.y, unit.x) - Math.atan2(y, x);
    // Circular difference also works at the -π/π boundary and for signed zeros.
    expect(Math.abs(Math.atan2(Math.sin(angleDifference), Math.cos(angleDifference)))).toBeLessThanOrEqual(unitTolerance);
    expect(Object.is(vector.x, x)).toBe(true);
    expect(Object.is(vector.y, y)).toBe(true);
    expect(unit).not.toBe(vector);
  });
  it.each([[0, 0], [-0, 0], [0, -0], [-0, -0]])("keeps direction undefined for zero (%s, %s)", (x, y) => {
    expect(unitDirectionVector({ x, y })).toBeNull();
  });
});

describe("Cartesian and polar direction mathematics", () => {
  it.each([[0, 0], [tau, 0], [-tau, 0], [5 * tau, 0], [-Math.PI / 2, 3 * Math.PI / 2], [9 * Math.PI / 2, Math.PI / 2], [-0, 0]])(
    "normalizes %s radians", (input, expected) => {
      const angle = normalizeAngle(input);
      expect(Math.abs(angle - expected)).toBeLessThanOrEqual(TOLERANCE);
      expect(angle).toBeGreaterThanOrEqual(0);
      expect(angle).toBeLessThan(tau);
      expect(Object.is(angle, -0)).toBe(false);
    }
  );
  it.each([[3, 3, 45], [-3, 3, 135], [-3, -3, 225], [3, -3, 315], [3, 0, 0], [0, 3, 90], [-3, 0, 180], [0, -3, 270]])(
    "uses both signs and the correct quadrant for (%s,%s)", (x, y, degrees) => {
      const { radius, angle } = vectorToPolar({ x, y });
      expect(Math.abs(angle! - degreesToRadians(degrees))).toBeLessThanOrEqual(TOLERANCE);
      expect(radiansToDegrees(angle!)).toBeCloseTo(degrees, 11);
      const reconstructed = polarToVector(radius, angle!);
      expect(Math.abs(reconstructed.x - x)).toBeLessThanOrEqual(TOLERANCE);
      expect(Math.abs(reconstructed.y - y)).toBeLessThanOrEqual(TOLERANCE);
    }
  );
  it.each([[0, 3, 0], [90, 0, 3], [180, -3, 0], [270, 0, -3], [360, 3, 0], [-90, 0, -3]])(
    "constructs exact cardinal components at %s degrees", (degrees, x, y) => {
      expect(polarToVector(3, degreesToRadians(degrees))).toEqual({ x, y });
    }
  );
  it("handles values near the wrap boundary without returning a full turn or negative zero", () => {
    for (const input of [-Number.MIN_VALUE, -Number.EPSILON, tau - 1e-12, tau + 1e-12]) {
      const angle = normalizeAngle(input);
      expect(angle).toBeGreaterThanOrEqual(0);
      expect(angle).toBeLessThan(tau);
      expect(Object.is(angle, -0)).toBe(false);
    }
    expect(degreesToRadians(720 + 90)).toBe(Math.PI / 2);
    expect(vectorToPolar({ x: 1, y: -1e-12 }).angle).toBeCloseTo(tau - 1e-12, 12);
  });
  it("distinguishes a zero vector's undefined direction from a polar control parameter", () => {
    expect(vectorToPolar({ x: 0, y: -0 })).toEqual({ radius: 0, angle: null });
    expect(unitDirectionVector({ x: 0, y: 0 })).toBeNull();
    expect(polarToVector(0, Math.PI)).toEqual({ x: 0, y: 0 });
  });
  it("retains small nonzero vectors rather than inventing a zero threshold", () => {
    const v = { x: 1e-100, y: -2e-100 };
    expect(vectorToPolar(v).angle).not.toBeNull();
    expect(vectorMagnitude(unitDirectionVector(v)!)).toBeCloseTo(1, 12);
  });
  it.each([2, -2, 0.5, -1])("scales magnitude and direction correctly for k=%s", (k) => {
    const v = { x: 1.2, y: 1.6 };
    const original = vectorToPolar(v);
    const scaled = vectorToPolar(scaleDirectionVector(v, k));
    expect(scaled.radius).toBeCloseTo(Math.abs(k) * original.radius, 12);
    expect(scaled.angle).toBeCloseTo(normalizeAngle(original.angle! + (k < 0 ? Math.PI : 0)), 12);
  });
  it("zero scaling yields no mathematical direction", () => {
    expect(vectorToPolar(scaleDirectionVector({ x: -3, y: 4 }, 0))).toEqual({ radius: 0, angle: null });
  });
  it.each([{ x: 3, y: 4 }, { x: -1.2, y: 2.7 }, { x: 0, y: -4 }])("normalizes a nonzero vector %o", (v) => {
    const unit = unitDirectionVector(v)!;
    expect(vectorMagnitude(unit)).toBeCloseTo(1, 12);
    expect(vectorToPolar(unit).angle).toBeCloseTo(vectorToPolar(v).angle!, 12);
  });
  it.each([NaN, Infinity, -Infinity])("rejects invalid inputs %s", (invalid) => {
    for (const fn of [normalizeAngle, degreesToRadians, radiansToDegrees]) expect(() => fn(invalid)).toThrow(RangeError);
    expect(() => polarToVector(invalid, 0)).toThrow(RangeError);
    expect(() => polarToVector(1, invalid)).toThrow(RangeError);
    expect(() => vectorToPolar({ x: invalid, y: 1 })).toThrow(RangeError);
    expect(() => unitDirectionVector({ x: invalid, y: 1 })).toThrow(RangeError);
    expect(() => unitDirectionVector({ x: 1, y: invalid })).toThrow(RangeError);
    expect(() => scaleDirectionVector({ x: 1, y: 2 }, invalid)).toThrow(RangeError);
    expect(() => reduce({ x: 3, y: 0 }, { type: "component", axis: "x", value: invalid })).toThrow(RangeError);
    expect(() => reduce({ x: 3, y: 0 }, { type: "magnitude", radius: invalid })).toThrow(RangeError);
    expect(() => reduce({ x: 3, y: 0 }, { type: "rotate", radians: invalid })).toThrow(RangeError);
  });
  it("rejects negative polar radii and overflowing results", () => {
    expect(() => polarToVector(-1, 0)).toThrow(RangeError);
    expect(() => vectorToPolar({ x: Number.MAX_VALUE, y: Number.MAX_VALUE })).toThrow(RangeError);
    expect(() => scaleDirectionVector({ x: Number.MAX_VALUE, y: 1 }, 2)).toThrow(RangeError);
  });
});

describe("Direction laboratory continuous disk policy", () => {
  it("keeps fractional Cartesian values without decimal snapping", () => {
    expect(constrainDirectionVector({ x: 1.23456, y: -2.34567 })).toEqual({ x: 1.23456, y: -2.34567 });
  });
  it("projects out-of-domain dragging radially to the radius-5 boundary", () => {
    const v = reduce({ x: 0, y: 0 }, { type: "set", vector: { x: -6, y: 8 } });
    expect(v).toEqual({ x: -3, y: 4 });
    expect(vectorMagnitude(v)).toBe(5);
  });
  it("edits one Cartesian component without changing the other", () => {
    expect(directionComponentLimit(4)).toBe(3);
    expect(reduce({ x: 0, y: 4 }, { type: "component", axis: "x", value: 5 })).toEqual({ x: 3, y: 4 });
    expect(reduce({ x: -4, y: 0 }, { type: "component", axis: "y", value: -5 })).toEqual({ x: -4, y: -3 });
    expect(directionComponentLimit(5)).toBe(0);
  });
  it("keeps magnitude during repeated rotation including maximum radius", () => {
    for (const radius of [0.1, 3, 5]) {
      let v = { x: radius, y: 0 };
      for (let degrees = -720; degrees <= 720; degrees++) {
        v = reduce(v, { type: "rotate", radians: degreesToRadians(degrees) });
        expect(Math.abs(vectorMagnitude(v) - radius)).toBeLessThanOrEqual(TOLERANCE);
      }
    }
  });
  it("rotates the 3–4–5 vector without Cartesian clamping shortening it", () => {
    const v = reduce({ x: 3, y: 4 }, { type: "rotate", radians: Math.PI / 4 });
    expect(v.x).toBeCloseTo(5 / Math.sqrt(2), 12);
    expect(v.y).toBeCloseTo(5 / Math.sqrt(2), 12);
    expect(vectorMagnitude(v)).toBeCloseTo(5, 12);
    expect(v.x).not.toBe(3.5); // No tenths-grid rounding.
  });
  it("changes magnitude at fixed direction and bounds requested radius", () => {
    const initial = { x: -1.2, y: 1.6 };
    for (const radius of [0.1, 3, 5, 9]) {
      const v = reduce(initial, { type: "magnitude", radius });
      expect(vectorMagnitude(v)).toBeCloseTo(Math.min(radius, 5), 12);
      expect(vectorToPolar(v).angle).toBeCloseTo(vectorToPolar(initial).angle!, 12);
    }
    expect(reduce(initial, { type: "magnitude", radius: -1 })).toEqual({ x: 0, y: 0 });
  });
  it("leaves zero undefined during rotation and seeds +x only when magnitude becomes positive", () => {
    const zero = reduce({ x: -3, y: 4 }, { type: "magnitude", radius: 0 });
    const rotated = reduce(zero, { type: "rotate", radians: Math.PI });
    expect(vectorToPolar(rotated).angle).toBeNull();
    expect(reduce(rotated, { type: "magnitude", radius: 2 })).toEqual({ x: 2, y: 0 });
  });
  it("reverses without changing magnitude, including zero", () => {
    expect(reduce({ x: 1.25, y: -2.75 }, { type: "reverse" })).toEqual({ x: -1.25, y: 2.75 });
    expect(vectorToPolar(reduce({ x: 0, y: 0 }, { type: "reverse" })).angle).toBeNull();
  });
  it("resets after mixed polar, slider, pointer and reversal updates without mutating configuration", () => {
    const initialVector = Object.freeze({ x: 3, y: 0 });
    let v = reduce(initialVector, { type: "rotate", radians: 1 });
    v = reduce(v, { type: "magnitude", radius: 4.3 });
    v = reduce(v, { type: "component", axis: "x", value: -1.27 });
    v = reduce(v, { type: "set", vector: { x: 8, y: -8 } });
    v = reduce(v, { type: "reverse" });
    expect(reduce(v, { type: "reset", initialVector })).toEqual(initialVector);
    expect(initialVector).toEqual({ x: 3, y: 0 });
    expect(reduce(v, { type: "reset", initialVector: { x: 6, y: 8 } })).toEqual({ x: 3, y: 4 });
  });
});
