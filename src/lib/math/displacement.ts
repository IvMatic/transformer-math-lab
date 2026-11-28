import { clampCoordinate, snapToGrid } from "./vectors";
import type { Vector2 } from "./vectors";

export const DISPLACEMENT = Object.freeze({ x: 3, y: 2 });
export const INITIAL_DISPLACEMENT_START = Object.freeze({ x: -2, y: 0 });
export const DISPLACEMENT_START_MIN = -4;
export const DISPLACEMENT_START_MAX = 2;

/** Experiment policy shared by sliders and dragging, not coordinate conversion. */
export function constrainDisplacementStart(start: Readonly<Vector2>): Vector2 {
  if (!Number.isFinite(start.x) || !Number.isFinite(start.y)) {
    throw new RangeError("Starting point coordinates must be finite.");
  }
  const component = (value: number) => snapToGrid(clampCoordinate(value, DISPLACEMENT_START_MIN, DISPLACEMENT_START_MAX));
  return { x: component(start.x), y: component(start.y) };
}

export type DisplacementAction =
  | { type: "set"; start: Readonly<Vector2> }
  | { type: "component"; axis: "x" | "y"; value: number }
  | { type: "reset" };

/** P is the only mathematical state. Q is derived by the experiment as P + v. */
export function displacementReducer(start: Vector2, action: DisplacementAction): Vector2 {
  switch (action.type) {
    case "set": return constrainDisplacementStart(action.start);
    case "component": return constrainDisplacementStart({ ...start, [action.axis]: action.value });
    case "reset": return { ...INITIAL_DISPLACEMENT_START };
  }
}
