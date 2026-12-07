import { addVectors, clampCoordinate, snapToGrid, vectorMagnitude, type Vector2 } from "../math/vectors";
import { displacementBetween } from "../math/displacement";

export const MOVEMENT_BOUNDS = Object.freeze({ xMin: -4, xMax: 4, yMin: -2, yMax: 2 });
export const MOVEMENT_INITIAL = Object.freeze({ x: -2.5, y: -1 });
export const MOVEMENT_DESTINATION = Object.freeze({ x: 2.5, y: 1 });
export const MOVEMENT_STEP = 0.1;
export const MOVEMENT_TOLERANCE = 0.3;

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
export function reachedMovementDestination(point: Readonly<Vector2>): boolean {
  const distance = vectorMagnitude(displacementBetween(point, MOVEMENT_DESTINATION));
  if (!Number.isFinite(distance)) throw new RangeError("Movement distance must be finite.");
  const rounding = 8 * Number.EPSILON * Math.max(1, Math.abs(point.x), Math.abs(point.y), Math.abs(MOVEMENT_DESTINATION.x), Math.abs(MOVEMENT_DESTINATION.y));
  return distance <= MOVEMENT_TOLERANCE + rounding;
}
export interface MovementState {
  readonly point: Readonly<Vector2>;
  /** null until Check; edits clear the submitted result. No score or attempts. */
  readonly feedback: boolean | null;
}
export function createMovementState(): MovementState {
  return { point: { ...MOVEMENT_INITIAL }, feedback: null };
}
export type MovementAction =
  | { readonly type: "move"; readonly point: Readonly<Vector2> }
  | { readonly type: "component"; readonly axis: "x" | "y"; readonly value: number }
  | { readonly type: "translate"; readonly displacement: Readonly<Vector2> }
  | { readonly type: "check" | "reset" };

export function movementReducer(state: MovementState, action: MovementAction): MovementState {
  switch (action.type) {
    case "move": return { point: constrainMovementPoint(action.point), feedback: null };
    case "component": return { point: constrainMovementPoint({ ...state.point, [action.axis]: action.value }), feedback: null };
    case "translate": return { point: constrainMovementPoint(addVectors(state.point, action.displacement)), feedback: null };
    case "check": return { ...state, feedback: reachedMovementDestination(state.point) };
    case "reset": return createMovementState();
  }
}
