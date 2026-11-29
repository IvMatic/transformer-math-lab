import { addVectors, clampCoordinate, standardBasisComponents, type Vector2 } from "./vectors";

export interface VectorConstructionSegment {
  readonly start: Readonly<Vector2>;
  readonly end: Readonly<Vector2>;
  /** Fraction of this construction segment revealed, in [0,1]. */
  readonly progress: number;
}

export interface VectorConstructionScene {
  /** Finite input progress bounded to [0,3]; not seconds or frame counts. */
  readonly progress: number;
  /** 0: initial; 1: horizontal; 2: vertical; 3: resultant. */
  readonly stage: 0 | 1 | 2 | 3;
  readonly horizontal: VectorConstructionSegment;
  readonly vertical: VectorConstructionSegment;
  readonly resultant: VectorConstructionSegment;
  /** Point traversing the component path; remains at v during resultant reveal. */
  readonly point: Readonly<Vector2>;
}

/**
 * Construct v=(x,y) from the origin in the fixed standard orthonormal basis.
 * h=clamp(p,0,1), k=clamp(p-1,0,1), r=clamp(p-2,0,1).
 * Horizontal: (0,0)->(hx,0); vertical: (x,0)->(x,ky);
 * resultant: (0,0)->(rx,ry); moving point: (hx,ky).
 *
 * Stage matches VectorConstruction's ceil(p): initial at 0, horizontal on (0,1],
 * vertical on (1,2], resultant on (2,3]. Geometry is continuous at boundaries;
 * the discrete stage changes immediately after each boundary. Finite progress
 * outside [0,3] is clamped. Nonfinite components/progress throw RangeError.
 *
 * Returns mathematical coordinates, with no timing, rendering or interaction.
 * Zero components retain zero-length segments; reveal progress is independent
 * of length, including for the zero vector. No magnitude/direction is invented.
 * Uses ordinary floating-point arithmetic (including underflow), without snapping,
 * component bounds or a near-zero threshold. Inputs are never mutated or retained.
 */
export function vectorConstructionScene(vector: Readonly<Vector2>, progress: number): VectorConstructionScene {
  const components = standardBasisComponents(vector); // Validates finite components.
  if (!Number.isFinite(progress)) throw new RangeError("Construction progress must be finite.");
  const p = clampCoordinate(progress, 0, 3) || 0;
  const h = clampCoordinate(p, 0, 1);
  const k = clampCoordinate(p - 1, 0, 1);
  const r = clampCoordinate(p - 2, 0, 1);
  const origin = { x: 0, y: 0 };
  const corner = { x: components.horizontal.x || 0, y: 0 };
  const horizontalEnd = { x: vector.x * h || 0, y: 0 };
  const verticalDisplacement = { x: 0, y: vector.y * k || 0 };

  return {
    progress: p,
    stage: Math.ceil(p) as VectorConstructionScene["stage"],
    horizontal: { start: origin, end: horizontalEnd, progress: h },
    vertical: { start: corner, end: addVectors(corner, verticalDisplacement), progress: k },
    resultant: { start: origin, end: { x: vector.x * r || 0, y: vector.y * r || 0 }, progress: r },
    point: addVectors(horizontalEnd, verticalDisplacement),
  };
}
