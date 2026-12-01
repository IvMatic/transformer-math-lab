import { describe, expect, it } from "vitest";
import { addVectors, vectorMagnitude } from "./vectors";
import { INTRODUCTION_VARIATIONS, INTRODUCTION_DOMAIN as d, introductionVariation, createIntroductionState, introductionReducer as reduce, displacementBetween, displacementReveal, destinationReached, constrainTranslationStart, constrainIntroductionPoint } from "./vectorIntroduction";

describe("Introductory displacement mathematics", () => {
  it("starts at an unsolved position with independent translation state", () => {
    const state = createIntroductionState(), example = introductionVariation(state.movement.variation);
    expect(state.movement.point).toEqual(example.start);
    expect(destinationReached(state.movement.point, example.destination)).toBe(false);
    expect(state.translation.start).not.toEqual(example.start);
  });
  it.each(INTRODUCTION_VARIATIONS)("preserves length and direction for $id under constrained translation", example => {
    const vector = displacementBetween(example.start, example.destination);
    for (const point of [{ x: -100, y: 100 }, { x: 100, y: -100 }, { x: 0.25, y: -0.5 }]) {
      const start = constrainTranslationStart(point, vector), end = addVectors(start, vector);
      expect(displacementBetween(start, end)).toEqual(vector);
      expect(vectorMagnitude(displacementBetween(start, end))).toBe(vectorMagnitude(vector));
      for (const p of [start, end]) {
        expect(p.x).toBeGreaterThanOrEqual(d.xMin); expect(p.x).toBeLessThanOrEqual(d.xMax);
        expect(p.y).toBeGreaterThanOrEqual(d.yMin); expect(p.y).toBeLessThanOrEqual(d.yMax);
      }
    }
  });
  it("reveals the previous movement's actual endpoints, including reverse and zero displacement", () => {
    for (const example of INTRODUCTION_VARIATIONS) {
      const full = displacementReveal(example.start, example.destination, 1);
      expect(full.end).toEqual(example.destination);
      const half = displacementReveal(example.start, example.destination, 0.5);
      expect(vectorMagnitude(half.vector)).toBeCloseTo(vectorMagnitude(full.vector) / 2);
      expect(displacementReveal(example.start, example.destination, -1).end).toEqual(example.start);
      expect(displacementReveal(example.start, example.destination, 2).end).toEqual(example.destination);
    }
    expect(displacementReveal({ x: 1, y: 1 }, { x: 1, y: 1 }, 0.5).vector).toEqual({ x: 0, y: 0 });
  });
  it("has an explicit destination tolerance and bounded quarter-unit pointer policy", () => {
    expect(constrainIntroductionPoint({ x: 9, y: -10 })).toEqual({ x: 5, y: -3 });
    expect(constrainIntroductionPoint({ x: -1.26, y: 2.49 })).toEqual({ x: -1.25, y: 2.5 });
    expect(destinationReached({ x: 0.1, y: 0.1 }, { x: 0, y: 0 })).toBe(true);
    expect(destinationReached({ x: 0.25, y: 0 }, { x: 0, y: 0 })).toBe(false);
  });
  it("cycles immutable authored variations without changing the other experiment", () => {
    let s = createIntroductionState(); Object.freeze(s.movement); Object.freeze(s.translation); Object.freeze(s);
    const translation = s.translation;
    for (const expected of ["left-and-down", "straight-up", "right-and-up"]) {
      s = reduce(s, { type: "variation", activity: "movement" });
      expect(s.movement.variation).toBe(expected); expect(s.translation).toBe(translation);
      expect(s.movement.point).toEqual(introductionVariation(s.movement.variation).start);
    }
    expect(Object.isFrozen(INTRODUCTION_VARIATIONS)).toBe(true);
    expect(new Set(INTRODUCTION_VARIATIONS.map(v => v.id)).size).toBe(3);
  });
  it("updates pointer and keyboard positions through the same reducer without mutating input", () => {
    const before = createIntroductionState(), point = Object.freeze({ x: 2, y: -1 });
    const moved = reduce(before, { type: "move", point });
    expect(moved.movement.point).toEqual(point); expect(before).toEqual(createIntroductionState());
    const translated = reduce(moved, { type: "translate", point: { x: -1, y: 0 } });
    expect(translated.movement).toBe(moved.movement);
    expect(translated.translation.start).toEqual({ x: -1, y: 0 });
  });
  it("supports translation variations, zero displacement and exact boundary fits", () => {
    let s = createIntroductionState();
    for (let i = 0; i < 3; i++) {
      s = reduce(s, { type: "variation", activity: "translation" });
      const v = introductionVariation(s.translation.variation);
      expect(displacementBetween(s.translation.start, addVectors(s.translation.start, displacementBetween(v.start, v.destination)))).toEqual(displacementBetween(v.start, v.destination));
    }
    expect(constrainTranslationStart({ x: 10, y: 10 }, { x: 0, y: 0 })).toEqual({ x: 5, y: 3 });
    expect(constrainTranslationStart({ x: 2, y: 2 }, { x: 10, y: 6 })).toEqual({ x: -5, y: -3 });
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite data %s", value => {
    expect(() => displacementBetween({ x: value, y: 0 }, { x: 0, y: 0 })).toThrow(RangeError);
    expect(() => constrainIntroductionPoint({ x: 0, y: value })).toThrow(RangeError);
    expect(() => displacementReveal({ x: 0, y: 0 }, { x: 1, y: 1 }, value)).toThrow(RangeError);
    expect(() => constrainTranslationStart({ x: 0, y: 0 }, { x: value, y: 0 })).toThrow(RangeError);
  });
  it("rejects oversized displacement, unknown variations and overflowing subtraction", () => {
    expect(() => constrainTranslationStart({ x: 0, y: 0 }, { x: 11, y: 0 })).toThrow(RangeError);
    expect(() => introductionVariation("invalid" as never)).toThrow(RangeError);
    expect(() => displacementBetween({ x: -Number.MAX_VALUE, y: 0 }, { x: Number.MAX_VALUE, y: 0 })).toThrow(RangeError);
  });
});
