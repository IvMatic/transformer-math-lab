import { addVectors, clampCoordinate, snapToGrid, vectorMagnitude, type Vector2 } from "../math/vectors";
import { displacementBetween } from "../math/displacement";

export const MOVEMENT_BOUNDS = Object.freeze({ xMin: 0, xMax: 6, yMin: 0, yMax: 5 });
export const MOVEMENT_INITIAL = Object.freeze({ x: 1, y: 1 });
export const MOVEMENT_DESTINATION = Object.freeze({ x: 5, y: 4 });
export const MOVEMENT_STEP = 0.1;
export const MOVEMENT_TOLERANCE = 0.3;
export interface MovementConfiguration { readonly start: Readonly<Vector2>; readonly target: Readonly<Vector2> }
export const DEFAULT_MOVEMENT: MovementConfiguration = Object.freeze({ start: MOVEMENT_INITIAL, target: MOVEMENT_DESTINATION });

/** Local interaction policy: bounded tenths for both pointer and native controls.
 * This discretization belongs to this activity, never to coordinate transforms. */
export function constrainMovementPoint(point: Readonly<Vector2>): Vector2 {
  if (![point.x, point.y].every(Number.isFinite)) throw new RangeError("Movement positions must be finite.");
  const component = (value: number, min: number, max: number) => Number(snapToGrid(clampCoordinate(value, min, max), MOVEMENT_STEP).toFixed(1)) || 0;
  return {
    x: component(point.x, MOVEMENT_BOUNDS.xMin, MOVEMENT_BOUNDS.xMax),
    y: component(point.y, MOVEMENT_BOUNDS.yMin, MOVEMENT_BOUNDS.yMax),
  };
}
/** Euclidean center distance; inclusive tolerance with an eight-ulp input-scale
 * allowance for decimal subtraction at the boundary, not a visual rounding rule. */
export function reachedMovementDestination(point: Readonly<Vector2>, target: Readonly<Vector2> = MOVEMENT_DESTINATION): boolean {
  const distance = vectorMagnitude(displacementBetween(point, target));
  if (!Number.isFinite(distance)) throw new RangeError("Movement distance must be finite.");
  const rounding = 8 * Number.EPSILON * Math.max(1, Math.abs(point.x), Math.abs(point.y), Math.abs(target.x), Math.abs(target.y));
  return distance <= MOVEMENT_TOLERANCE + rounding;
}
export interface MovementState {
  readonly point: Readonly<Vector2>;
  /** A genuine position edit enables Check, independent of correctness.
   * Retained even on returning to the initial position; only reset clears it. */
  readonly hasInput: boolean;
  /** null until Check; edits clear submitted feedback. No score or attempt limit. */
  readonly feedback: boolean | null;
}
export function createMovementState(configuration: MovementConfiguration = DEFAULT_MOVEMENT): MovementState {
  return { point: { ...configuration.start }, hasInput: false, feedback: null };
}
export type MovementAction =
  | { readonly type: "move"; readonly point: Readonly<Vector2> }
  | { readonly type: "component"; readonly axis: "x" | "y"; readonly value: number }
  | { readonly type: "translate"; readonly displacement: Readonly<Vector2> }
  | { readonly type: "check" | "reset" };

function moved(state: MovementState, point: Readonly<Vector2>): MovementState {
  const constrained = constrainMovementPoint(point);
  if (constrained.x === state.point.x && constrained.y === state.point.y) return state;
  return { point: constrained, hasInput: true, feedback: null };
}
export function movementReducer(state: MovementState, action: MovementAction, configuration: MovementConfiguration = DEFAULT_MOVEMENT): MovementState {
  switch (action.type) {
    case "move": return moved(state, action.point);
    case "component": return moved(state, { ...state.point, [action.axis]: action.value });
    case "translate": return moved(state, addVectors(state.point, action.displacement));
    case "check": return state.hasInput ? { ...state, feedback: reachedMovementDestination(state.point, configuration.target) } : state;
    case "reset": return createMovementState(configuration);
  }
}
