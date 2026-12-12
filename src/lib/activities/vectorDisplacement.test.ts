import { describe, expect, it } from "vitest";
import { displacementBetween } from "../math/displacement";
import type { Vector2 } from "../math/vectors";
import { vectorDisplacementActivities, type DisplacementChallenge } from "./vectorDisplacement";

const challenges = vectorDisplacementActivities.flatMap(activity => activity.challenges);
function challengeWithId(id: string): DisplacementChallenge {
  const challenge = challenges.find(item => item.id === id);
  if (!challenge) throw new Error(`Missing challenge ${id}.`);
  return challenge;
}
function positions(challenge: DisplacementChallenge): readonly Readonly<Vector2>[] {
  switch (challenge.kind) {
    case "endpoints": return [challenge.start, challenge.end];
    case "path-comparison": return [...challenge.pathA, ...challenge.pathB];
    case "endpoint-comparison": return [challenge.start, challenge.firstEnd, challenge.secondEnd];
    case "return-journey": return challenge.waypoints;
  }
}

describe("Task 016 lesson-local displacement definitions", () => {
  it("keeps four activities in the approved order with the 4 + 4 + 2 + 2 distribution", () => {
    expect(vectorDisplacementActivities.map(activity => [activity.id, activity.title, activity.challenges.length])).toEqual([
      ["A1", "Discover displacement", 4], ["A2", "Describe displacement", 4],
      ["A3", "Different paths, same displacement", 2], ["A4", "Back to the beginning", 2],
    ]);
  });
  it("preserves the seven approved learning-objective mappings", () => {
    expect(vectorDisplacementActivities.map(activity => activity.learningObjectiveIds)).toEqual([
      ["LO-01", "LO-02"], ["LO-03", "LO-04"], ["LO-05", "LO-06"], ["LO-07"],
    ]);
  });
  it("has exactly twelve unique stable challenge identifiers in order", () => {
    const ids = challenges.map(challenge => challenge.id);
    expect(ids).toEqual([
      "A1-C1", "A1-C2", "A1-C3", "A1-C4", "A2-C1", "A2-C2", "A2-C3", "A2-C4",
      "A3-C1", "A3-C2", "A4-C1", "A4-C2",
    ]);
    expect(new Set(ids).size).toBe(12);
  });
  it("uses integer mathematical coordinates throughout", () => {
    for (const point of challenges.flatMap(positions)) {
      expect(Number.isInteger(point.x)).toBe(true);
      expect(Number.isInteger(point.y)).toBe(true);
    }
  });
  it("starts every Activity 2 challenge away from the origin", () => {
    for (const challenge of vectorDisplacementActivities[1].challenges) {
      expect(challenge.kind).toBe("endpoints");
      if (challenge.kind !== "endpoints") throw new Error("Expected endpoint inputs.");
      expect(challenge.start).not.toEqual({ x: 0, y: 0 });
    }
  });

  // Independent prescribed inputs and expected answers, never derived from the
  // definitions under test. All coordinates here are small exact integers.
  it.each([
    ["A1-C1", { x: 1, y: 2 }, { x: 5, y: 2 }, { x: 4, y: 0 }],
    ["A1-C2", { x: -2, y: -2 }, { x: -2, y: 3 }, { x: 0, y: 5 }],
    ["A1-C3", { x: -2, y: 2 }, { x: 2, y: -1 }, { x: 4, y: -3 }],
    ["A2-C1", { x: 1, y: 1 }, { x: 5, y: 3 }, { x: 4, y: 2 }],
    ["A2-C2", { x: 6, y: 1 }, { x: 2, y: 4 }, { x: -4, y: 3 }],
    ["A2-C3", { x: 3, y: 5 }, { x: 3, y: 2 }, { x: 0, y: -3 }],
    ["A2-C4", { x: 6, y: 5 }, { x: 2, y: 2 }, { x: -4, y: -3 }],
  ] as const)("preserves %s inputs and derives its displacement", (id, start, end, expected) => {
    const challenge = challengeWithId(id);
    expect(challenge).toEqual({ id, kind: "endpoints", start, end });
    if (challenge.kind !== "endpoints") throw new Error("Expected endpoint inputs.");
    expect(displacementBetween(challenge.start, challenge.end)).toEqual(expected);
  });

  it("reuses the diagonal endpoints for a return prediction, without inventing a second journey", () => {
    expect(challengeWithId("A1-C4")).toEqual({ id: "A1-C4", kind: "endpoints", start: { x: -2, y: 2 }, end: { x: 2, y: -1 }, reverseJourney: true });
  });
  it("preserves both A3-C1 paths and derives the same displacement from their endpoints", () => {
    const challenge = challengeWithId("A3-C1");
    expect(challenge).toEqual({
      id: "A3-C1", kind: "path-comparison",
      pathA: [{ x: 1, y: 1 }, { x: 5, y: 1 }, { x: 5, y: 3 }],
      pathB: [{ x: 1, y: 1 }, { x: 1, y: 5 }, { x: 5, y: 5 }, { x: 5, y: 3 }],
    });
    if (challenge.kind !== "path-comparison") throw new Error("Expected two prescribed paths.");
    const a = displacementBetween(challenge.pathA[0], challenge.pathA[challenge.pathA.length - 1]);
    const b = displacementBetween(challenge.pathB[0], challenge.pathB[challenge.pathB.length - 1]);
    expect(a).toEqual({ x: 4, y: 2 });
    expect(b).toEqual({ x: 4, y: 2 });
    expect(a).toEqual(b);
  });
  it("preserves A3-C2 endpoints without invented waypoints and derives unequal displacements", () => {
    const challenge = challengeWithId("A3-C2");
    expect(challenge).toEqual({
      id: "A3-C2", kind: "endpoint-comparison",
      start: { x: 2, y: 1 }, firstEnd: { x: 5, y: 3 }, secondEnd: { x: 5, y: 4 },
    });
    if (challenge.kind !== "endpoint-comparison") throw new Error("Expected endpoint comparison inputs.");
    const first = displacementBetween(challenge.start, challenge.firstEnd);
    const second = displacementBetween(challenge.start, challenge.secondEnd);
    expect(first).toEqual({ x: 3, y: 2 });
    expect(second).toEqual({ x: 3, y: 3 });
    expect(first).not.toEqual(second);
  });
  it.each([
    ["A4-C1", [{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 2, y: 1 }]],
    ["A4-C2", [{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 5, y: 3 }, { x: 2, y: 3 }, { x: 2, y: 1 }]],
  ] as const)("preserves the %s journey and derives zero final displacement", (id, waypoints) => {
    const challenge = challengeWithId(id);
    expect(challenge).toEqual({ id, kind: "return-journey", waypoints });
    if (challenge.kind !== "return-journey") throw new Error("Expected a prescribed return journey.");
    expect(displacementBetween(challenge.waypoints[0], challenge.waypoints[challenge.waypoints.length - 1])).toEqual({ x: 0, y: 0 });
  });
});
