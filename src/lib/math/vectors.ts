
export interface Vector2 {
  x: number;
  y: number;
}

export function vectorMagnitude(v: Vector2): number {
  return Math.hypot(v.x, v.y);
}

/**
 * Direction in an orthonormal Cartesian plane, counterclockwise from +x.
 * Returns radians in [0, 2π), or null for the exact zero vector (no direction).
 * Rejects nonfinite components. Values use ordinary floating-point precision;
 * an angle rounding to 2π is represented by the equivalent angle zero.
 */
export function vectorDirection(v: Readonly<Vector2>): number | null {
  if (!Number.isFinite(v.x) || !Number.isFinite(v.y)) {
    throw new RangeError("Vector components must be finite.");
  }
  if (v.x === 0 && v.y === 0) return null;
  const angle = Math.atan2(v.y, v.x);
  const positive = angle < 0 ? angle + 2 * Math.PI : angle;
  return positive === 0 || positive === 2 * Math.PI ? 0 : positive;
}

export function addVectors(
  a: Vector2,
  b: Vector2
): Vector2 {
  return {
    x: a.x + b.x,
    y: a.y + b.y,
  };
}

export const STANDARD_BASIS = Object.freeze({
  e1: Object.freeze({ x: 1, y: 0 }),
  e2: Object.freeze({ x: 0, y: 1 }),
});

/** Component vectors in the fixed standard basis, not a change of basis. */
export function standardBasisComponents(vector: Readonly<Vector2>): {
  horizontal: Vector2;
  vertical: Vector2;
} {
  if (!Number.isFinite(vector.x) || !Number.isFinite(vector.y)) {
    throw new RangeError("Vector components must be finite.");
  }
  return { horizontal: { x: vector.x, y: 0 }, vertical: { x: 0, y: vector.y } };
}

export function euclideanNorm(
  components: readonly number[]
): number {
  return Math.hypot(...components);
}


export function snapToGrid(
  value: number,
  step = 1
): number {
  return Math.round(value / step) * step || 0;
}

export function clampCoordinate(
  value: number,
  min: number,
  max: number
): number {
  return Math.max(min, Math.min(max, value));
}

export function hasTargetMagnitude(
  vector: Vector2,
  target: number,
  tolerance = 0.001
): boolean {
  return (
    Math.abs(vectorMagnitude(vector) - target)
    <= tolerance
  );
}
