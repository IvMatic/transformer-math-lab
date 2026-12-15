import type { SvgCoordinates } from "../math/coordinates";

export interface SvgBox { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number }
export interface SvgPointObstacle { readonly center: SvgCoordinates; readonly radius: number }
export interface SvgArrowObstacle {
  readonly start: SvgCoordinates; readonly end: SvgCoordinates;
  readonly strokeWidth: number; readonly headLength: number; readonly headWidth: number;
}
export interface PointLabelRequest extends SvgPointObstacle {
  readonly id: string;
  /** Conservative rendered text envelope, measured from its middle-anchor baseline. */
  readonly width: number; readonly ascent: number; readonly descent: number;
}
export interface PointLabelPlacement {
  readonly id: string; readonly position: SvgCoordinates; readonly box: SvgBox;
  /** No candidate satisfied every constraint; the deterministic least-collision choice. */
  readonly fallback: boolean;
}

function finite(...values: number[]) {
  if (!values.every(Number.isFinite)) throw new RangeError("Label geometry must remain finite.");
}
function point(p: SvgCoordinates) { finite(p.u, p.v); }
function circle(p: SvgPointObstacle) {
  point(p.center); finite(p.radius);
  if (p.radius < 0) throw new RangeError("Marker radii must be nonnegative.");
}
function contains(box: SvgBox, p: SvgCoordinates) {
  return p.u >= box.left && p.u <= box.right && p.v >= box.top && p.v <= box.bottom;
}
function expand(box: SvgBox, amount: number): SvgBox {
  const result = { left: box.left - amount, top: box.top - amount, right: box.right + amount, bottom: box.bottom + amount };
  finite(...Object.values(result)); return result;
}
function segmentHitsBox(a: SvgCoordinates, b: SvgCoordinates, box: SvgBox): boolean {
  let low = 0, high = 1;
  for (const [start, end, min, max] of [[a.u, b.u, box.left, box.right], [a.v, b.v, box.top, box.bottom]]) {
    const delta = end - start; finite(delta);
    if (delta === 0) { if (start < min || start > max) return false; continue; }
    const d1 = min - start, d2 = max - start; finite(d1, d2);
    const t1 = d1 / delta, t2 = d2 / delta;
    low = Math.max(low, Math.min(t1, t2)); high = Math.min(high, Math.max(t1, t2));
    if (low > high) return false;
  }
  return true;
}
function cross(a: SvgCoordinates, b: SvgCoordinates, p: SvgCoordinates) {
  const x = b.u - a.u, y = b.v - a.v, px = p.u - a.u, py = p.v - a.v;
  finite(x, y, px, py);
  const scale = Math.max(Math.abs(x), Math.abs(y), Math.abs(px), Math.abs(py));
  return scale === 0 ? 0 : (x / scale) * (py / scale) - (y / scale) * (px / scale);
}
function triangleHitsBox(vertices: readonly SvgCoordinates[], box: SvgBox) {
  if (vertices.some(p => contains(box, p))) return true;
  if (vertices.some((p, i) => segmentHitsBox(p, vertices[(i + 1) % 3], box))) return true;
  if (cross(vertices[0], vertices[1], vertices[2]) === 0) return false;
  return [
    { u: box.left, v: box.top }, { u: box.right, v: box.top },
    { u: box.right, v: box.bottom }, { u: box.left, v: box.bottom },
  ].some(p => {
    const signs = vertices.map((a, i) => cross(a, vertices[(i + 1) % 3], p));
    return signs.every(n => n >= 0) || signs.every(n => n <= 0);
  });
}
function circleHitsBox(obstacle: SvgPointObstacle, box: SvgBox, clearance: number) {
  const u = Math.max(box.left, Math.min(box.right, obstacle.center.u));
  const v = Math.max(box.top, Math.min(box.bottom, obstacle.center.v));
  const du = u - obstacle.center.u, dv = v - obstacle.center.v, radius = obstacle.radius + clearance;
  finite(du, dv, radius);
  return Math.hypot(du, dv) <= radius;
}

/** Pure presentation geometry in SVG user units, never mathematical or client
 * coordinates. Input order is label priority. Prefer the existing above-marker
 * baseline, then right/left/below and four corners. Text boxes include ascent and
 * descent; obstacles include marker circles, stroked shafts and actual triangular
 * arrowheads. Zero arrows use their point representation. No DOM/font measurement,
 * mutation, timing or randomness. Invalid inputs/arithmetic overflow throw RangeError.
 */
export function placePointLabels(requests: readonly PointLabelRequest[], options: {
  readonly bounds: SvgBox; readonly points?: readonly SvgPointObstacle[];
  readonly arrows?: readonly SvgArrowObstacle[]; readonly clearance?: number;
  /** Optional extra SVG-unit gaps, searched only after the original candidates.
   * Useful for dense multi-point figures; does not change mathematical geometry. */
  readonly additionalGaps?: readonly number[];
}): readonly PointLabelPlacement[] {
  const { bounds, points = [], arrows = [], clearance = 3, additionalGaps = [] } = options;
  if (!additionalGaps.every(gap => Number.isFinite(gap) && gap > 0)) throw new RangeError("Additional label gaps must be positive and finite.");
  finite(...Object.values(bounds), bounds.right - bounds.left, bounds.bottom - bounds.top, clearance);
  if (bounds.left >= bounds.right || bounds.top >= bounds.bottom || clearance < 0) throw new RangeError("Invalid label bounds/clearance.");
  const ids = new Set<string>();
  for (const label of requests) {
    circle(label); finite(label.width, label.ascent, label.descent, label.ascent + label.descent);
    if (!label.id || ids.has(label.id) || label.width <= 0 || label.ascent <= 0 || label.descent < 0) throw new RangeError("Invalid/duplicate label request.");
    ids.add(label.id);
  }
  points.forEach(circle);
  const arrowGeometry = arrows.map(arrow => {
    point(arrow.start); point(arrow.end); finite(arrow.strokeWidth, arrow.headLength, arrow.headWidth);
    if ([arrow.strokeWidth, arrow.headLength, arrow.headWidth].some(n => n < 0)) throw new RangeError("Arrow dimensions must be nonnegative.");
    const du = arrow.end.u - arrow.start.u, dv = arrow.end.v - arrow.start.v;
    const length = Math.hypot(du, dv); finite(du, dv, length);
    const head: SvgCoordinates[] = [];
    if (length > 0 && arrow.headLength > 0 && arrow.headWidth > 0) {
      const u = du / length, v = dv / length;
      head.push(arrow.end,
        { u: arrow.end.u - u * arrow.headLength - v * arrow.headWidth / 2, v: arrow.end.v - v * arrow.headLength + u * arrow.headWidth / 2 },
        { u: arrow.end.u - u * arrow.headLength + v * arrow.headWidth / 2, v: arrow.end.v - v * arrow.headLength - u * arrow.headWidth / 2 });
      head.forEach(point);
    }
    return { arrow, length, head };
  });
  const markers = [...requests, ...points];
  const placed: PointLabelPlacement[] = [];
  for (const label of requests) {
    const { u, v } = label.center;
    const radius = Math.max(label.radius, ...markers.filter(p => p.center.u === u && p.center.v === v).map(p => p.radius));
    const side = radius + 6 + label.width / 2, above = v - radius - 6 - label.descent;
    const below = v + radius + 6 + label.ascent, middle = v + (label.ascent - label.descent) / 2;
    const candidates = [
      { u, v: v - label.radius - 12 }, { u: u + side, v: middle }, { u: u - side, v: middle }, { u, v: below },
      { u: u + side, v: above }, { u: u - side, v: above }, { u: u + side, v: below }, { u: u - side, v: below },
      ...additionalGaps.flatMap(gap => [
        { u, v: v - label.radius - 12 - gap }, { u: u + side + gap, v: middle }, { u: u - side - gap, v: middle }, { u, v: below + gap },
        { u: u + side + gap, v: above - gap }, { u: u - side - gap, v: above - gap }, { u: u + side + gap, v: below + gap }, { u: u - side - gap, v: below + gap },
      ]),
    ];
    let best: PointLabelPlacement | undefined, bestScore = Infinity;
    for (const candidate of candidates) {
      point(candidate);
      const fit = (value: number, min: number, max: number) => min > max ? min / 2 + max / 2 : Math.max(min, Math.min(max, value));
      const position = {
        u: fit(candidate.u, bounds.left + label.width / 2, bounds.right - label.width / 2),
        v: fit(candidate.v, bounds.top + label.ascent, bounds.bottom - label.descent),
      };
      point(position);
      const box = { left: position.u - label.width / 2, right: position.u + label.width / 2, top: position.v - label.ascent, bottom: position.v + label.descent };
      finite(...Object.values(box));
      let score = Number(box.left < bounds.left || box.right > bounds.right || box.top < bounds.top || box.bottom > bounds.bottom);
      score += markers.filter(p => circleHitsBox(p, box, clearance)).length;
      const padded = expand(box, clearance);
      score += placed.filter(p => !(p.box.right < padded.left || p.box.left > padded.right || p.box.bottom < padded.top || p.box.top > padded.bottom)).length;
      score += arrowGeometry.filter(({ arrow, length, head }) => length === 0
        ? circleHitsBox({ center: arrow.start, radius: 3 }, box, clearance)
        : segmentHitsBox(arrow.start, arrow.end, expand(box, clearance + arrow.strokeWidth / 2)) || (head.length > 0 && triangleHitsBox(head, padded))).length;
      if (score < bestScore) { bestScore = score; best = { id: label.id, position, box, fallback: score > 0 }; }
      if (score === 0) break;
    }
    placed.push(best!);
  }
  return placed;
}
