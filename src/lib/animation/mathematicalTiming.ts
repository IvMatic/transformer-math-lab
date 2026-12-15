import type { Vector2 } from "../math/vectors";

/** Owner-approved mathematical units/second for all mathematical movement.
 * This is the single configurable speed for mathematical movement. */
export const MATHEMATICAL_MOVEMENT_SPEED = 4.0;

/** Linear movement at constant mathematical speed, independent of SVG scale.
 * Zero displacement returns 0: callers skip movement rather than animate a direction.
 * Finite components and positive finite speed are required. Unrepresentable lengths
 * or positive durations throw instead of returning Infinity or silently becoming zero. */
export function mathematicalMovementDuration(vector: Readonly<Vector2>, speed = MATHEMATICAL_MOVEMENT_SPEED): number {
  if (![vector.x, vector.y].every(Number.isFinite) || !Number.isFinite(speed) || speed <= 0) {
    throw new RangeError("Movement needs finite components and a positive finite speed.");
  }
  const length = Math.hypot(vector.x, vector.y);
  if (!Number.isFinite(length)) throw new RangeError("Movement length must remain finite.");
  if (length === 0) return 0;
  // Divide before multiplying to avoid unnecessary intermediate overflow.
  const durationMs = (length / speed) * 1000;
  if (!Number.isFinite(durationMs) || durationMs <= 0) throw new RangeError("Movement duration must remain positive and finite.");
  return durationMs;
}
