
import { describe, expect, it } from "vitest";

import {
  checkMultipleChoiceAnswer,
} from "./checkMultipleChoiceAnswer";

const vectorTranslationExercise = { id: "choice-test", title: "Test", question: "Choose a test option",
  correctOptionId: "c", options: [
    { id: "a", text: "A", feedback: "Feedback A" },
    { id: "b", text: "B", feedback: "Feedback B" },
    { id: "c", text: "C", feedback: "Feedback C" },
  ] };

describe("Multiple-choice exercise checker", () => {
  it("accepts the correct option", () => {
    const result = checkMultipleChoiceAnswer(
      "c",
      vectorTranslationExercise
    );

    expect(result.correct).toBe(true);
  });

  it("rejects an incorrect option", () => {
    const result = checkMultipleChoiceAnswer(
      "a",
      vectorTranslationExercise
    );

    expect(result.correct).toBe(false);
  });

  it("provides option-specific feedback", () => {
    const result = checkMultipleChoiceAnswer(
      "b",
      vectorTranslationExercise
    );

    expect(result.feedback).toContain(
      "Feedback B"
    );
  });

  it("rejects an invalid option", () => {
    const result = checkMultipleChoiceAnswer(
      "invalid",
      vectorTranslationExercise
    );

    expect(result.correct).toBe(false);
  });
});
