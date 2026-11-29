import { clampCoordinate, snapToGrid, type Vector2 } from "../math/vectors";
import type { AnswerResult } from "./checkNumericAnswer";

export const CONSTRUCTION_LIMIT = 5;
export interface ConstructionChallengeState {
  readonly vector: Readonly<Vector2>;
  /** Editable text only; invalid drafts never become mathematical coordinates. */
  readonly inputs: Readonly<{ x: string; y: string }>;
  readonly feedback: Readonly<AnswerResult> | null;
}

export function createConstructionChallengeState(): ConstructionChallengeState {
  return { vector: { x: 1, y: 1 }, inputs: { x: "1", y: "1" }, feedback: null };
}

/** Numerical entry is strict; pointer input alone is snapped and clamped. */
export function parseConstructionComponent(input: string): number | null {
  if (!input.trim()) return null;
  const value = Number(input);
  return Number.isInteger(value) && Math.abs(value) <= CONSTRUCTION_LIMIT ? value || 0 : null;
}

export function constrainConstructionVector(vector: Readonly<Vector2>): Vector2 {
  if (![vector.x, vector.y].every(Number.isFinite)) throw new RangeError("Construction coordinates must be finite.");
  const component = (value: number) => snapToGrid(clampCoordinate(value, -CONSTRUCTION_LIMIT, CONSTRUCTION_LIMIT));
  return { x: component(vector.x), y: component(vector.y) };
}

export function checkVectorConstruction(vector: Readonly<Vector2>): AnswerResult {
  if (![vector.x, vector.y].every(value => Number.isInteger(value) && Math.abs(value) <= CONSTRUCTION_LIMIT)) {
    throw new RangeError("Construction requires integer coordinates in [-5,5].");
  }
  const correct = vector.x === 3 && vector.y === 2;
  return { correct, feedback: correct
    ? "Correct. Your vector has horizontal component 3 and vertical component 2."
    : "Not yet. Compare both components of your vector with the requested vector." };
}

export type ConstructionChallengeAction =
  | { readonly type: "drag"; readonly vector: Readonly<Vector2> }
  | { readonly type: "input"; readonly axis: "x" | "y"; readonly value: string }
  | { readonly type: "check" | "reset" };

/** One authoritative vector; valid entry and dragging synchronize the text fields.
 * Every edit clears submitted feedback, even when a draft is invalid. No attempts,
 * scores, navigation coupling or mathematical state outside this reducer.
 */
export function constructionChallengeReducer(state: ConstructionChallengeState, action: ConstructionChallengeAction): ConstructionChallengeState {
  switch (action.type) {
    case "reset": return createConstructionChallengeState();
    case "drag": {
      const vector = constrainConstructionVector(action.vector);
      return { vector, inputs: { x: String(vector.x), y: String(vector.y) }, feedback: null };
    }
    case "input": {
      const value = parseConstructionComponent(action.value);
      return {
        vector: value === null ? state.vector : { ...state.vector, [action.axis]: value },
        inputs: { ...state.inputs, [action.axis]: action.value }, feedback: null,
      };
    }
    case "check": return { ...state, feedback: [state.inputs.x, state.inputs.y].some(input => parseConstructionComponent(input) === null)
      ? { correct: false, feedback: "Enter integer components from −5 to 5 before checking." }
      : checkVectorConstruction(state.vector) };
  }
}
