import type { Vector2 } from "../math/vectors";

/** Prescribed positions in R² with the fixed standard orthonormal basis.
 * These lesson-local definitions contain inputs only. Derive displacement with
 * displacementBetween; expected answers belong in tests, not in this data.
 * Activity IDs identify the four new Task 016 activities, excluding Movement.
 */
export type DisplacementWaypoints = readonly [Readonly<Vector2>, Readonly<Vector2>, ...Readonly<Vector2>[]];

export type DisplacementChallenge =
  | {
      readonly id: string;
      readonly kind: "endpoints";
      readonly start: Readonly<Vector2>;
      readonly end: Readonly<Vector2>;
      /** Predict the return B→A rather than repeat the outward journey A→B. */
      readonly reverseJourney?: boolean;
    }
  | {
      readonly id: string;
      readonly kind: "path-comparison";
      readonly pathA: DisplacementWaypoints;
      readonly pathB: DisplacementWaypoints;
    }
  | {
      readonly id: string;
      readonly kind: "endpoint-comparison";
      readonly start: Readonly<Vector2>;
      readonly firstEnd: Readonly<Vector2>;
      readonly secondEnd: Readonly<Vector2>;
    }
  | {
      readonly id: string;
      readonly kind: "return-journey";
      readonly waypoints: DisplacementWaypoints;
    };

export interface VectorDisplacementActivity {
  readonly id: "A1" | "A2" | "A3" | "A4";
  readonly title: string;
  readonly learningObjectiveIds: readonly ("LO-01" | "LO-02" | "LO-03" | "LO-04" | "LO-05" | "LO-06" | "LO-07")[];
  readonly challenges: readonly DisplacementChallenge[];
}

/** Mathematical data only: no sequence state, answer lifecycle, timing or UI.
 * Waypoints preserve the approved journeys without defining distance calculation,
 * playback or waypoint completion; those policies remain deferred to T016-04.
 */
export const vectorDisplacementActivities: readonly VectorDisplacementActivity[] = [
  {
    id: "A1", title: "Discover displacement", learningObjectiveIds: ["LO-01", "LO-02"],
    challenges: [
      { id: "A1-C1", kind: "endpoints", start: { x: 1, y: 2 }, end: { x: 5, y: 2 } },
      { id: "A1-C2", kind: "endpoints", start: { x: -2, y: -2 }, end: { x: -2, y: 3 } },
      { id: "A1-C3", kind: "endpoints", start: { x: -2, y: 2 }, end: { x: 2, y: -1 } },
      { id: "A1-C4", kind: "endpoints", start: { x: -2, y: 2 }, end: { x: 2, y: -1 }, reverseJourney: true },
    ],
  },
  {
    id: "A2", title: "Describe displacement", learningObjectiveIds: ["LO-03", "LO-04"],
    challenges: [
      { id: "A2-C1", kind: "endpoints", start: { x: 1, y: 1 }, end: { x: 5, y: 3 } },
      { id: "A2-C2", kind: "endpoints", start: { x: 6, y: 1 }, end: { x: 2, y: 4 } },
      { id: "A2-C3", kind: "endpoints", start: { x: 3, y: 5 }, end: { x: 3, y: 2 } },
      { id: "A2-C4", kind: "endpoints", start: { x: 6, y: 5 }, end: { x: 2, y: 2 } },
    ],
  },
  {
    id: "A3", title: "Different paths, same displacement", learningObjectiveIds: ["LO-05", "LO-06"],
    challenges: [
      {
        id: "A3-C1", kind: "path-comparison",
        pathA: [{ x: 1, y: 1 }, { x: 5, y: 1 }, { x: 5, y: 3 }],
        pathB: [{ x: 1, y: 1 }, { x: 1, y: 5 }, { x: 5, y: 5 }, { x: 5, y: 3 }],
      },
      {
        id: "A3-C2", kind: "endpoint-comparison",
        start: { x: 2, y: 1 }, firstEnd: { x: 5, y: 3 }, secondEnd: { x: 5, y: 4 },
      },
    ],
  },
  {
    id: "A4", title: "Back to the beginning", learningObjectiveIds: ["LO-07"],
    challenges: [
      {
        id: "A4-C1", kind: "return-journey",
        waypoints: [{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 2, y: 1 }],
      },
      {
        id: "A4-C2", kind: "return-journey",
        waypoints: [{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 5, y: 3 }, { x: 2, y: 3 }, { x: 2, y: 1 }],
      },
    ],
  },
];
