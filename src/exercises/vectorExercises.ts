
import type { NumericExercise } from "./types";
import { vectorMagnitude } from "../lib/math/vectors";

const vector = { x: -3, y: 4 };

export const vectorMagnitudeExercise: NumericExercise = {
  id: "vector-magnitude-01",

  title: "Calculate the Vector Magnitude",

  question:
    "Given v = (-3, 4), calculate its Euclidean magnitude.",

  correctAnswer: vectorMagnitude(vector),

  tolerance: 0.001,

  successFeedback:
    "Correct! Squaring the components gives 9 and 16. " +
    "Their sum is 25, so the magnitude is 5.",

  generalHint:
    "Square both components, add the results, " +
    "and then take the square root.",

  mistakes: [
    {
      answer: -5,
      feedback:
        "Your answer has the correct absolute value, " +
        "but magnitude represents length and cannot be negative."
    },
    {
      answer: 7,
      feedback:
        "You may have added the absolute values: " +
        "3 + 4 = 7. Euclidean magnitude uses the " +
        "Pythagorean theorem instead."
    },
    {
      answer: 25,
      feedback:
        "You've calculated the squared magnitude. " +
        "What final operation is missing?"
    }
  ]
};
