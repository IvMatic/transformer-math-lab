import { mathToSvg, type CartesianConfig } from "../../../lib/math/coordinates";
import type { Vector2 } from "../../../lib/math/vectors";
import { generateTicks } from "../../../lib/math/ticks";
import type { CartesianDomain } from "../../visualization/CartesianPlane";
import { placePointLabels } from "../../../lib/visualization/labelPlacement";
import type { SvgPointObstacle, SvgArrowObstacle } from "../../../lib/visualization/labelPlacement";

/** Shared conservative envelopes for the rendered plane's axes and numbers.
 * Used by displacement and destination labels so label layout sees the same obstacles. */
export function cartesianPlaneLabelObstacles(coordinates: CartesianConfig,
  plane: Readonly<{ domain: CartesianDomain; axisExtension: number; labelInterval?: number }>) {
  const axisText: SvgPointObstacle[] = [], axes: SvgArrowObstacle[] = [];
  {
    const { domain, axisExtension } = plane;
    const origin = mathToSvg({ x: 0, y: 0 }, coordinates);
    const topLeft = mathToSvg({ x: domain.xMin, y: domain.yMax }, coordinates);
    const bottomRight = mathToSvg({ x: domain.xMax, y: domain.yMin }, coordinates);
    // Conservative enclosing circles for the horizontal plane's 18-unit axis
    // text (11 units per character, ascent 18/descent 5). Offsets and anchors
    // match CartesianPlane. Reserving them keeps A/B/O clear of fixed numbers.
    const reserveText = (u: number, baseline: number, width: number) => {
      axisText.push({ center: { u, v: baseline - 6.5 }, radius: Math.hypot(width / 2, 11.5) });
    };
    for (const x of generateTicks(domain.xMin, domain.xMax, plane.labelInterval ?? 1).filter(value => value !== 0)) {
      reserveText(mathToSvg({ x, y: 0 }, coordinates).u, origin.v + 15, String(x).length * 11);
    }
    for (const y of generateTicks(domain.yMin, domain.yMax, plane.labelInterval ?? 1).filter(value => value !== 0)) {
      const width = String(y).length * 11;
      reserveText(origin.u - 10 - width / 2, mathToSvg({ x: 0, y }, coordinates).v + 4, width);
    }
    reserveText(bottomRight.u + axisExtension + 7.5, origin.v - 9, 11);
    reserveText(origin.u + 15.5, topLeft.v - axisExtension, 11);
    axes.push(
      { start: { u: topLeft.u - axisExtension, v: origin.v }, end: { u: bottomRight.u + axisExtension, v: origin.v }, strokeWidth: 2, headLength: 8, headWidth: 8 },
      { start: { u: origin.u, v: bottomRight.v + axisExtension }, end: { u: origin.u, v: topLeft.v - axisExtension }, strokeWidth: 2, headLength: 8, headWidth: 8 },
    );
  }
  return { points: axisText, arrows: axes };
}

/** Conservative envelopes for the existing 20 SVG-unit, semibold A/B/O labels:
 * 20 wide, 21 above baseline, 5 below. Keep in sync with .discover-field typography.
 * Stroke/marker sizes match VectorArrow's 3.5-unit shaft and 5×5 stroke-unit head.
 * Supply the intended whole displacement, never a partial reveal frame. */
export function displacementLabelPlacement(start: Readonly<Vector2>, end: Readonly<Vector2>, coordinates: CartesianConfig,
  movingPoint?: Readonly<Vector2>, includeOrigin = false,
  arrow: Readonly<{ start: Readonly<Vector2>; end: Readonly<Vector2> }> = { start, end },
  plane?: Readonly<{ domain: CartesianDomain; size: number; axisExtension: number; labelInterval?: number; destination?: "A" | "B" }>,
  referenceArrows: readonly Readonly<{ start: Readonly<Vector2>; end: Readonly<Vector2> }>[] = []) {
  const a = mathToSvg(start, coordinates), b = mathToSvg(end, coordinates);
  const points = [
    { id: "A", center: a, radius: plane?.destination === "A" ? 15.5 : 7 },
    { id: "B", center: b, radius: plane?.destination === "A" ? 7 : 15.5 },
    ...(includeOrigin ? [{ id: "O", center: mathToSvg({ x: 0, y: 0 }, coordinates), radius: 3 }] : []),
  ];
  const { points: axisText, arrows: axes } = plane ? cartesianPlaneLabelObstacles(coordinates, plane) : { points: [], arrows: [] };
  // The destination label keeps its 14-unit marker offset; its stroke is an obstacle.
  const labels = placePointLabels(points.map(p => ({ ...p, radius: p.id === (plane?.destination ?? "B") ? 14 : p.radius, width: 20, ascent: 21, descent: 5 })), {
    bounds: { left: 4, top: 4, right: plane ? plane.size - 4 : 416, bottom: plane ? plane.size - 4 : 356 },
    points: [...points, ...axisText, ...(movingPoint ? [{ center: mathToSvg(movingPoint, coordinates), radius: 16 }] : [])],
    arrows: [...axes,
      ...referenceArrows.map(reference => ({ start: mathToSvg(reference.start, coordinates), end: mathToSvg(reference.end, coordinates), strokeWidth: 3.5, headLength: 17.5, headWidth: 17.5 })),
      ...(plane?.destination === "A" ? [{ start: a, end: b, strokeWidth: 3.5, headLength: 17.5, headWidth: 17.5 }] : []),
      { start: mathToSvg(arrow.start, coordinates), end: mathToSvg(arrow.end, coordinates), strokeWidth: 3.5, headLength: 17.5, headWidth: 17.5 }],
  });
  return Object.fromEntries(labels.map(label => [label.id, label.position]));
}
