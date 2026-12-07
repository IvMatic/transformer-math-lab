import { vectorMagnitude, type Vector2 } from "./vectors";

/** Euclidean geometry in a fixed orthonormal basis. All lengths are mathematical,
 * not SVG dimensions. Zero-area polygons and right-angle marks are omitted.
 * The vertical square faces toward the y-axis and may overlap the triangle;
 * this keeps both squares inside [-L,L]² whenever |x|, |y| <= L.
 */
export function vectorMagnitudeGeometry(vector: Readonly<Vector2>) {
  const { x, y } = vector;
  const xLength = Math.abs(x), yLength = Math.abs(y);
  const xSquared = x * x, ySquared = y * y;
  const squaredMagnitude = xSquared + ySquared;
  if (![x, y, squaredMagnitude].every(Number.isFinite)) {
    throw new RangeError("Magnitude geometry requires finite coordinates and squared length.");
  }
  const sx = x < 0 ? -1 : 1, sy = y < 0 ? -1 : 1;
  const triangle = x !== 0 && y !== 0 ? [{ x: 0, y: 0 }, { x, y: 0 }, { x, y }] : null;
  const size = Math.min(0.3, xLength / 3, yLength / 3);
  return {
    xLength, yLength, xSquared, ySquared, squaredMagnitude,
    magnitude: vectorMagnitude(vector),
    triangle,
    rightAngle: triangle ? [
      { x: x - sx * size, y: 0 },
      { x: x - sx * size, y: sy * size },
      { x, y: sy * size },
    ] : null,
    horizontalSquare: x === 0 ? null : [
      { x: 0, y: 0 }, { x, y: 0 }, { x, y: -sy * xLength }, { x: 0, y: -sy * xLength },
    ],
    verticalSquare: y === 0 ? null : [
      { x, y: 0 }, { x, y }, { x: x - sx * yLength, y }, { x: x - sx * yLength, y: 0 },
    ],
    horizontalLabel: { x: x / 2, y: -sy * 0.55 },
    verticalLabel: { x: x + sx * 0.55, y: y / 2 },
  };
}
