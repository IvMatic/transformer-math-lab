import { clampCoordinate } from "../math/vectors";
import { displacementReveal } from "../math/displacement";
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
