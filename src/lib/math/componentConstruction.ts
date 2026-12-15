import { addVectors, clampCoordinate, type Vector2 } from "./vectors";
import { vectorConstructionScene, type VectorConstructionSegment } from "./vectorConstruction";
import { displacementBetween } from "./displacement";

/** Existing three-stage construction translated in mathematical coordinates.
 * Zero component stages are skipped; a zero vector has a static point and no direction.
 * Guides are coordinate differences, not evidence of an actual travelled path. */
export function componentConstructionScene(start: Readonly<Vector2>, vector: Readonly<Vector2>, position: number) {
  if (!Number.isFinite(position) || ![start.x, start.y].every(Number.isFinite)) throw new RangeError("Construction inputs must be finite.");
  displacementBetween(start, addVectors(start, vector)); // Validate finite translated geometry, including overflow.
  const u = clampCoordinate(position, 0, 1);
  const stages = [...(vector.x !== 0 ? [0] : []), ...(vector.y !== 0 ? [1] : []), 2];
  const slot = Math.min(stages.length - 1, Math.floor(u * stages.length));
  const progress = vector.x === 0 && vector.y === 0 ? 3 : stages[slot] + (u === 1 ? 1 : u * stages.length - slot);
  const scene = vectorConstructionScene(vector, progress);
  const translate = (segment: VectorConstructionSegment) => ({ ...segment, start: addVectors(start, segment.start), end: addVectors(start, segment.end) });
  const point = addVectors(start, scene.point);
  if (![point.x, point.y].every(Number.isFinite)) throw new RangeError("Construction result must be finite.");
  return { ...scene, horizontal: translate(scene.horizontal), vertical: translate(scene.vertical), resultant: translate(scene.resultant), point };
}

/** The second shared Math/Explore scene: one parameter, no clock or SVG state. */
export function componentsConceptScene(position: number) {
  if (!Number.isFinite(position)) throw new RangeError("Scene progress must be finite.");
  const u = clampCoordinate(position, 0, 1);
  const phase = u < 0.2 ? "displacement" : u < 0.4 ? "components" : u < 0.55 ? "notation" : u < 0.78 ? "translation" : u < 0.9 ? "zero-component" : u < 1 ? "zero-vector" : "summary";
  const vector = phase === "zero-component" ? { x: -2, y: 0 } : phase === "zero-vector" ? { x: 0, y: 0 } : { x: 3, y: -2 };
  const origin = { x: 0, y: 0 };
  const guidePosition = clampCoordinate((u - 0.2) / 0.2, 0, 1);
  const construction = componentConstructionScene(origin, vector, guidePosition);
  const t = u >= 0.75 ? 1 : clampCoordinate((u - 0.55) / 0.2, 0, 1);
  return { phase, vector, construction, arrowProgress: clampCoordinate(u / 0.2, 0, 1), showGuides: u >= 0.2,
    guidePosition, showNotation: u >= 0.4,
    translatedStart: { x: -3 * t, y: 3 * t }, showTranslation: phase === "translation" || phase === "summary" };
}
