import type { Vector2 } from "./vectors";

/** A point in an orthonormal Cartesian plane: x rightward, y upward. */
export type MathCoordinates = Readonly<Vector2>;

/** SVG user coordinates, not browser client pixels: u rightward, v downward. */
export interface SvgCoordinates {
  readonly u: number;
  readonly v: number;
}

export interface CartesianConfig {
  /** SVG user coordinates of the mathematical origin. */
  readonly originX: number;
  readonly originY: number;
  /** SVG user units per mathematical unit, identical on both axes. */
  readonly scale: number;
}

function requireFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} must be finite.`);
  }
}

function validateConfig(config: CartesianConfig): void {
  requireFinite(config.originX, "originX");
  requireFinite(config.originY, "originY");
  requireFinite(config.scale, "scale");
  if (config.scale <= 0) {
    throw new RangeError("scale must be strictly positive.");
  }
}

/**
 * u = originX + scale * x; v = originY - scale * y.
 * Uniform scale preserves Euclidean lengths up to a common factor and angles.
 * Throws RangeError for invalid configuration, nonfinite inputs, or overflow.
 * Uses ordinary floating-point arithmetic; no snapping, clamping, or rounding.
 */
export function mathToSvg(
  point: MathCoordinates,
  config: CartesianConfig
): SvgCoordinates {
  validateConfig(config);
  requireFinite(point.x, "x");
  requireFinite(point.y, "y");

  const u = config.originX + config.scale * point.x;
  const v = config.originY - config.scale * point.y;
  requireFinite(u, "result u");
  requireFinite(v, "result v");
  return { u, v };
}

/**
 * x = (u - originX) / scale; y = (originY - v) / scale.
 * Browser client coordinates must first be converted to SVG user coordinates
 * by the caller (for example, through an inverse SVG screen matrix).
 * Same validation and floating-point policy as mathToSvg; no domain restriction.
 */
export function svgToMath(
  point: SvgCoordinates,
  config: CartesianConfig
): MathCoordinates {
  validateConfig(config);
  requireFinite(point.u, "u");
  requireFinite(point.v, "v");

  const x = (point.u - config.originX) / config.scale;
  const y = (config.originY - point.v) / config.scale;
  requireFinite(x, "result x");
  requireFinite(y, "result y");
  return { x, y };
}
