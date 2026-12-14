import { describe, expect, it } from "vitest";
import { displacementConceptScene } from "./displacementConcept";
import { displacementBetween } from "../math/displacement";
describe("Group 1 concept scene", () => {
  it.each([
    [0.25, 0, { x: 1, y: 2 }, { x: 5, y: 2 }, { x: 4, y: 0 }],
    [0.5, 1, { x: -2, y: -2 }, { x: -2, y: 3 }, { x: 0, y: 5 }],
    [0.75, 2, { x: -2, y: 2 }, { x: 2, y: -1 }, { x: 4, y: -3 }],
    [1, 3, { x: 2, y: -1 }, { x: -2, y: 2 }, { x: -4, y: 3 }],
  ] as const)("shows the exact recognizable journey at %s", (u, index, start, end, vector) => {
    const scene = displacementConceptScene(u);
    expect(scene.index).toBe(index); expect(scene.arrow).toEqual({ start, end, vector });
    expect(scene.showNotation && scene.showDestinationLabel).toBe(true);
    expect(displacementBetween(start, end)).toEqual(vector);
  });
  it("reveals from the mathematical start, progressively labels the destination and holds the result", () => {
    expect(displacementConceptScene(0).arrow.end).toEqual({ x: 1, y: 2 });
    expect(displacementConceptScene(0).showDestinationLabel).toBe(false);
    expect(displacementConceptScene(0.0625).arrow.end).toEqual({ x: 3, y: 2 });
    expect(displacementConceptScene(0.0625).showNotation).toBe(false);
    expect(displacementConceptScene(0.125).arrow.end).toEqual({ x: 5, y: 2 });
    expect(displacementConceptScene(0.24).arrow).toEqual(displacementConceptScene(0.125).arrow);
    expect(displacementConceptScene(0.250001).index).toBe(1);
  });
  it("reverses the same endpoints and displacement without changing length", () => {
    const outward = displacementConceptScene(0.75).arrow, back = displacementConceptScene(1).arrow;
    expect(back.start).toEqual(outward.end); expect(back.end).toEqual(outward.start);
    expect(back.vector).toEqual({ x: -outward.vector.x, y: -outward.vector.y });
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite progress %s", value => expect(() => displacementConceptScene(value)).toThrow(RangeError));
  it("bounds finite progress and is deterministic without mutating authored inputs", () => {
    expect(displacementConceptScene(-1)).toEqual(displacementConceptScene(0));
    expect(displacementConceptScene(2)).toEqual(displacementConceptScene(1));
    expect(displacementConceptScene(0.4)).toEqual(displacementConceptScene(0.4));
  });
});

// The Lovable representative scene supplements, rather than replaces, journey data.
import { FREE_VECTOR_CONCEPT, FREE_VECTOR_CONCEPT_DURATION_MS, freeVectorConceptScene } from "./displacementConcept";
describe("translated free-vector concept scene", () => {
  it("ends at the three independent expected positions with identical displacement", () => {
    const scene = freeVectorConceptScene(1);
    expect(scene.map(a => a.start)).toEqual([{ x: -5, y: -5 }, { x: -2, y: -1 }, { x: 0, y: 2 }]);
    expect(scene.map(a => a.end)).toEqual([{ x: 0, y: -2 }, { x: 3, y: 2 }, { x: 5, y: 5 }]);
    for (const arrow of scene) { expect(arrow.vector).toEqual({ x: 5, y: 3 }); expect(arrow.progress).toBe(1); }
    expect(FREE_VECTOR_CONCEPT_DURATION_MS).toBe(1500);
  });
  it("stagger-reveals at exact 0, 350, 700ms boundaries with 800ms draws", () => {
    expect(freeVectorConceptScene(0).every(a => !a.visible)).toBe(true);
    expect(freeVectorConceptScene(350 / 1500).map(a => a.visible)).toEqual([true, false, false]);
    expect(freeVectorConceptScene(700 / 1500).map(a => a.visible)).toEqual([true, true, false]);
    expect(freeVectorConceptScene(800 / 1500)[0].vector).toEqual({ x: 5, y: 3 });
    expect(freeVectorConceptScene(1150 / 1500)[1].progress).toBe(1);
  });
  it("uses monotone ease-out while retaining straight mathematical geometry", () => {
    const mid = freeVectorConceptScene(400 / 1500)[0];
    expect(mid.progress).toBeGreaterThan(0.5); expect(mid.progress).toBeLessThan(1);
    expect(mid.vector.x / 5).toBeCloseTo(mid.vector.y / 3, 14);
    expect(mid.end).toEqual({ x: -5 + mid.vector.x, y: -5 + mid.vector.y });
    let last = 0;
    for (let ms = 0; ms <= 800; ms += 10) { const u = freeVectorConceptScene(ms / 1500)[0].progress; expect(u).toBeGreaterThanOrEqual(last); last = u; }
  });
  it("clamps finite positions, rejects nonfinite inputs and leaves frozen authored data unchanged", () => {
    const before = JSON.stringify(FREE_VECTOR_CONCEPT);
    expect(freeVectorConceptScene(-1)).toEqual(freeVectorConceptScene(0));
    expect(freeVectorConceptScene(2)).toEqual(freeVectorConceptScene(1));
    expect(freeVectorConceptScene(0.4)).toEqual(freeVectorConceptScene(0.4));
    for (const value of [NaN, Infinity, -Infinity]) expect(() => freeVectorConceptScene(value)).toThrow(RangeError);
    expect(JSON.stringify(FREE_VECTOR_CONCEPT)).toBe(before);
    expect(Object.isFrozen(FREE_VECTOR_CONCEPT.starts) && FREE_VECTOR_CONCEPT.starts.every(Object.isFrozen)).toBe(true);
  });
});
