import { displacementBetween, displacementReveal } from "./displacement";
import { clampCoordinate, type Vector2 } from "./vectors";

/** A parameter-driven mathematical scene, reusable by Explore and Math.
 * Finite progress clamps to [0,1]. Boundaries retain continuous point motion;
 * reversal starts a new arrow at B, rather than morphing unrelated geometry. */
export function positionDisplacementScene(start: Readonly<Vector2>, end: Readonly<Vector2>, position: number) {
  displacementBetween(start, end); // Existing finite input/result validation.
  if (!Number.isFinite(position)) throw new RangeError("Scene progress must be finite.");
  const u = clampCoordinate(position, 0, 1);
  const returning = u >= 0.7;
  const phase = u < 0.3 ? "movement" : u < 0.55 ? "arrow" : u < 0.7 ? "notation" : "reversal";
  const arrowProgress = returning ? clampCoordinate((u - 0.7) / 0.25, 0, 1) : clampCoordinate((u - 0.3) / 0.25, 0, 1);
  return {
    start, end, phase, returning, showArrow: u >= 0.3, showNotation: u >= 0.55,
    point: returning ? displacementReveal(end, start, arrowProgress).end : displacementReveal(start, end, clampCoordinate(u / 0.3, 0, 1)).end,
    arrow: returning ? displacementReveal(end, start, arrowProgress) : displacementReveal(start, end, arrowProgress),
  };
}
