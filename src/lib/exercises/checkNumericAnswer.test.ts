
import { describe, expect, it } from "vitest";
import { checkNumericAnswer } from "./checkNumericAnswer";
import { vectorMagnitudeExercise } from "../../exercises/vectorExercises";

describe("Numeric exercise checker", () => {
  it("accepts the correct answer", () => {
    const result = checkNumericAnswer(
      "5",
      vectorMagnitudeExercise
    );

    expect(result.correct).toBe(true);
  });

  it("recognizes a known misconception", () => {
    const result = checkNumericAnswer(
      "25",
      vectorMagnitudeExercise
    );

    expect(result.correct).toBe(false);
    expect(result.feedback).toContain("squared magnitude");
  });

  it("rejects empty answers", () => {
    const result = checkNumericAnswer(
      "",
      vectorMagnitudeExercise
    );

    expect(result.correct).toBe(false);
  });

  it("provides a general hint for other wrong answers", () => {
    const result = checkNumericAnswer(
      "4",
      vectorMagnitudeExercise
    );

    expect(result.correct).toBe(false);
    expect(result.feedback).toBe(
      vectorMagnitudeExercise.generalHint
    );
  });
});
