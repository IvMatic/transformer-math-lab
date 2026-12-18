import { describe, expect, it } from "vitest";
import { SYNTHETIC_TOKENS, EMBEDDING_DIMENSIONS, syntheticToken, syntheticEmbedding, componentSign, formatComponent, componentOpacity, inspectComponent, embeddingHeatmapLayout } from "./syntheticEmbeddings";

describe("Lesson 01 synthetic embeddings", () => {
  const approved = [
    { token: "cat", id: 12, values: [0.8, -0.4, 0.2, 0.6, -0.3, 0] },
    { token: "dog", id: 18, values: [-0.2, 0.7, -0.6, 0.1, 0, 0.4] },
    { token: "tree", id: 25, values: [0.3, 0, 0.9, -0.5, 0.2, -0.7] },
  ];
  it("looks up the exact approved six-vectors by ID, never by row number", () => {
    for (const entry of approved) {
      expect(syntheticToken(entry.id)).toMatchObject(entry);
      expect(syntheticEmbedding(entry.id, 6)).toEqual(entry.values);
    }
    for (const id of [0, 1, 2, 11, 12.5, NaN, Infinity]) expect(() => syntheticToken(id)).toThrow(RangeError);
  });
  it("protects the approved data and independently generated examples against mutation", () => {
    expect(Object.isFrozen(SYNTHETIC_TOKENS)).toBe(true);
    for (const token of SYNTHETIC_TOKENS) {
      expect(Object.isFrozen(token)).toBe(true);
      expect(Object.isFrozen(token.values)).toBe(true);
      for (const d of EMBEDDING_DIMENSIONS) expect(Object.isFrozen(syntheticEmbedding(token.id, d))).toBe(true);
    }
  });
  it.each(EMBEDDING_DIMENSIONS)("verifies every coordinate and row-major cell in dimension %i", d => {
    const layout = embeddingHeatmapLayout(d);
    expect(layout.columns * layout.rows).toBe(d);
    for (const token of approved) {
      const values = syntheticEmbedding(token.id, d);
      expect(values).toHaveLength(d);
      expect(values).toEqual(syntheticEmbedding(token.id, d));
      for (const [i, value] of values.entries()) {
        expect(Number.isFinite(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(-1); expect(value).toBeLessThanOrEqual(1);
        expect(Number.isInteger(value * 10)).toBe(true);
        expect(inspectComponent(values, i)).toMatchObject({ index: i, value });
        expect(Math.floor(i / layout.columns)).toBeLessThan(layout.rows);
      }
      if (d > 6) expect(values.slice(0, 6)).not.toEqual(token.values);
    }
  });
  it("generates each larger dimension independently, rather than taking nested prefixes", () => {
    for (const { id } of approved) {
      expect(syntheticEmbedding(id, 128).slice(0, 32)).not.toEqual(syntheticEmbedding(id, 32));
      expect(syntheticEmbedding(id, 768).slice(0, 128)).not.toEqual(syntheticEmbedding(id, 128));
    }
    expect(new Set(approved.map(t => JSON.stringify(syntheticEmbedding(t.id, 32)))).size).toBe(3);
  });
  it("rejects unsupported dimensions and out-of-range or fractional component indices", () => {
    for (const d of [0, 4, 8, 16, 31, 32.5, 769, NaN, Infinity]) {
      expect(() => syntheticEmbedding(12, d)).toThrow(RangeError);
      expect(() => embeddingHeatmapLayout(d)).toThrow(RangeError);
    }
    for (const i of [-1, 6, 1.5, NaN, Infinity]) expect(() => inspectComponent(approved[0].values, i)).toThrow(RangeError);
  });
  it("preserves signs and zero and uses exactly the same absolute-magnitude scale for legend and cells", () => {
    expect([-0.5, -0, 0.5].map(componentSign)).toEqual(["negative", "zero", "positive"]);
    expect([-0.5, -0, 0.5].map(formatComponent)).toEqual(["−0.5", "0.0", "+0.5"]);
    expect(componentOpacity(0)).toBe(0);
    expect(componentOpacity(1)).toBe(1); expect(componentOpacity(-1)).toBe(1);
    expect(componentOpacity(0.5)).toBeCloseTo(0.575, 12);
    expect(componentOpacity(-0.5)).toBe(componentOpacity(0.5));
    expect(componentOpacity(0.1)).toBeLessThan(componentOpacity(0.5));
    for (const n of [NaN, Infinity, -Infinity]) {
      expect(() => componentSign(n)).toThrow(); expect(() => formatComponent(n)).toThrow(); expect(() => componentOpacity(n)).toThrow();
    }
    for (const n of [-1.1, 1.1]) expect(() => componentOpacity(n)).toThrow();
  });
});
