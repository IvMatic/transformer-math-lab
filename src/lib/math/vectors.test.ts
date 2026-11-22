
import { describe, expect, it } from "vitest";
import {
  vectorMagnitude,
  addVectors,
  euclideanNorm,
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
