
import { describe, expect, it } from "vitest";

import {
  checkMultipleChoiceAnswer,
} from "./checkMultipleChoiceAnswer";

import {
  vectorTranslationExercise,
} from "../../exercises/vectorExercises";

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
      "preserves its direction"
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
