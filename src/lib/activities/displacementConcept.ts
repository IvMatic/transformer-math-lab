import { clampCoordinate } from "../math/vectors";
import { displacementReveal } from "../math/displacement";
import { addVectors } from "../math/vectors";
import { DISCOVER_CHALLENGES, discoverJourney } from "./discoverDisplacement";

export const DISPLACEMENT_CONCEPT_DURATION_MS = 8000;
export const DISPLACEMENT_CONCEPT_EXAMPLES = [
  { title: "Horizontal", description: "From A to B, the displacement points to the right." },
  { title: "Vertical", description: "This upward displacement crosses the x-axis. A coordinate axis does not interrupt the movement." },
  { title: "Across the axes", description: "This diagonal displacement crosses both axes: to the right and downward." },
  { title: "Return", description: "Return from B to A. The endpoints exchange roles, and the displacement points the opposite way." },
] as const;

/** Four recognizable journeys on one timeline. Each quarter first reveals the
 * actual straight displacement, then holds its completed scene. Exact quarter
 * boundaries belong to the preceding complete example, supporting manual steps.
 * Examples change discretely; no fictitious journey connects different examples.
 * Pure mathematical geometry only: no SVG, clocks or interaction state. */
export function displacementConceptScene(position: number) {
  if (!Number.isFinite(position)) throw new RangeError("Concept position must be finite.");
  const u = clampCoordinate(position, 0, 1);
  const count = DISPLACEMENT_CONCEPT_EXAMPLES.length;
  const index = Math.max(0, Math.min(count - 1, Math.ceil(u * count) - 1));
  const progress = clampCoordinate((u * count - index) * 2, 0, 1);
  const challenge = DISCOVER_CHALLENGES[index], journey = discoverJourney(challenge);
  return {
    index, challenge, journey, progress,
    arrow: displacementReveal(journey.start, journey.end, progress),
    showDestinationLabel: progress >= 0.6,
    showNotation: progress === 1,
  };
}

/** Pinned Lovable representative concept. The earlier journey curriculum above
 * remains available; this presentation example does not alter assessed progress. */
export const FREE_VECTOR_CONCEPT = Object.freeze({
  title: "A vector is a move, not a place.",
  introduction: "The three arrows below start in different places.",
  conclusion: "Every arrow is the same vector [5, 3]: five right, three up. Where it starts doesn't matter, only how far and which way it goes.",
  vector: Object.freeze({ x: 5, y: 3 }),
  starts: Object.freeze([Object.freeze({ x: -5, y: -5 }), Object.freeze({ x: -2, y: -1 }), Object.freeze({ x: 0, y: 2 })]),
});
export const FREE_VECTOR_CONCEPT_DURATION_MS = 1500;

/** CSS ease-out = cubic-bezier(0,0,.58,1), calculated independently of CSS/DOM.
 * Bounded inversion of its monotone x coordinate; exact endpoints stay exact. */
function drawEase(u: number) {
  if (u === 0 || u === 1) return u;
  let low = 0, high = 1;
  for (let i = 0; i < 32; i++) {
    const t = (low + high) / 2;
    if (1.74 * t * t - 0.74 * t * t * t < u) low = t; else high = t;
  }
  const t = (low + high) / 2;
  return t * t * (3 - 2 * t);
}

/** One normalized timeline: 800ms draws starting at 0, 350 and 700ms.
 * No fabricated zero-vector direction before a segment is revealed. */
export function freeVectorConceptScene(position: number) {
  if (!Number.isFinite(position)) throw new RangeError("Concept position must be finite.");
  const elapsed = clampCoordinate(position, 0, 1) * FREE_VECTOR_CONCEPT_DURATION_MS;
  return FREE_VECTOR_CONCEPT.starts.map((start, index) => {
    const progress = drawEase(clampCoordinate((elapsed - index * 350) / 800, 0, 1));
    return { progress, visible: progress > 0, ...displacementReveal(start, addVectors(start, FREE_VECTOR_CONCEPT.vector), progress) };
  });
}
