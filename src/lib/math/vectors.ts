
export interface Vector2 {
  x: number;
  y: number;
}

export function vectorMagnitude(v: Vector2): number {
  return Math.hypot(v.x, v.y);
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
