import { addVectors, clampCoordinate, type Vector2 } from "./vectors";

export interface DisplacementDomain {
  readonly xMin: number; readonly xMax: number;
  readonly yMin: number; readonly yMax: number;
}
function finite(point: Readonly<Vector2>) {
  if (![point.x, point.y].every(Number.isFinite)) throw new RangeError("Positions must be finite.");
}
/** Signed endpoint minus starting point; no interaction or display policy. */
export function displacementBetween(start: Readonly<Vector2>, end: Readonly<Vector2>): Vector2 {
  finite(start); finite(end);
  const vector = { x: end.x - start.x, y: end.y - start.y };
  finite(vector);
  return vector;
}
/** Constrain only the starting point so both ends remain in a finite domain.
 * Displacement is unchanged. No snapping, rounding, scale or authored defaults. */
export function constrainTranslationStart(point: Readonly<Vector2>, vector: Readonly<Vector2>, domain: DisplacementDomain): Vector2 {
  finite(point); finite(vector);
  const { xMin, xMax, yMin, yMax } = domain;
  if (![xMin, xMax, yMin, yMax, xMax - xMin, yMax - yMin].every(Number.isFinite) || xMin >= xMax || yMin >= yMax) {
    throw new RangeError("Translation domain must have finite increasing bounds and finite spans.");
  }
  const left = xMin - Math.min(0, vector.x), right = xMax - Math.max(0, vector.x);
  const bottom = yMin - Math.min(0, vector.y), top = yMax - Math.max(0, vector.y);
  if (![left, right, bottom, top].every(Number.isFinite) || left > right || bottom > top) throw new RangeError("Displacement does not fit the domain.");
  return { x: clampCoordinate(point.x, left, right), y: clampCoordinate(point.y, bottom, top) };
}
/** Deterministic straight-arrow reveal, not a reconstruction of a travelled path.
 * Finite timeline positions clamp to [0,1]. Geometry remains mathematical. */
export function displacementReveal(start: Readonly<Vector2>, end: Readonly<Vector2>, position: number) {
  if (!Number.isFinite(position)) throw new RangeError("Reveal position must be finite.");
  const vector = displacementBetween(start, end);
  const u = clampCoordinate(position, 0, 1);
  const revealed = { x: vector.x * u, y: vector.y * u };
  const endpoint = addVectors(start, revealed);
  finite(endpoint);
  return { start, vector: revealed, end: endpoint };
}
