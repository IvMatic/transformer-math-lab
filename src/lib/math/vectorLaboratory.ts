import { clampCoordinate, snapToGrid } from "./vectors";
import type { Vector2 } from "./vectors";

export const VECTOR_LAB_LIMIT = 5;
export const VECTOR_LAB_STEP = 0.1;

/** Experiment policy, separate from coordinate conversion and interaction. */
export function constrainLaboratoryVector(vector: Readonly<Vector2>): Vector2 {
  if (!Number.isFinite(vector.x) || !Number.isFinite(vector.y)) {
    throw new RangeError("Laboratory vector components must be finite.");
  }
  const component = (value: number) => {
    const bounded = clampCoordinate(value, -VECTOR_LAB_LIMIT, VECTOR_LAB_LIMIT);
    // Deliberately discretize experiment state, then remove binary decimal noise.
    return Number(snapToGrid(bounded, VECTOR_LAB_STEP).toFixed(1)) || 0;
  };
  return { x: component(vector.x), y: component(vector.y) };
}

export type VectorLaboratoryAction =
  | { type: "set"; vector: Readonly<Vector2> }
  | { type: "component"; axis: "x" | "y"; value: number }
  | { type: "reset"; initialVector: Readonly<Vector2> };

/** One mathematical state shared by pointer input, sliders, results and reset. */
export function vectorLaboratoryReducer(vector: Vector2, action: VectorLaboratoryAction): Vector2 {
  switch (action.type) {
    case "set": return constrainLaboratoryVector(action.vector);
    case "component": return constrainLaboratoryVector({ ...vector, [action.axis]: action.value });
    case "reset": return constrainLaboratoryVector(action.initialVector);
  }
}
