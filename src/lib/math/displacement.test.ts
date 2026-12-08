import { describe, expect, it } from "vitest";
import { addVectors, vectorMagnitude } from "./vectors";
import { displacementBetween, displacementReveal, constrainTranslationStart } from "./displacement";

const domain = { xMin: -5, xMax: 5, yMin: -3, yMax: 3 };
const vectors = [{ x: 6, y: 2 }, { x: -5, y: -3 }, { x: 0, y: 4 }, { x: -0.5, y: 1.25 }, { x: 0, y: 0 }];
describe("Endpoint displacement identities", () => {
  it.each([
    [{ x: 1, y: 2 }, { x: 5, y: 2 }],
    [{ x: -4, y: -3 }, { x: -1, y: -5 }],
    [{ x: -0.5, y: 1.25 }, { x: 1.5, y: -0.75 }],
  ])("reversing endpoints negates displacement from %o to %o", (start, end) => {
    const forward = displacementBetween(start, end), backward = displacementBetween(end, start);
    expect(addVectors(forward, backward)).toEqual({ x: 0, y: 0 });
  });
  it.each([{ x: -6, y: -7 }, { x: 4, y: -2 }, { x: 0.5, y: 1.25 }])(
    "translating both endpoints by %o preserves displacement", translation => {
      const start = { x: 1, y: 2 }, end = { x: 4, y: 4 };
      expect(displacementBetween(addVectors(start, translation), addVectors(end, translation))).toEqual({ x: 3, y: 2 });
    }
  );
  it.each([{ x: 0, y: 0 }, { x: -4, y: -3 }, { x: -0.5, y: 1.25 }])(
    "identical endpoints %o have zero displacement", point => {
      expect(displacementBetween(point, point)).toEqual({ x: 0, y: 0 });
    }
  );
  it("equal endpoint differences represent the same displacement at different positions", () => {
    const a = displacementBetween({ x: 1, y: 1 }, { x: 5, y: 3 });
    const b = displacementBetween({ x: -6, y: -4 }, { x: -2, y: -2 });
    expect(a).toEqual({ x: 4, y: 2 });
    expect(b).toEqual(a);
  });
  it("depends on endpoint differences, not just their lengths", () => {
    const a = displacementBetween({ x: -3, y: -2 }, { x: 1, y: 0 });
    const b = displacementBetween({ x: -3, y: -2 }, { x: -7, y: -4 });
    expect(vectorMagnitude(a)).toBe(vectorMagnitude(b));
    expect(a).not.toEqual(b);
  });
});

describe("Reusable displacement geometry", () => {
  it.each(vectors)("keeps both translated endpoints visible without changing $x,$y", vector => {
    for (const point of [{ x: -100, y: 100 }, { x: 100, y: -100 }, { x: 0.25, y: -0.5 }]) {
      const start = constrainTranslationStart(point, vector, domain), end = addVectors(start, vector);
      expect(displacementBetween(start, end)).toEqual(vector);
      expect(vectorMagnitude(displacementBetween(start, end))).toBeCloseTo(vectorMagnitude(vector));
      for (const p of [start, end]) {
        expect(p.x).toBeGreaterThanOrEqual(domain.xMin); expect(p.x).toBeLessThanOrEqual(domain.xMax);
        expect(p.y).toBeGreaterThanOrEqual(domain.yMin); expect(p.y).toBeLessThanOrEqual(domain.yMax);
      }
    }
  });
  it("supports arbitrary origins and asymmetric domains with exact boundary fits", () => {
    const d = { xMin: 10, xMax: 14, yMin: -8, yMax: -2 };
    expect(constrainTranslationStart({ x: 100, y: -100 }, { x: -4, y: 6 }, d)).toEqual({ x: 14, y: -8 });
    expect(constrainTranslationStart({ x: 0.125, y: -0.125 }, { x: 0, y: 0 }, domain)).toEqual({ x: 0.125, y: -0.125 });
  });
  it.each(vectors)("reveals signed/zero displacement deterministically for $x,$y", vector => {
    const start = Object.freeze({ x: -1, y: 2 }), end = Object.freeze(addVectors(start, vector));
    expect(displacementReveal(start, end, -1).end).toEqual(start);
    expect(displacementReveal(start, end, 2).end).toEqual(end);
    expect(displacementReveal(start, end, 0.5)).toEqual(displacementReveal(start, end, 0.5));
    expect(vectorMagnitude(displacementReveal(start, end, 0.5).vector)).toBeCloseTo(vectorMagnitude(vector) / 2);
    expect(start).toEqual({ x: -1, y: 2 });
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite inputs %s", value => {
    expect(() => displacementBetween({ x: value, y: 0 }, { x: 0, y: 0 })).toThrow(RangeError);
    expect(() => displacementReveal({ x: 0, y: 0 }, { x: 1, y: 1 }, value)).toThrow(RangeError);
    expect(() => constrainTranslationStart({ x: 0, y: value }, { x: 1, y: 1 }, domain)).toThrow(RangeError);
    expect(() => constrainTranslationStart({ x: 0, y: 0 }, { x: value, y: 0 }, domain)).toThrow(RangeError);
  });
  it("rejects invalid domains, overflow and displacement exceeding the available span", () => {
    for (const d of [{ ...domain, xMin: 5 }, { ...domain, yMax: -4 }, { ...domain, xMax: Infinity }, { ...domain, xMin: -Number.MAX_VALUE, xMax: Number.MAX_VALUE }]) {
      expect(() => constrainTranslationStart({ x: 0, y: 0 }, { x: 0, y: 0 }, d)).toThrow(RangeError);
    }
    expect(() => constrainTranslationStart({ x: 0, y: 0 }, { x: 11, y: 0 }, domain)).toThrow(RangeError);
    expect(() => displacementBetween({ x: -Number.MAX_VALUE, y: 0 }, { x: Number.MAX_VALUE, y: 0 })).toThrow(RangeError);
  });
});
