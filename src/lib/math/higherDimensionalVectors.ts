import { clampCoordinate, euclideanNorm, snapToGrid, type Vector2 } from "./vectors";

export const VECTOR_DIMENSIONS = [2, 3, 4, 8] as const;
export type VectorDimension = typeof VECTOR_DIMENSIONS[number];
export type ProjectionIndices = readonly [number, number]; // Zero-based internally; UI is one-based.
export interface HigherDimensionalState {
  readonly components: readonly number[];
  readonly indices: ProjectionIndices;
}
export const HIGHER_VECTOR_LIMIT = 5;
export const HIGHER_VECTOR_STEP = 0.1;

function validateDimension(n: number): asserts n is VectorDimension {
  if (!(VECTOR_DIMENSIONS as readonly number[]).includes(n)) throw new RangeError("Supported dimensions are 2, 3, 4 and 8.");
}
function validateIndices(n: number, indices: ProjectionIndices) {
  if (indices.length !== 2 || indices[0] === indices[1] ||
      !indices.every((i) => Number.isInteger(i) && i >= 0 && i < n)) {
    throw new RangeError("Projection requires two distinct active coordinate indices.");
  }
}
/** Coordinate projection in the fixed standard orthonormal basis of Rⁿ.
 * Numerical sums/norms are floating-point approximations. Equality is classified
 * from omitted coordinates themselves, never from rounded norms or a tolerance.
 */
export function coordinateProjection(components: readonly number[], indices: ProjectionIndices) {
  if (components.length < 2 || !Array.from(components).every(Number.isFinite)) throw new RangeError("At least two finite components are required.");
  validateIndices(components.length, indices);
  const contributions = components.map((x) => x * x);
  const squaredNorm = contributions.reduce((sum, x) => sum + x, 0);
  if (!Number.isFinite(squaredNorm)) throw new RangeError("Squared norm must be finite.");
  const [i, j] = indices;
  const projection: Vector2 = { x: components[i], y: components[j] };
  const omitted = components.filter((_, k) => k !== i && k !== j);
  return {
    projection, contributions, squaredNorm,
    norm: euclideanNorm(components),
    projectedNorm: euclideanNorm([projection.x, projection.y]),
    projectedSquaredNorm: contributions[i] + contributions[j],
    omittedSquaredNorm: omitted.reduce((sum, x) => sum + x * x, 0),
    preservesNorm: omitted.every((x) => x === 0),
  };
}
function componentValue(value: number): number {
  if (!Number.isFinite(value)) throw new RangeError("Components must be finite.");
  return Number(snapToGrid(clampCoordinate(value, -HIGHER_VECTOR_LIMIT, HIGHER_VECTOR_LIMIT), HIGHER_VECTOR_STEP).toFixed(1)) || 0;
}
export function createHigherDimensionalState(initial: readonly number[]): HigherDimensionalState {
  validateDimension(initial.length);
  return { components: Array.from(initial, componentValue), indices: [0, 1] };
}
export type HigherDimensionalAction =
  | { type: "dimension"; dimension: number }
  | { type: "component"; index: number; value: number }
  | { type: "projection"; axis: 0 | 1; index: number }
  | { type: "reset"; initial: readonly number[] };

/** One active vector, with projection selection as view configuration.
 * Growing appends zeros; shrinking permanently discards removed components.
 * Missing axes are replaced by the lowest available index. Selecting the other
 * axis swaps the pair, so projection coordinates always remain distinct.
 */
export function higherDimensionalReducer(state: HigherDimensionalState, action: HigherDimensionalAction): HigherDimensionalState {
  switch (action.type) {
    case "reset": return createHigherDimensionalState(action.initial);
    case "dimension": {
      validateDimension(action.dimension);
      const components = Array.from({ length: action.dimension }, (_, i) => state.components[i] ?? 0);
      const indices = [...state.indices];
      for (const axis of [0, 1] as const) {
        if (indices[axis] >= action.dimension) indices[axis] = components.findIndex((_, i) => i !== indices[1 - axis]);
      }
      return { components, indices: [indices[0], indices[1]] };
    }
    case "component": {
      if (!Number.isInteger(action.index) || action.index < 0 || action.index >= state.components.length) throw new RangeError("Component index must be active.");
      return { ...state, components: state.components.map((v, i) => i === action.index ? componentValue(action.value) : v) };
    }
    case "projection": {
      if ((action.axis !== 0 && action.axis !== 1) || !Number.isInteger(action.index) || action.index < 0 || action.index >= state.components.length) throw new RangeError("Projection index must be active.");
      const indices = [...state.indices];
      const other = action.axis === 0 ? 1 : 0;
      if (action.index === indices[other]) indices[other] = indices[action.axis];
      indices[action.axis] = action.index;
      return { ...state, indices: [indices[0], indices[1]] };
    }
  }
}
