import { displacementBetween, displacementReveal } from "./displacement";
import { componentConstructionScene } from "./componentConstruction";
import { clampCoordinate, type Vector2 } from "./vectors";

/** First shared Explore/Math family. Finite normalized progress clamps to [0,1].
 * The point moves directly A→B; subsequent guides describe coordinate differences,
 * never a claimed travelled path. No clock, rendering or educational progression. */
export function positionDisplacementScene(start: Readonly<Vector2>, end: Readonly<Vector2>, position: number) {
  const vector = displacementBetween(start, end);
  if (!Number.isFinite(position)) throw new RangeError("Scene progress must be finite.");
  const u = clampCoordinate(position, 0, 1);
  // Exact construction-stage boundaries at u=.6 and u=.8 avoid floating-point
  // rounding leaving a completed guide fractionally unrevealed.
  const guideProgress = u < 0.6 ? clampCoordinate((u - 0.4) / 0.2, 0, 1) / 3
    : u < 0.8 ? (1 + clampCoordinate((u - 0.6) / 0.2, 0, 1)) / 3
    : (2 + clampCoordinate((u - 0.8) / 0.2, 0, 1)) / 3;
  const phase = u < 0.25 ? "movement" : u < 0.4 ? "arrow" : u < 0.6 ? "horizontal" : u < 0.8 ? "vertical" : "notation";
  return {
    start: { ...start }, end: { ...end }, vector, phase,
    point: displacementReveal(start, end, clampCoordinate(u / 0.25, 0, 1)).end,
    arrow: displacementReveal(start, end, clampCoordinate((u - 0.25) / 0.15, 0, 1)),
    construction: componentConstructionScene(start, vector, guideProgress),
    showArrow: u >= 0.25, showGuides: u >= 0.4, showNotation: u >= 0.4, showPair: u >= 0.8,
  };
}
