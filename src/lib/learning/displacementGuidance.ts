import { addVectors, type Vector2 } from "../math/vectors";
import { DISPLACEMENT } from "../math/displacement";

export type DisplacementPresetId = "start-at-origin" | "end-at-origin" | "negative-start" | "positive-start";
export interface DisplacementPreset {
  readonly id: DisplacementPresetId;
  readonly label: string;
  readonly parameters: { readonly start: Readonly<Vector2> };
}
/** Fixed data, not executable instructions. The existing reducer validates updates. */
export const DISPLACEMENT_PRESETS: readonly DisplacementPreset[] = Object.freeze(([
  { id: "start-at-origin", label: "Start at the origin: P = (0, 0)", parameters: { start: { x: 0, y: 0 } } },
  { id: "end-at-origin", label: "End at the origin: P = (−3, −2)", parameters: { start: { x: -3, y: -2 } } },
  { id: "negative-start", label: "Negative starting coordinates: P = (−4, −3)", parameters: { start: { x: -4, y: -3 } } },
  { id: "positive-start", label: "Positive starting coordinates: P = (1, 2)", parameters: { start: { x: 1, y: 2 } } },
] satisfies DisplacementPreset[]).map((preset) => Object.freeze({ ...preset, parameters: Object.freeze({ start: Object.freeze(preset.parameters.start) }) })));

export type DisplacementObservationId = "start-origin" | "end-origin" | "negative-start" | "positive-start" | "translation-invariance";
export interface DisplacementObservation { readonly id: DisplacementObservationId; readonly text: string }

/** Educational interpretation only: no snapping, clamping, scoring or state.
 * Precedence: start origin > end origin > both negative > both positive > general.
 * In particular, end-origin takes priority over its negative starting coordinates.
 */
export function displacementObservation(start: Readonly<Vector2>): DisplacementObservation {
  if (![start.x, start.y].every(Number.isFinite)) throw new RangeError("Observation coordinates must be finite.");
  const end = addVectors(start, DISPLACEMENT);
  if (start.x === 0 && start.y === 0) return {
    id: "start-origin", text: "P is at the origin, so Q = (3, 2). The translated arrow coincides with the reference at this position.",
  };
  if (end.x === 0 && end.y === 0) return {
    id: "end-origin", text: "Q is at the origin. P = (−3, −2), yet Q − P = (3, 2): ending at zero does not make the displacement zero.",
  };
  if (start.x < 0 && start.y < 0) return {
    id: "negative-start", text: "Both coordinates of P are negative. These signs describe its position; the displacement still goes three units right and two units up.",
  };
  if (start.x > 0 && start.y > 0) return {
    id: "positive-start", text: "Both coordinates of P are positive. These coordinates describe its position; the displacement remains (3, 2).",
  };
  return {
    id: "translation-invariance", text: "At this position, Q − P remains (3, 2). The readings illustrate translation invariance; they do not prove it.",
  };
}


const COMPACT_OBSERVATIONS: Readonly<Record<DisplacementObservationId, string>> = Object.freeze({
  "start-origin": "P is the origin; Q shows the displacement coordinates.",
  "end-origin": "Q is the origin; P and Q are still different points.",
  "negative-start": "Negative position coordinates can still move right and up.",
  "positive-start": "P is right of and above the origin.",
  "translation-invariance": "Watch how both endpoints move together.",
});
/** Short visual-story guidance reuses the same validated, deterministic case selection. */
export function compactDisplacementObservation(start: Readonly<Vector2>): DisplacementObservation {
  const observation = displacementObservation(start);
  return { id: observation.id, text: COMPACT_OBSERVATIONS[observation.id] };
}
