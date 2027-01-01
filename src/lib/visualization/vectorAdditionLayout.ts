import { mathToSvg } from "../math/coordinates";
import { additionPredictionScene, type VectorAdditionScene } from "../math/vectorAdditionScene";
import type { Vector2 } from "../math/vectors";
import { placePointLabels } from "./labelPlacement";
import { EXPLORE_LESSON_PRESETS } from "../activities/exploreLessonPresets";
import { cartesianPlaneLabelObstacles } from "../../components/lessons/vectors/displacementLabelPlacement";

/** Same fixed equal-scale Cartesian geometry as displacement, never authored. */
export const ADDITION_PLANE = Object.freeze({ ...EXPLORE_LESSON_PRESETS.addition, axisExtension: 0, labelInterval: 2 });

/** Shared conservative label/marker layout for validation and rendering. Coincident
 * positions merge identities; endpoints are never offset to separate graphics. */
export function vectorAdditionLayout(scene: VectorAdditionScene, options: {
  order?: "uv" | "vu"; prediction?: Readonly<Vector2>; resultant?: boolean;
  sweep?: readonly Readonly<Vector2>[];
} = {}) {
  const coordinates = ADDITION_PLANE.coordinates, order = options.order ?? "uv";
  const segments = order === "uv" ? scene.forward : scene.reversed;
  const points: { id: string; position: Readonly<Vector2>; radius: number }[] = [];
  const add = (id: string, position: Readonly<Vector2>, radius: number) => {
    const same = points.find(p => p.position.x === position.x && p.position.y === position.y);
    if (same) { same.id += `/${id}`; same.radius = Math.max(same.radius, radius); }
    else points.push({ id, position, radius });
  };
  add("A", scene.A, 7); add(order === "uv" ? "B" : "D", segments[0].end, 5);
  add("C", scene.C, 15.5); add("O", { x: 0, y: 0 }, 3);
  if (options.prediction) add("P", additionPredictionScene(scene, options.prediction).end, 7);
  const arrows = segments.map(s => ({ start: mathToSvg(s.start, coordinates), end: mathToSvg(s.end, coordinates), strokeWidth: 3.5, headLength: 17.5, headWidth: 17.5 }));
  for (const vector of options.sweep ?? (options.prediction ? [options.prediction] : [])) {
    arrows.push({ start: mathToSvg(scene.A, coordinates), end: mathToSvg(additionPredictionScene(scene, vector).end, coordinates), strokeWidth: options.sweep ? 36 : 3.5, headLength: 17.5, headWidth: 17.5 });
  }
  if (options.resultant) arrows.push({ start: mathToSvg(scene.A, coordinates), end: mathToSvg(scene.C, coordinates), strokeWidth: 3.5, headLength: 17.5, headWidth: 17.5 });
  const axes = cartesianPlaneLabelObstacles(coordinates, ADDITION_PLANE);
  const requests = points.map(p => ({ id: p.id, center: mathToSvg(p.position, coordinates), radius: p.radius, width: p.id.length * 12 + 8, ascent: 21, descent: 5 }));
  const identities = segments.flatMap((s, i) => s.vector.x === 0 && s.vector.y === 0 ? [] : [{
    id: order === "uv" ? i === 0 ? "u" : "v" : i === 0 ? "v" : "u",
    center: { u: (arrows[i].start.u + arrows[i].end.u) / 2, v: (arrows[i].start.v + arrows[i].end.v) / 2 },
    radius: 3, width: 20, ascent: 21, descent: 5,
  }]);
  const labels = placePointLabels([...requests, ...identities], {
    bounds: { left: 8, top: 8, right: 448, bottom: 448 },
    points: [...axes.points, ...requests], arrows: [...axes.arrows, ...arrows], additionalGaps: [8, 16, 24, 32],
  });
  return { points, labels, warnings: labels.filter(l => l.fallback).map(l => `Label ${l.id} requires visual collision review.`) };
}
