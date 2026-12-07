
import { describe, expect, it } from "vitest";
import {
  vectorMagnitude,
  addVectors,
  euclideanNorm,
  vectorDirection,
  STANDARD_BASIS,
  standardBasisComponents,
} from "./vectors";

import {
  snapToGrid,
  clampCoordinate,
  hasTargetMagnitude,
} from "./vectors";

describe("Vector mathematics", () => {
  it("calculates a 3-4-5 vector magnitude", () => {
    const result = vectorMagnitude({ x: 3, y: 4 });

    expect(result).toBe(5);
  });

  it("handles negative vector components", () => {
    const result = vectorMagnitude({ x: -3, y: -4 });

    expect(result).toBe(5);
  });

  it("calculates the zero vector magnitude", () => {
    const result = vectorMagnitude({ x: 0, y: 0 });

    expect(result).toBe(0);
  });

  it("adds two vectors component by component", () => {
    const result = addVectors(
      { x: 2, y: 3 },
      { x: -1, y: 4 }
    );

    expect(result).toEqual({ x: 1, y: 7 });
  });
});

describe("Standard Cartesian component vectors", () => {
  it("uses the fixed standard orthonormal basis", () => {
    expect(STANDARD_BASIS.e1).toEqual({ x: 1, y: 0 });
    expect(STANDARD_BASIS.e2).toEqual({ x: 0, y: 1 });
    expect(vectorMagnitude(STANDARD_BASIS.e1)).toBe(1);
    expect(vectorMagnitude(STANDARD_BASIS.e2)).toBe(1);
    expect(STANDARD_BASIS.e1.x * STANDARD_BASIS.e2.x + STANDARD_BASIS.e1.y * STANDARD_BASIS.e2.y).toBe(0);
  });
  it.each([[3, 2], [-3, 2], [-3, -2], [3, -2], [0, -2], [3, 0], [0, 0], [-1.5, 2.3]])(
    "decomposes (%s, %s) into x e1 and y e2 without changing the vector", (x, y) => {
      const vector = Object.freeze({ x, y });
      const { horizontal, vertical } = standardBasisComponents(vector);
      expect(horizontal).toEqual({ x, y: 0 });
      expect(vertical).toEqual({ x: 0, y });
      expect(addVectors(horizontal, vertical)).toEqual(vector);
      expect(vector).toEqual({ x, y });
    }
  );
  it("changes only the corresponding component vector when one coordinate changes", () => {
    const before = standardBasisComponents({ x: 3, y: 2 });
    const after = standardBasisComponents({ x: 3, y: -2 });
    expect(after.horizontal).toEqual(before.horizontal);
    expect(after.vertical).toEqual({ x: 0, y: -2 });
  });
  it("does not snap or clamp mathematical decomposition to the laboratory domain", () => {
    expect(standardBasisComponents({ x: 10.25, y: -8.5 })).toEqual({
      horizontal: { x: 10.25, y: 0 }, vertical: { x: 0, y: -8.5 },
    });
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite component %s", (value) => {
    expect(() => standardBasisComponents({ x: value, y: 0 })).toThrow(RangeError);
    expect(() => standardBasisComponents({ x: 0, y: value })).toThrow(RangeError);
  });
});

describe("Counterclockwise vector direction", () => {
  it.each([
    [1, 0, 0], [0, 1, Math.PI / 2], [-1, 0, Math.PI], [0, -1, 3 * Math.PI / 2],
    [1, 1, Math.PI / 4], [-1, 1, 3 * Math.PI / 4],
    [-1, -1, 5 * Math.PI / 4], [1, -1, 7 * Math.PI / 4],
  ])("measures (%s, %s) at %s radians from +x", (x, y, expected) => {
    expect(vectorDirection({ x, y })).toBeCloseTo(expected, 12);
  });
  it("has no direction for zero, including signed zeros", () => {
    expect(vectorDirection({ x: 0, y: 0 })).toBeNull();
    expect(vectorDirection({ x: -0, y: -0 })).toBeNull();
  });
  it("normalizes negative zero and the negative horizontal axis consistently", () => {
    expect(Object.is(vectorDirection({ x: 1, y: -0 }), -0)).toBe(false);
    expect(vectorDirection({ x: -1, y: -0 })).toBe(Math.PI);
  });
  it("preserves direction under positive scaling and rotates by π under negative scaling", () => {
    const angle = vectorDirection({ x: 0.3, y: 0.4 })!;
    expect(vectorDirection({ x: 3, y: 4 })).toBeCloseTo(angle, 12);
    expect(vectorDirection({ x: -0.3, y: -0.4 })).toBeCloseTo(angle + Math.PI, 12);
  });
  it("uses no arbitrary zero tolerance for small nonzero vectors", () => {
    expect(vectorDirection({ x: Number.MIN_VALUE, y: Number.MIN_VALUE })).toBeCloseTo(Math.PI / 4, 12);
  });
  it("keeps floating-point wraparound inside [0, 2π)", () => {
    const angle = vectorDirection({ x: 1, y: -Number.MIN_VALUE })!;
    expect(angle).toBeGreaterThanOrEqual(0);
    expect(angle).toBeLessThan(2 * Math.PI);
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite component %s", (value) => {
    expect(() => vectorDirection({ x: value, y: 0 })).toThrow(RangeError);
    expect(() => vectorDirection({ x: 0, y: value })).toThrow(RangeError);
  });
});


describe("Higher-dimensional Euclidean norm", () => {
  it("calculates the norm of a 4D vector", () => {
    const result = euclideanNorm([0.2, -0.5, 0.8, 0.1]);

    expect(result).toBeCloseTo(Math.sqrt(0.94), 10);
  });

  it("calculates the norm of a zero vector", () => {
    expect(euclideanNorm([0, 0, 0, 0])).toBe(0);
  });

  it("does not change the norm when a sign changes", () => {
    const positive = euclideanNorm([1, 0, 0, 0]);
    const negative = euclideanNorm([-1, 0, 0, 0]);

    expect(positive).toBe(negative);
  });

  it("calculates a four-dimensional unit vector", () => {
    expect(euclideanNorm([0.5, 0.5, 0.5, 0.5])).toBe(1);
  });
});


describe("Interactive vector utilities", () => {
  it("snaps coordinates to integer grid points", () => {
    expect(snapToGrid(2.7)).toBe(3);
  });

  it("snaps negative coordinates", () => {
    expect(snapToGrid(-2.7)).toBe(-3);
  });

  it("supports fractional grid spacing", () => {
    expect(snapToGrid(1.26, 0.5)).toBe(1.5);
  });

  it("clamps coordinates above the maximum", () => {
    expect(clampCoordinate(8, -5, 5)).toBe(5);
  });

  it("clamps coordinates below the minimum", () => {
    expect(clampCoordinate(-8, -5, 5)).toBe(-5);
  });

  it("accepts a vector with the target magnitude", () => {
    expect(
      hasTargetMagnitude({ x: 3, y: 4 }, 5)
    ).toBe(true);
  });

  it("accepts different vectors of equal magnitude", () => {
    expect(
      hasTargetMagnitude({ x: -4, y: 3 }, 5)
    ).toBe(true);
  });

  it("rejects a vector with incorrect magnitude", () => {
    expect(
      hasTargetMagnitude({ x: 2, y: 2 }, 5)
    ).toBe(false);
  });
});
