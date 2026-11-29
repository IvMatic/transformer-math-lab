import { describe, expect, it } from "vitest";
import { DISPLACEMENT_PRESETS, displacementObservation, compactDisplacementObservation } from "./displacementGuidance";
import { displacementReducer, INITIAL_DISPLACEMENT_START, DISPLACEMENT } from "../math/displacement";
import { addVectors } from "../math/vectors";

describe("Fixed displacement actions", () => {
  it.each([
    ['start-at-origin', 0, 0, 3, 2], ['end-at-origin', -3, -2, 0, 0],
    ['negative-start', -4, -3, -1, -1], ['positive-start', 1, 2, 4, 4],
  ] as const)("applies %s through existing validated state updates", (id, x, y, qx, qy) => {
    const action = DISPLACEMENT_PRESETS.find((a) => a.id === id)!;
    const start = displacementReducer(INITIAL_DISPLACEMENT_START, { type: 'set', start: action.parameters.start });
    expect(start).toEqual({ x, y });
    const end = addVectors(start, DISPLACEMENT);
    expect(end).toEqual({ x: qx, y: qy });
    expect({ x: end.x - start.x, y: end.y - start.y }).toEqual(DISPLACEMENT);
  });
  it("keeps stable, unique action IDs and immutable numeric parameters", () => {
    expect(new Set(DISPLACEMENT_PRESETS.map((a) => a.id)).size).toBe(4);
    expect(Object.isFrozen(DISPLACEMENT_PRESETS)).toBe(true);
    for (const a of DISPLACEMENT_PRESETS) {
      expect(Object.isFrozen(a.parameters.start)).toBe(true);
      expect(Object.keys(a.parameters)).toEqual(['start']);
    }
  });
  it("retains validation, snapping and clamping for numeric set updates", () => {
    expect(displacementReducer(INITIAL_DISPLACEMENT_START, { type: 'set', start: { x: -10.3, y: 8.9 } })).toEqual({ x: -4, y: 2 });
    expect(displacementReducer(INITIAL_DISPLACEMENT_START, { type: 'set', start: { x: 0.2, y: -1.8 } })).toEqual({ x: 0, y: -2 });
    expect(() => displacementReducer(INITIAL_DISPLACEMENT_START, { type: 'set', start: { x: NaN, y: 0 } })).toThrow(RangeError);
  });
  it("supports action, drag, slider and reset updates on the same state", () => {
    let p = INITIAL_DISPLACEMENT_START;
    for (const a of DISPLACEMENT_PRESETS) {
      p = displacementReducer(p, { type: 'set', start: a.parameters.start });
      p = displacementReducer(p, { type: 'set', start: { x: -1.8, y: 1.1 } });
      p = displacementReducer(p, { type: 'component', axis: 'y', value: -3 });
      expect(p).toEqual({ x: -2, y: -3 });
      expect(addVectors(p, DISPLACEMENT)).toEqual({ x: 1, y: -1 });
      p = displacementReducer(p, { type: 'reset' });
      expect(p).toEqual(INITIAL_DISPLACEMENT_START);
    }
  });
});

describe("Displacement observations", () => {
  it.each([
    [0, 0, 'start-origin'], [-3, -2, 'end-origin'], [-4, -3, 'negative-start'],
    [1, 2, 'positive-start'], [-2, 0, 'translation-invariance'], [0, 2, 'translation-invariance'],
    [2, 0, 'translation-invariance'], [-2, 1, 'translation-invariance'], [1, -2, 'translation-invariance'],
  ] as const)("selects the observation for P=(%s,%s)", (x, y, id) => {
    expect(displacementObservation({ x, y }).id).toBe(id);
  });
  it("prioritizes ending at zero over negative starting coordinates", () => {
    const observation = displacementObservation({ x: -3, y: -2 });
    expect(observation.id).toBe('end-origin');
    expect(observation.text).toContain('Q is at the origin');
    expect(observation.text).toContain('does not make the displacement zero');
  });
  it("treats signed zero as origin and does not classify zeros as positive or negative", () => {
    expect(displacementObservation({ x: -0, y: 0 }).id).toBe('start-origin');
    expect(displacementObservation({ x: 0, y: -2 }).id).toBe('translation-invariance');
  });
  it("is deterministic and leaves the source state unchanged", () => {
    for (let x = -4; x <= 2; x++) for (let y = -4; y <= 2; y++) {
      const start = Object.freeze({ x, y });
      expect(displacementObservation(start)).toEqual(displacementObservation(start));
      expect(start).toEqual({ x, y });
      expect(displacementObservation(start).text.length).toBeGreaterThan(0);
    }
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite observation input %s", (x) => {
    expect(() => displacementObservation({ x, y: 0 })).toThrow(RangeError);
    expect(() => displacementObservation({ x: 0, y: x })).toThrow(RangeError);
  });
});


describe("Concise visual observations", () => {
  it.each([[0,0],[-3,-2],[-4,-3],[1,2],[-2,0]])("reuses case selection at (%s,%s) without changing mathematical state", (x,y) => {
    const start=Object.freeze({x,y}); const short=compactDisplacementObservation(start);
    expect(short.id).toBe(displacementObservation(start).id);
    expect(short.text.length).toBeLessThan(displacementObservation(start).text.length);
    expect(short.text).not.toContain('prove');
    expect(start).toEqual({x,y});
  });
});
