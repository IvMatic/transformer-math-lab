import { mathToSvg, type CartesianConfig } from "../../../lib/math/coordinates";
import type { Vector2 } from "../../../lib/math/vectors";
import { placePointLabels } from "../../../lib/visualization/labelPlacement";

/** Conservative envelopes for the existing 20 SVG-unit, semibold A/B/O labels:
 * 20 wide, 21 above baseline, 5 below. Keep in sync with .discover-field typography.
 * Stroke/marker sizes match VectorArrow's 3.5-unit shaft and 5×5 stroke-unit head.
 * Supply the intended whole displacement, never a partial reveal frame. */
export function displacementLabelPlacement(start: Readonly<Vector2>, end: Readonly<Vector2>, coordinates: CartesianConfig,
  movingPoint?: Readonly<Vector2>, includeOrigin = false) {
  const a = mathToSvg(start, coordinates), b = mathToSvg(end, coordinates);
  const points = [
    { id: "A", center: a, radius: 7 }, { id: "B", center: b, radius: 15.5 },
    ...(includeOrigin ? [{ id: "O", center: mathToSvg({ x: 0, y: 0 }, coordinates), radius: 3 }] : []),
  ];
  // B's label retains its existing 14-unit marker offset; its outer stroke is an obstacle.
  const labels = placePointLabels(points.map(p => ({ ...p, radius: p.id === "B" ? 14 : p.radius, width: 20, ascent: 21, descent: 5 })), {
    bounds: { left: 4, top: 4, right: 416, bottom: 356 },
    points: [...points, ...(movingPoint ? [{ center: mathToSvg(movingPoint, coordinates), radius: 16 }] : [])],
    arrows: [{ start: a, end: b, strokeWidth: 3.5, headLength: 17.5, headWidth: 17.5 }],
  });
  return Object.fromEntries(labels.map(label => [label.id, label.position]));
}
