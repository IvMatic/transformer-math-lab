import { clampCoordinate, vectorDirection, vectorMagnitude, type Vector2 } from "./vectors";
import { VECTOR_LAB_LIMIT, type VectorLaboratoryAction } from "./vectorLaboratory";

const TAU = 2 * Math.PI;
function finite(...values: number[]) {
  if (!values.every(Number.isFinite)) throw new RangeError("Direction calculations require finite inputs and results.");
}

/** Radians in [0,2π). Floating-point values rounding to 2π map to zero. */
export function normalizeAngle(radians: number): number {
  finite(radians);
  const remainder = radians % TAU;
  const angle = remainder < 0 ? remainder + TAU : remainder;
  return angle === 0 || angle === TAU ? 0 : angle;
}
export function degreesToRadians(degrees: number): number {
  finite(degrees);
  return normalizeAngle(degrees % 360 * Math.PI / 180);
}
export function radiansToDegrees(radians: number): number {
  return normalizeAngle(radians) * 180 / Math.PI;
}

/** Nonnegative radius; exact cardinal inputs give exact zero components.
 * Other angles use ordinary IEEE-754 sin/cos approximations without snapping.
 */
export function polarToVector(radius: number, radians: number): Vector2 {
  finite(radius, radians);
  if (radius < 0) throw new RangeError("Polar radius must be nonnegative.");
  const angle = normalizeAngle(radians);
  if (radius === 0) return { x: 0, y: 0 };
  if (angle === 0) return { x: radius, y: 0 };
  if (angle === Math.PI / 2) return { x: 0, y: radius };
  if (angle === Math.PI) return { x: -radius, y: 0 };
  if (angle === 3 * Math.PI / 2) return { x: 0, y: -radius };
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
}
export function vectorToPolar(vector: Readonly<Vector2>): { radius: number; angle: number | null } {
  const angle = vectorDirection(vector);
  const radius = vectorMagnitude(vector);
  finite(radius);
  return { radius, angle };
}
/** Unit direction for finite components; null only for the exact zero vector.
 * Scale first so the working norm lies in [1, sqrt(2)], avoiding subnormal
 * length rounding and overflow of the unscaled magnitude. The unscaled length
 * need not be representable. Inputs are unchanged; no near-zero threshold.
 * Nonfinite components throw RangeError, as in the other direction functions.
 */
export function unitDirectionVector(vector: Readonly<Vector2>): Vector2 | null {
  finite(vector.x, vector.y);
  const scale = Math.max(Math.abs(vector.x), Math.abs(vector.y));
  if (scale === 0) return null;
  const x = vector.x / scale, y = vector.y / scale;
  const radius = Math.hypot(x, y);
  return { x: x / radius, y: y / radius };
}
export function scaleDirectionVector(vector: Readonly<Vector2>, scalar: number): Vector2 {
  finite(vector.x, vector.y, scalar);
  const x = vector.x * scalar, y = vector.y * scalar;
  finite(x, y);
  return { x: x || 0, y: y || 0 };
}

/** Direction-mode policy only: continuous coordinates in the radius-5 disk.
 * No Cartesian rounding follows polar updates. Boundary errors of a few ulps
 * are retained rather than introducing magnitude drift through repeated clamps.
 */
export function constrainDirectionVector(vector: Readonly<Vector2>): Vector2 {
  const { radius } = vectorToPolar(vector);
  return radius > VECTOR_LAB_LIMIT
    ? scaleDirectionVector(vector, VECTOR_LAB_LIMIT / radius)
    : { x: vector.x || 0, y: vector.y || 0 };
}
/** Maximum editable component with the other component fixed in the disk. */
export function directionComponentLimit(other: number): number {
  finite(other);
  return Math.sqrt(Math.max(0, VECTOR_LAB_LIMIT ** 2 - other ** 2));
}
export type DirectionLaboratoryAction = VectorLaboratoryAction
  | { type: "rotate"; radians: number }
  | { type: "magnitude"; radius: number }
  | { type: "reverse" };

/** The vector is the sole state. There is no cached polar state or direction at zero. */
export function directionLaboratoryReducer(vector: Vector2, action: DirectionLaboratoryAction): Vector2 {
  switch (action.type) {
    case "set": return constrainDirectionVector(action.vector);
    case "reset": return constrainDirectionVector(action.initialVector);
    case "component": {
      finite(action.value);
      const limit = directionComponentLimit(vector[action.axis === "x" ? "y" : "x"]);
      return { ...vector, [action.axis]: clampCoordinate(action.value, -limit, limit) || 0 };
    }
    case "reverse": return scaleDirectionVector(vector, -1);
    case "rotate": {
      finite(action.radians);
      const { radius } = vectorToPolar(vector);
      return polarToVector(radius, action.radians);
    }
    case "magnitude": {
      finite(action.radius);
      const { angle } = vectorToPolar(vector);
      // +x is an explicit seeding convention when leaving zero, not its direction.
      return polarToVector(clampCoordinate(action.radius, 0, VECTOR_LAB_LIMIT), angle ?? 0);
    }
  }
}
