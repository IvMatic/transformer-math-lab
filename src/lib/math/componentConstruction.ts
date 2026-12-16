import { addVectors, clampCoordinate, type Vector2 } from "./vectors";
import { vectorConstructionScene, type VectorConstructionSegment } from "./vectorConstruction";
import { displacementBetween, displacementReveal } from "./displacement";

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

// Familiar representatives shared by the concise Explore discovery and the retained
// richer mathematical scene. Each public scene returns independent geometry.
const EQUIVALENT_DISPLACEMENTS: readonly { readonly start: Readonly<Vector2>; readonly end: Readonly<Vector2> }[] = [
  { start: { x: -3, y: 1 }, end: { x: -5, y: 4 } },
  { start: { x: 0, y: 2 }, end: { x: -2, y: 5 } },
  { start: { x: 2, y: -3 }, end: { x: 0, y: 0 } },
];

/** One simultaneous displacement, independent of presentation and progression.
 * Finite progress clamps to [0,1]; all points use the same normalized position. */
export function equivalentDisplacementScene(position: number, options?: {
  readonly vector: Readonly<Vector2>;
  readonly starts?: readonly [Readonly<Vector2>, Readonly<Vector2>, Readonly<Vector2>];
}) {
  if (!Number.isFinite(position)) throw new RangeError("Scene progress must be finite.");
  const u = clampCoordinate(position, 0, 1);
  return {
    position: u,
    vector: options ? { ...options.vector } : displacementBetween(EQUIVALENT_DISPLACEMENTS[0].start, EQUIVALENT_DISPLACEMENTS[0].end),
    representatives: EQUIVALENT_DISPLACEMENTS.map((p, i) => {
      const start = { ...(options?.starts?.[i] ?? p.start) }, target = options ? addVectors(start, options.vector) : { ...p.end };
      const arrow = displacementReveal(start, target, u);
      return { start, target, arrow, point: { ...arrow.end } };
    }),
  };
}

/** The second shared Explore/Math family. Phase boundaries deliberately replace
 * examples, rather than morphing unrelated mathematical statements. Geometry is
 * exact at each phase's end; finite progress clamps to [0,1]. */
export function componentsConceptScene(position: number) {
  if (!Number.isFinite(position)) throw new RangeError("Scene progress must be finite.");
  const u = clampCoordinate(position, 0, 1);
  const phase = u < 0.15 ? "displacement" : u < 0.3 ? "components" : u < 0.42 ? "notation"
    : u < 0.56 ? "translation" : u < 0.68 ? "reversal" : u < 0.735 ? "horizontal-only"
    : u < 0.79 ? "vertical-only" : u < 0.85 ? "zero-vector" : u < 0.95 ? "fractional" : "summary";
  const familiar = EQUIVALENT_DISPLACEMENTS.map(p => ({ start: { ...p.start }, end: { ...p.end } }));
  const special = phase === "horizontal-only" || phase === "vertical-only" || phase === "zero-vector" || phase === "fractional";
  const start = special ? { x: 0, y: 0 } : familiar[0].start;
  const vector = phase === "horizontal-only" ? { x: -2, y: 0 } : phase === "vertical-only" ? { x: 0, y: 3 }
    : phase === "zero-vector" ? { x: 0, y: 0 } : phase === "fractional" ? { x: 1.5, y: -0.5 } : { x: -2, y: 3 };
  const arrowProgress = phase === "displacement" ? clampCoordinate(u / 0.12, 0, 1)
    : phase === "fractional" ? clampCoordinate((u - 0.85) / 0.07, 0, 1) : 1;
  const construction = componentConstructionScene(start, vector, phase === "components" ? clampCoordinate((u - 0.15) / 0.1, 0, 1) : 1);
  const reverseProgress = clampCoordinate((u - 0.56) / 0.08, 0, 1);
  return { phase, start, vector, familiar, construction, arrowProgress,
    showGuides: phase === "components" || phase === "notation" || phase === "fractional" || phase === "summary" || special,
    showNotation: u >= 0.3,
    showTranslation: phase === "translation" || phase === "summary",
    translationProgress: phase === "summary" ? 1 : clampCoordinate((u - 0.42) / 0.1, 0, 1),
    reverseVector: displacementBetween(familiar[0].end, familiar[0].start),
    reverse: displacementReveal(familiar[0].end, familiar[0].start, reverseProgress),
    showReverse: phase === "reversal",
  };
}
