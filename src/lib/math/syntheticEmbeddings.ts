/** Lesson 01 teaching data. No trained-model measurements or tokenizer claims. */
export const SYNTHETIC_TOKENS = Object.freeze([
  Object.freeze({ token: "cat", id: 12, values: Object.freeze([0.8, -0.4, 0.2, 0.6, -0.3, 0]), seed: 0x13579bdf }),
  Object.freeze({ token: "dog", id: 18, values: Object.freeze([-0.2, 0.7, -0.6, 0.1, 0, 0.4]), seed: 0x2468ace1 }),
  Object.freeze({ token: "tree", id: 25, values: Object.freeze([0.3, 0, 0.9, -0.5, 0.2, -0.7]), seed: 0x6a09e667 }),
] as const);
export const EMBEDDING_DIMENSIONS = [6, 32, 128, 768] as const;
export type EmbeddingDimension = typeof EMBEDDING_DIMENSIONS[number];
export type SyntheticTokenId = typeof SYNTHETIC_TOKENS[number]["id"];

export function syntheticToken(id: number) {
  const entry = Number.isInteger(id) ? SYNTHETIC_TOKENS.find(t => t.id === id) : undefined;
  if (!entry) throw new RangeError("Unknown synthetic token ID.");
  return entry;
}
function validateDimension(d: number): asserts d is EmbeddingDimension {
  if (!(EMBEDDING_DIMENSIONS as readonly number[]).includes(d)) throw new RangeError("Choose a supported synthetic dimension.");
}

/** IDs are lookup keys, never array offsets or arithmetic embedding inputs.
 * Six dimensions returns the approved data. Each larger dimension has its own
 * integer-seeded illustrative vector, not a prefix/extension of the six-vector.
 * Unsigned 32-bit arithmetic makes the generator reproducible across JS engines.
 * Values are tenths in [-1,1]; this has no learned or statistical interpretation. */
export function syntheticEmbedding(id: number, dimension: number): readonly number[] {
  const token = syntheticToken(id);
  validateDimension(dimension);
  if (dimension === 6) return token.values;
  let state = (token.seed ^ Math.imul(dimension, 0x9e3779b1)) >>> 0;
  return Object.freeze(Array.from({ length: dimension }, () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return ((state % 21) - 10) / 10;
  }));
}
export function componentSign(value: number): "positive" | "negative" | "zero" {
  if (!Number.isFinite(value)) throw new RangeError("Components must be finite.");
  return value > 0 ? "positive" : value < 0 ? "negative" : "zero";
}
export function formatComponent(value: number): string {
  const sign = componentSign(value);
  return sign === "zero" ? "0.0" : `${sign === "positive" ? "+" : "−"}${Math.abs(value).toFixed(1)}`;
}
/** Shared legend/cell scale. Zero is unfilled; nonzero opacity is 0.15+0.85|x|. */
export function componentOpacity(value: number): number {
  componentSign(value);
  if (Math.abs(value) > 1) throw new RangeError("The teaching color scale covers [-1,1].");
  return value === 0 ? 0 : 0.15 + 0.85 * Math.abs(value);
}
export function inspectComponent(values: readonly number[], index: number) {
  if (!Number.isInteger(index) || index < 0 || index >= values.length) throw new RangeError("Component index is outside the vector.");
  const value = values[index];
  return { index, value, sign: componentSign(value), text: formatComponent(value) };
}
/** Row-major arrangement only: the grid shape does not change dimensionality. */
export function embeddingHeatmapLayout(dimension: number) {
  validateDimension(dimension);
  const columns = dimension === 6 ? 6 : dimension === 32 ? 16 : 32;
  return { columns, rows: dimension / columns };
}
