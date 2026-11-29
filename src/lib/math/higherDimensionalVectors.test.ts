import { describe, expect, it } from "vitest";
import {
  coordinateProjection, createHigherDimensionalState, higherDimensionalReducer as reduce,
  type HigherDimensionalState,
} from "./higherDimensionalVectors";

const TOLERANCE = 1e-12; // Absolute tolerance for norms and squared identities in this bounded experiment.

describe("Standard coordinate projection and Euclidean norm", () => {
  it.each([
    [[3, 4], 5], [[-3, 4, 0], 5], [[-1.5, 2, 0, 0], 2.5],
    [[1, -1, 1, -1, 1, -1, 1, -1], Math.sqrt(8)], [[0, 0, 0, 0], 0],
  ] as const)("computes all contributions and the norm of %o", (v, norm) => {
    const result = coordinateProjection(v, [0, 1]);
    expect(Math.abs(result.norm - norm)).toBeLessThanOrEqual(TOLERANCE);
    expect(result.contributions).toEqual(v.map((x) => x * x));
    expect(Math.abs(result.squaredNorm - norm * norm)).toBeLessThanOrEqual(TOLERANCE);
  });
  it("selects arbitrary ordered coordinates, not just the first two", () => {
    const v = [1, -2, 3.5, 0, 5, -1.2, 0, 4];
    const result = coordinateProjection(v, [7, 2]);
    expect(result.projection).toEqual({ x: 4, y: 3.5 });
    expect(result.projectedSquaredNorm).toBe(28.25);
    expect(result.omittedSquaredNorm).toBeCloseTo(31.44, 12);
  });
  it("has equal norms precisely when every omitted component is zero", () => {
    expect(coordinateProjection([3, 4, 0, -0], [0, 1]).preservesNorm).toBe(true);
    expect(coordinateProjection([3, 4, 0.1, 0], [0, 1]).preservesNorm).toBe(false);
    // Classification uses coordinates, even if rounded norms look identical.
    const result = coordinateProjection([5, 5, 0.1, 0], [0, 1]);
    expect(result.preservesNorm).toBe(false);
    expect(result.norm.toFixed(2)).toBe(result.projectedNorm.toFixed(2));
  });
  it("does not infer equality from underflowing omitted squares", () => {
    expect(coordinateProjection([3, 4, 1e-200], [0, 1]).preservesNorm).toBe(false);
  });
  it("can project a nonzero vector to zero", () => {
    const result = coordinateProjection([0, 0, -2], [0, 1]);
    expect(result.projection).toEqual({ x: 0, y: 0 });
    expect(result.projectedNorm).toBe(0);
    expect(result.norm).toBe(2);
    expect(result.preservesNorm).toBe(false);
  });
  it("preserves length in dimension two in either selected order", () => {
    for (const indices of [[0, 1], [1, 0]] as const) {
      const result = coordinateProjection([-1.5, 2], indices);
      expect(result.omittedSquaredNorm).toBe(0);
      expect(result.preservesNorm).toBe(true);
      expect(result.norm).toBe(result.projectedNorm);
    }
  });
  it("satisfies the squared decomposition, inequality and equality condition for all index pairs", () => {
    for (const n of [2, 3, 4, 8]) {
      const vectors = [Array(n).fill(0), Array(n).fill(5), Array.from({ length: n }, (_, k) => (k % 2 ? -1 : 1) * (k + 1) / 2)];
      for (const v of vectors) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const r = coordinateProjection(v, [i, j]);
        expect(r.projectedNorm).toBeLessThanOrEqual(r.norm + TOLERANCE);
        expect(Math.abs(r.projectedSquaredNorm + r.omittedSquaredNorm - r.squaredNorm)).toBeLessThanOrEqual(TOLERANCE);
        expect(r.preservesNorm).toBe(v.every((x, k) => k === i || k === j || x === 0));
      }
    }
  });
  it.each([[0, 0], [-1, 1], [0, 3], [0.5, 1], [0, NaN]])("rejects invalid coordinate indices %o", (i, j) => {
    expect(() => coordinateProjection([1, 2, 3], [i, j])).toThrow(RangeError);
  });
  it.each([NaN, Infinity, -Infinity, 1e200])("rejects nonfinite components or squared results %s", (x) => {
    expect(() => coordinateProjection([0, x], [0, 1])).toThrow(RangeError);
  });
  it("rejects insufficient or sparse coordinates", () => {
    expect(() => coordinateProjection([1], [0, 1])).toThrow(RangeError);
    expect(() => coordinateProjection(Array(2), [0, 1])).toThrow(RangeError);
    expect(() => createHigherDimensionalState(Array(2))).toThrow(RangeError);
  });
});

describe("Higher-dimensional laboratory state", () => {
  it("initializes the familiar 3–4 vector without modifying its source", () => {
    const source = Object.freeze([3, 4]);
    const state = createHigherDimensionalState(source);
    expect(state).toEqual({ components: [3, 4], indices: [0, 1] });
    expect(state.components).not.toBe(source);
  });
  it.each([2, 3, 4, 8])("grows to dimension %s using zero fill and no hidden mathematical state", (dimension) => {
    const state = reduce(createHigherDimensionalState([3, 4]), { type: "dimension", dimension });
    expect(state.components).toEqual([3, 4, ...Array(dimension - 2).fill(0)]);
    expect(coordinateProjection(state.components, state.indices).norm).toBe(5);
  });
  it("discards removed components permanently and uses only active values in every result", () => {
    const source = createHigherDimensionalState([3, 4, 5, -2]);
    const smaller = reduce(source, { type: "dimension", dimension: 2 });
    expect(smaller.components).toEqual([3, 4]);
    expect(coordinateProjection(smaller.components, smaller.indices).contributions).toEqual([9, 16]);
    expect(coordinateProjection(smaller.components, smaller.indices).norm).toBe(5);
    expect(reduce(smaller, { type: "dimension", dimension: 4 }).components).toEqual([3, 4, 0, 0]);
    expect(source.components).toEqual([3, 4, 5, -2]);
  });
  it.each([[6, 7, 0, 1], [1, 7, 1, 0], [7, 1, 0, 1], [1, 0, 1, 0]])(
    "repairs selected indices [%s,%s] on shrink", (i, j, a, b) => {
      let state = createHigherDimensionalState(Array(8).fill(1));
      state = reduce(state, { type: "projection", axis: 0, index: i });
      state = reduce(state, { type: "projection", axis: 1, index: j });
      state = reduce(state, { type: "dimension", dimension: 2 });
      expect(state.indices).toEqual([a, b]);
      expect(() => coordinateProjection(state.components, state.indices)).not.toThrow();
    }
  );
  it("swaps coordinate selections when choosing the other axis", () => {
    const initial = createHigherDimensionalState([1, 2, 3]);
    const swapped = reduce(initial, { type: "projection", axis: 0, index: 1 });
    expect(swapped.indices).toEqual([1, 0]);
    expect(reduce(swapped, { type: "projection", axis: 1, index: 1 }).indices).toEqual([0, 1]);
    expect(swapped.components).toBe(initial.components);
  });
  it("updates exactly one component and derives notation, contributions and projection consistently", () => {
    const initial = createHigherDimensionalState([3, 4, 0]);
    const changed = reduce(initial, { type: "component", index: 2, value: -2.5 });
    expect(changed.components).toEqual([3, 4, -2.5]);
    const r = coordinateProjection(changed.components, changed.indices);
    expect(r.contributions).toEqual([9, 16, 6.25]);
    expect(r.projection).toEqual({ x: 3, y: 4 });
    expect(r.norm).toBeCloseTo(Math.sqrt(31.25), 12);
    expect(initial.components).toEqual([3, 4, 0]);
  });
  it("applies bounded tenths consistently to initialization and native controls", () => {
    expect(createHigherDimensionalState([8, -8, 1.23, -0.01]).components).toEqual([5, -5, 1.2, 0]);
    const initial = createHigherDimensionalState([0, 0]);
    expect(reduce(initial, { type: "component", index: 0, value: -1.25 }).components).toEqual([-1.2, 0]);
  });
  it("resets vector, dimension and coordinate selection after mixed actions", () => {
    const initial = Object.freeze([-1.5, 2, 0]);
    let state = createHigherDimensionalState(initial);
    state = reduce(state, { type: "dimension", dimension: 8 });
    state = reduce(state, { type: "component", index: 7, value: 5 });
    state = reduce(state, { type: "projection", axis: 0, index: 7 });
    state = reduce(state, { type: "reset", initial });
    expect(state).toEqual(createHigherDimensionalState(initial));
    expect(initial).toEqual([-1.5, 2, 0]);
  });
  it.each([0, 1, 5, 2.5, NaN, Infinity])("rejects unsupported dimension %s", (dimension) => {
    expect(() => reduce(createHigherDimensionalState([1, 2]), { type: "dimension", dimension })).toThrow(RangeError);
  });
  it("rejects invalid component edits and projection selections", () => {
    const state: HigherDimensionalState = createHigherDimensionalState([1, 2]);
    expect(() => reduce(state, { type: "component", index: 2, value: 1 })).toThrow(RangeError);
    expect(() => reduce(state, { type: "component", index: 0.5, value: 1 })).toThrow(RangeError);
    expect(() => reduce(state, { type: "component", index: 1, value: NaN })).toThrow(RangeError);
    expect(() => reduce(state, { type: "projection", axis: 0, index: 2 })).toThrow(RangeError);
  });
});
