import { addVectors, clampCoordinate, type Vector2 } from "../math/vectors";
import { displacementBetween, displacementReveal } from "../math/displacement";

export const DISPLACEMENT_VALUES = Object.freeze([-3, -2, -1, 0, 1, 2, 3]);
export type ComponentSetting = Readonly<{ kind: "editable"; choices?: readonly number[] }> | Readonly<{ kind: "fixed"; value: number }>;
/** Runtime selection policy; version-one schema cannot author the optional list. */
export function displacementChoices(setting: ComponentSetting): readonly number[] {
  if (setting.kind === "fixed") return DISPLACEMENT_VALUES.includes(setting.value) ? [setting.value] : [];
  return setting.choices ?? DISPLACEMENT_VALUES;
}
export interface DisplacementPair {
  readonly id: string;
  readonly start: Readonly<Vector2>;
  readonly target: Readonly<Vector2>;
}
/** Lesson-local authored configuration, not an activity registry. One vector may
 * apply to one or several point/target pairs. */
export interface DisplacementActivityConfig {
  readonly id: string;
  readonly question: string;
  readonly pairs: readonly [DisplacementPair, ...DisplacementPair[]];
  readonly components: readonly [ComponentSetting, ComponentSetting];
  readonly correctMessage: string;
  readonly notation?: "pair" | "column";
  readonly hint?: string;
  readonly animatePreview?: boolean;
}
const editable = Object.freeze({ kind: "editable" } as const);
const zero = Object.freeze({ kind: "fixed", value: 0 } as const);
export const HORIZONTAL_DISPLACEMENT: DisplacementActivityConfig = Object.freeze({
  id: "horizontal-displacement",
  question: "Complete the horizontal component to move the point to its target.",
  pairs: Object.freeze([Object.freeze({ id: "journey", start: Object.freeze({ x: -1, y: 3 }), target: Object.freeze({ x: 2, y: 3 }) })] as const),
  components: Object.freeze([editable, zero] as const),
  animatePreview: true,
  correctMessage: "Three units right, with no vertical change: (3, 0) moves the point from (−1, 3) to (2, 3).",
});
export const VERTICAL_DISPLACEMENT: DisplacementActivityConfig = Object.freeze({
  id: "vertical-displacement",
  question: "Complete the vertical component to move the point to its target.",
  pairs: Object.freeze([Object.freeze({ id: "journey", start: Object.freeze({ x: 2, y: 4 }), target: Object.freeze({ x: 2, y: 2 }) })] as const),
  components: Object.freeze([zero, editable] as const),
  animatePreview: true,
  correctMessage: "Two units down, with no horizontal change: (0, −2) moves the point from (2, 4) to (2, 2).",
});

export const BOTH_COMPONENTS_DISPLACEMENT: DisplacementActivityConfig = Object.freeze({
  id: "both-components",
  question: "Complete both components to move the point to its target.",
  pairs: Object.freeze([Object.freeze({ id: "journey", start: Object.freeze({ x: -2, y: 0 }), target: Object.freeze({ x: 1, y: 2 }) })] as const),
  components: Object.freeze([editable, editable] as const),
  notation: "column",
  animatePreview: true,
  hint: "The top entry is horizontal change; the bottom entry is vertical change. Preview your vector, then Check to move the point.",
  correctMessage: "Three units right and two units up: (3, 2) moves the point from (−2, 0) to (1, 2). The column records horizontal change above vertical change.",
});
export const REVERSE_DISPLACEMENT: DisplacementActivityConfig = Object.freeze({
  id: "reverse-displacement",
  question: "Find the vector that moves the point back to its original position.",
  pairs: Object.freeze([Object.freeze({ id: "journey", start: Object.freeze({ x: 1, y: 2 }), target: Object.freeze({ x: -2, y: 0 }) })] as const),
  components: Object.freeze([editable, editable] as const),
  notation: "column",
  animatePreview: true,
  hint: "Use the same two entries for the return journey. Preview your vector, then Check to move the point.",
  correctMessage: "The return displacement (−3, −2) reverses both signs of (3, 2): three units left and two units down.",
});
export const MULTIPLE_POINTS_DISPLACEMENT: DisplacementActivityConfig = Object.freeze({
  id: "multiple-point-displacement",
  question: "Find one vector that moves all three points to their targets.",
  pairs: Object.freeze([
    Object.freeze({ id: "point-1", start: Object.freeze({ x: -3, y: 1 }), target: Object.freeze({ x: -5, y: 4 }) }),
    Object.freeze({ id: "point-2", start: Object.freeze({ x: 0, y: 2 }), target: Object.freeze({ x: -2, y: 5 }) }),
    Object.freeze({ id: "point-3", start: Object.freeze({ x: 2, y: -3 }), target: Object.freeze({ x: 0, y: 0 }) }),
  ] as const),
  components: Object.freeze([editable, editable] as const),
  notation: "column",
  animatePreview: true,
  hint: "One column controls all three blue points. Match each A with its orange target B of the same number. B3 is the origin O.",
  correctMessage: "One displacement (−2, 3) moves every point two units left and three units up. The same vector describes the change at different starting positions.",
});

export function initialDisplacementValues(config: DisplacementActivityConfig): [number | null, number | null] {
  if (!config.pairs.length || config.components.length !== 2 || !config.components.some(c => c.kind === "editable") ||
    new Set(config.pairs.map(p => p.id)).size !== config.pairs.length) throw new RangeError("Displacement activities need distinct pairs and an editable component.");
  const expected = displacementBetween(config.pairs[0].start, config.pairs[0].target);
  for (const pair of config.pairs) {
    const vector = displacementBetween(pair.start, pair.target);
    if (vector.x !== expected.x || vector.y !== expected.y) throw new RangeError("One displacement must reach every target.");
  }
  const answer = [expected.x, expected.y];
  for (const [index, setting] of config.components.entries()) {
    const choices = displacementChoices(setting);
    if (!choices.length || !choices.every(Number.isFinite) || new Set(choices).size !== choices.length || !choices.includes(answer[index])) throw new RangeError("The authored displacement must be selectable and agree with fixed components.");
  }
  return config.components.map(c => c.kind === "fixed" ? c.value : null) as [number | null, number | null];
}

/** Completeness is independent of correctness. An unanswered value never becomes
 * an implicit zero. This also rejects attempts to change an authored fixed value. */
export function displacementDraftVector(config: DisplacementActivityConfig, values: readonly (number | null)[]): Readonly<Vector2> | null {
  if (values.length !== 2 || !values.every((v, i) => {
    const setting = config.components[i];
    return v !== null && displacementChoices(setting).includes(v);
  })) return null;
  return Object.freeze({ x: values[0]!, y: values[1]! });
}
export interface DisplacementResult extends DisplacementPair { readonly end: Readonly<Vector2> }
export interface DisplacementPreview {
  readonly from: Readonly<Vector2>;
  readonly to: Readonly<Vector2>;
  readonly vector: Readonly<Vector2>;
}
/** Display-only interpolation with the same linear progress as Check movement.
 * Exact endpoints are preserved; the selected answer never depends on a frame. */
export function interpolateDisplacementPreview(from: Readonly<Vector2>, to: Readonly<Vector2>, position: number): Readonly<Vector2> {
  if (!Number.isFinite(position)) throw new RangeError("Preview progress must be finite.");
  const u = clampCoordinate(position, 0, 1);
  const scene = displacementReveal(from, to, u);
  // Preserve exact authored endpoints even after an interrupted fractional frame.
  return u === 1 ? { ...to } : u === 0 ? { ...from } : scene.end;
}
/** Preview and submission share exact geometry; no correctness, timing, SVG,
 * rounding or domain clamping. Copies protect submitted geometry from mutation. */
export function displacementPrediction(config: DisplacementActivityConfig, values: readonly (number | null)[]) {
  const vector = displacementDraftVector(config, values);
  if (!vector) return null;
  const positions: readonly DisplacementResult[] = Object.freeze(config.pairs.map(pair => {
    const end = addVectors(pair.start, vector);
    displacementBetween(pair.start, end); // Existing finite/overflow validation.
    return Object.freeze({ id: pair.id, start: Object.freeze({ ...pair.start }), target: Object.freeze({ ...pair.target }), end: Object.freeze(end) });
  }));
  return Object.freeze({ vector, positions });
}
