import { describe, expect, it } from "vitest";
import { mathToSvg, svgToMath } from "./coordinates";
import type { CartesianConfig } from "./coordinates";

const config: CartesianConfig = { originX: 170, originY: 170, scale: 25 };
const invalidNumbers = [NaN, Infinity, -Infinity];

describe("Cartesian coordinate transformations", () => {
  it("maps the mathematical origin to the SVG origin and back", () => {
    expect(mathToSvg({ x: 0, y: 0 }, config)).toEqual({ u: 170, v: 170 });
    expect(svgToMath({ u: 170, v: 170 }, config)).toEqual({ x: 0, y: 0 });
  });

  it.each([
    [2, 3, 220, 95],
    [-2, 3, 120, 95],
    [-2, -3, 120, 245],
    [2, -3, 220, 245],
    [0, 4, 170, 70],
    [-4, 0, 70, 170],
  ])("maps (%s, %s) to (%s, %s) and back", (x, y, u, v) => {
    expect(mathToSvg({ x, y }, config)).toEqual({ u, v });
    expect(svgToMath({ u, v }, config)).toEqual({ x, y });
  });

  it("preserves fractional coordinates without snapping or rounding", () => {
    expect(mathToSvg({ x: 0.125, y: -0.25 }, config)).toEqual({ u: 173.125, v: 176.25 });
    expect(svgToMath({ u: 173.125, v: 176.25 }, config)).toEqual({ x: 0.125, y: -0.25 });
  });

  it("supports an asymmetric fractional origin", () => {
    const shifted = { originX: -12.5, originY: 40.25, scale: 2 };
    expect(mathToSvg({ x: 3, y: -4 }, shifted)).toEqual({ u: -6.5, v: 48.25 });
    expect(svgToMath({ u: -6.5, v: 48.25 }, shifted)).toEqual({ x: 3, y: -4 });
  });

  it.each([0.125, 1, 25, 1000])("uses positive scale %s on both axes", (scale) => {
    const scaled = { originX: 0, originY: 0, scale };
    expect(mathToSvg({ x: 2, y: -3 }, scaled)).toEqual({ u: 2 * scale, v: 3 * scale });
    expect(svgToMath({ u: 2 * scale, v: 3 * scale }, scaled)).toEqual({ x: 2, y: -3 });
    const horizontal = mathToSvg({ x: 1, y: 0 }, scaled);
    const vertical = mathToSvg({ x: 0, y: 1 }, scaled);
    expect(horizontal.u).toBe(-vertical.v);
  });

  it.each([
    { originX: 0, originY: 0, scale: 0.3 },
    { originX: -13.7, originY: 42.1, scale: 2.7 },
    config,
  ])("round trips fractional points for configuration %j", (settings) => {
    // Absolute error < 5e-11 for these moderate-magnitude fixtures; not a
    // universal guarantee for arbitrary floating-point origins and scales.
    for (const point of [{ x: 0.1, y: -Math.PI }, { x: -2.7, y: 4.125 }]) {
      const result = svgToMath(mathToSvg(point, settings), settings);
      expect(result.x).toBeCloseTo(point.x, 10);
      expect(result.y).toBeCloseTo(point.y, 10);
    }
    const svgPoint = { u: 123.456, v: -78.901 };
    const result = mathToSvg(svgToMath(svgPoint, settings), settings);
    expect(result.u).toBeCloseTo(svgPoint.u, 10);
    expect(result.v).toBeCloseTo(svgPoint.v, 10);
  });

  it("does not clamp coordinates to the current draggable domain or viewBox", () => {
    expect(mathToSvg({ x: 20, y: -20 }, config)).toEqual({ u: 670, v: 670 });
    expect(svgToMath({ u: -330, v: -330 }, config)).toEqual({ x: -20, y: 20 });
  });

  it("does not mutate points or configuration", () => {
    const settings = Object.freeze({ ...config });
    const mathPoint = Object.freeze({ x: 2, y: 1 });
    const svgPoint = Object.freeze({ u: 220, v: 145 });
    expect(mathToSvg(mathPoint, settings)).toEqual(svgPoint);
    expect(svgToMath(svgPoint, settings)).toEqual(mathPoint);
  });

  it.each([0, -0, -1, ...invalidNumbers])("rejects invalid scale %s in both directions", (scale) => {
    const invalid = { ...config, scale };
    expect(() => mathToSvg({ x: 0, y: 0 }, invalid)).toThrow(RangeError);
    expect(() => svgToMath({ u: 170, v: 170 }, invalid)).toThrow(RangeError);
  });

  it.each(invalidNumbers)("rejects nonfinite origin values %s in both directions", (value) => {
    for (const key of ["originX", "originY"] as const) {
      const invalid = { ...config, [key]: value };
      expect(() => mathToSvg({ x: 0, y: 0 }, invalid)).toThrow(RangeError);
      expect(() => svgToMath({ u: 0, v: 0 }, invalid)).toThrow(RangeError);
    }
  });

  it.each(invalidNumbers)("rejects nonfinite mathematical inputs %s", (value) => {
    expect(() => mathToSvg({ x: value, y: 0 }, config)).toThrow(RangeError);
    expect(() => mathToSvg({ x: 0, y: value }, config)).toThrow(RangeError);
  });

  it.each(invalidNumbers)("rejects nonfinite SVG inputs %s", (value) => {
    expect(() => svgToMath({ u: value, v: 0 }, config)).toThrow(RangeError);
    expect(() => svgToMath({ u: 0, v: value }, config)).toThrow(RangeError);
  });

  it.each([
    [{ x: Number.MAX_VALUE, y: 0 }, { originX: 0, originY: 0, scale: 2 }],
    [{ x: 0, y: Number.MAX_VALUE }, { originX: 0, originY: 0, scale: 2 }],
    [{ x: Number.MAX_VALUE, y: 0 }, { originX: Number.MAX_VALUE, originY: 0, scale: 1 }],
    [{ x: 0, y: -Number.MAX_VALUE }, { originX: 0, originY: Number.MAX_VALUE, scale: 1 }],
  ] as const)("rejects nonfinite forward results for %j and %j", (point, settings) => {
    expect(() => mathToSvg(point, settings)).toThrow(RangeError);
  });

  it.each([
    [{ u: Number.MAX_VALUE, v: 0 }, { originX: -Number.MAX_VALUE, originY: 0, scale: 1 }],
    [{ u: 0, v: -Number.MAX_VALUE }, { originX: 0, originY: Number.MAX_VALUE, scale: 1 }],
    [{ u: 1, v: 0 }, { originX: 0, originY: 0, scale: Number.MIN_VALUE }],
    [{ u: 0, v: 1 }, { originX: 0, originY: 0, scale: Number.MIN_VALUE }],
  ] as const)("rejects nonfinite inverse results for %j and %j", (point, settings) => {
    expect(() => svgToMath(point, settings)).toThrow(RangeError);
  });
});
