import type { ExploreFurtherQuestionSet } from "../../../learning/ExploreFurther";
import type { DisplacementPresetId } from "../../../../lib/learning/displacementGuidance";

const sets = [
  {
    id: "displacement-positions",
    questions: [
      {
        id: "displacement-independent-start",
        question: "Why can the starting position change without changing displacement?",
        explanation: "This experiment constructs Q from the chosen P by adding the same vector (3, 2). Choosing another P therefore gives another pair of points with the same separation. Position belongs to the endpoints; the free displacement records their difference.",
      },
      {
        id: "displacement-end-origin",
        question: "If the endpoint is at the origin, must the displacement be zero?",
        explanation: "An endpoint at the origin is a position, not a statement that the endpoints coincide. Here P = (−3, −2) and Q = (0, 0), so the displacement is −P = (3, 2). Zero displacement would require P = Q.",
        actionId: "end-at-origin",
      },
      {
        id: "displacement-free-vector",
        question: "How can arrows at different positions represent the same free vector?",
        explanation: "In this Euclidean arrow model, representatives have the same endpoint-minus-startpoint components. For this nonzero displacement, their lengths and directions agree even when their endpoints differ. Equal length alone would not suffice: an arrow pointing the opposite way represents a different vector.",
        actionId: "positive-start",
      },
    ],
  },
  {
    id: "displacement-coordinates",
    questions: [
      {
        id: "displacement-origin-useful",
        question: "Why is starting at the origin a useful representation?",
        explanation: "With P = (0, 0), the endpoint coordinates are exactly the displacement components, making them easy to read. This is a convenient representative, not a requirement for a free vector: translating the arrow elsewhere preserves the same displacement.",
        actionId: "start-at-origin",
      },
      {
        id: "displacement-negative-position",
        question: "Can negative starting coordinates accompany positive displacement components?",
        explanation: "Yes. Signs of point coordinates describe position relative to the origin; signs of displacement components describe changes. From P = (−4, −3) to Q = (−1, −1), both positions have negative coordinates, yet each coordinate increases: three units right and two up.",
        actionId: "negative-start",
      },
      {
        id: "displacement-higher-dimensions",
        question: "Does translation invariance still hold in higher dimensions?",
        explanation: "Yes. For points P and Q in ℝⁿ and a translation vector t, adding the same kth component tₖ to both endpoints leaves their kth difference unchanged. This holds for every coordinate. A 2D projection shows only selected coordinates, not the complete higher-dimensional displacement.",
      },
    ],
  },
] as const satisfies readonly ExploreFurtherQuestionSet<DisplacementPresetId>[];

/** Authored, immutable teaching examples; not generated questions or model data. */
export const DISPLACEMENT_EXPLORE_QUESTION_SETS = Object.freeze(sets.map((set) => Object.freeze({
  ...set, questions: Object.freeze(set.questions.map((question) => Object.freeze(question))),
})));
