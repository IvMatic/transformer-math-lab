import { addVectors, standardBasisComponents, type Vector2 } from "../math/vectors";
import { parseConstructionComponent } from "./vectorConstructionChallenge";

export const COEFFICIENT_TARGET: Readonly<Vector2> = Object.freeze({ x: -3, y: 4 });
export interface CoefficientSubmission {
  readonly vector: Readonly<Vector2> | null;
  readonly correct: boolean;
  readonly feedback: string;
}
export interface VectorCoefficientState {
  readonly inputs: Readonly<{ a: string; b: string }>;
  /** A submitted snapshot, not a second editable mathematical state. */
  readonly submission: CoefficientSubmission | null;
}
export function createVectorCoefficientState(): VectorCoefficientState {
  return { inputs: { a: "", b: "" }, submission: null };
}

/** Fixed standard orthonormal basis: u=a e₁+b e₂=(a,b). Exact integer
 * comparison; no tolerance, symbolic parsing, coercion of empty strings or
 * rounding. Shared parser accepts only finite integers in [-5,5].
 */
export function checkVectorCoefficients(inputs: VectorCoefficientState["inputs"]): CoefficientSubmission {
  const a = parseConstructionComponent(inputs.a), b = parseConstructionComponent(inputs.b);
  if (a === null || b === null) return {
    vector: null, correct: false, feedback: "Enter both coefficients as integers from −5 to 5.",
  };
  const components = standardBasisComponents({ x: a, y: b });
  const vector = addVectors(components.horizontal, components.vertical);
  const horizontal = vector.x === COEFFICIENT_TARGET.x, vertical = vector.y === COEFFICIENT_TARGET.y;
  return {
    vector, correct: horizontal && vertical,
    feedback: horizontal && vertical ? "Correct. Your coefficients reproduce the target vector."
      : horizontal ? "The horizontal component matches. Reconsider the vertical coefficient."
      : vertical ? "The vertical component matches. Reconsider the horizontal coefficient."
      : "Neither component matches yet. Compare the direction and endpoint of each vector.",
  };
}
export type VectorCoefficientAction =
  | { readonly type: "input"; readonly coefficient: "a" | "b"; readonly value: string }
  | { readonly type: "check" | "reset" };

/** Inputs own local answer state; any edit invalidates all submitted results.
 * No navigation coupling, attempt limits, scores or input mutation.
 */
export function vectorCoefficientReducer(state: VectorCoefficientState, action: VectorCoefficientAction): VectorCoefficientState {
  switch (action.type) {
    case "input": return { inputs: { ...state.inputs, [action.coefficient]: action.value }, submission: null };
    case "check": return { ...state, submission: checkVectorCoefficients(state.inputs) };
    case "reset": return createVectorCoefficientState();
  }
}
