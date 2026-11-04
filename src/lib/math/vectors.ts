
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
