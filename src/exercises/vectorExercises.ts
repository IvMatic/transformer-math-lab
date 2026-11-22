
import type {
  NumericExercise,
  MultipleChoiceExercise,
  FillInBlankExercise,
} from "./types";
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


export const horizontalComponentExercise: NumericExercise = {
  id: "vector-component-01",
  title: "Understand Vector Components",

  question:
    "A vector starts at P = (2, 1) and ends at Q = (-3, 4). " +
    "What is its horizontal displacement?",

  correctAnswer: -5,

  successFeedback:
    "Correct! Horizontal displacement is the endpoint's " +
    "x-coordinate minus the starting x-coordinate: " +
    "-3 - 2 = -5.",

  generalHint:
    "Subtract the starting x-coordinate from the " +
    "endpoint x-coordinate.",

  mistakes: [
    {
      answer: 5,
      feedback:
        "You found the correct distance horizontally, " +
        "but the displacement is signed. " +
        "Moving left gives a negative horizontal component."
    },
    {
      answer: -1,
      feedback:
        "You may have added the x-coordinates instead of " +
        "subtracting them. Displacement is endpoint minus start."
    }
  ]
};

export const scalingMagnitudeExercise: NumericExercise = {
  id: "vector-scaling-01",
  title: "Understand Vector Scaling",

  question:
    "A vector has magnitude 6. It is multiplied by -3. " +
    "What is the magnitude of the resulting vector?",

  correctAnswer: 18,

  successFeedback:
    "Correct! Multiplying by -3 reverses the direction " +
    "and multiplies the magnitude by 3. " +
    "The resulting magnitude is 18.",

  generalHint:
    "The magnitude of a scaled vector depends on " +
    "the absolute value of the scalar.",

  mistakes: [
    {
      answer: -18,
      feedback:
        "The negative sign changes the direction, " +
        "but magnitude cannot be negative."
    },
    {
      answer: 3,
      feedback:
        "You may have subtracted the scalar's absolute value. " +
        "Scaling a vector multiplies its length."
    },
    {
      answer: 2,
      feedback:
        "You may have divided the magnitude by 3. " +
        "Multiplying a vector by -3 triples its length."
    }
  ]
};

export const vectorTranslationExercise: MultipleChoiceExercise = {
  id: "vector-translation-01",

  title: "Does Position Matter?",

  question:
    "What happens to a free vector when we " +
    "translate it to a different starting point?",

  correctOptionId: "c",

  options: [
    {
      id: "a",
      text: "Only its magnitude changes.",
      feedback:
        "Translation does not change the length " +
        "of a free vector.",
    },
    {
      id: "b",
      text: "Only its direction changes.",
      feedback:
        "Moving the entire vector preserves " +
        "its direction.",
    },
    {
      id: "c",
      text: "Neither its direction nor magnitude changes.",
      feedback:
        "Correct! Translating a free vector preserves " +
        "both its direction and magnitude.",
    },
    {
      id: "d",
      text: "Both its direction and magnitude change.",
      feedback:
        "The starting and ending positions change, " +
        "but their difference remains constant.",
    },
  ],
};


export const vectorNormDerivation: FillInBlankExercise = {
  id: "vector-norm-derivation-01",

  title: "Complete the Derivation",

  question:
    "Calculate the Euclidean norm of the vector (3, 4).",

  parts: [
    {
      type: "math",
      tex: String.raw`\|\mathbf v\|_2 = \sqrt{3^2+4^2}`,
    },
    {
      type: "math",
      tex: "=",
    },
    {
      type: "blank",
      blankId: "squared-norm",
    },
    {
      type: "math",
      tex: String.raw`^{1/2}=`,
    },
    {
      type: "blank",
      blankId: "norm",
    },
  ],

  blanks: [
    {
      id: "squared-norm",
      label: "Squared magnitude",
      correctAnswer: 25,
      hint: "Calculate 3 squared plus 4 squared.",
    },
    {
      id: "norm",
      label: "Vector magnitude",
      correctAnswer: 5,
      hint: "Calculate the square root of the previous result.",
    },
  ],

  successFeedback:
    "Excellent! You calculated the squared magnitude " +
    "and then applied the square root.",
};
