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
