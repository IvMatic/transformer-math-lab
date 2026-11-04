
import { describe, expect, it } from "vitest";
import { checkNumericAnswer } from "./checkNumericAnswer";
import { vectorMagnitudeExercise } from "../../exercises/vectorExercises";
import {
  horizontalComponentExercise,
  scalingMagnitudeExercise
} from "../../exercises/vectorExercises";


describe("Additional vector exercises", () => {
  it("accepts a negative horizontal displacement", () => {
    const result = checkNumericAnswer(
      "-5",
      horizontalComponentExercise
    );

    expect(result.correct).toBe(true);
  });

  it("explains a sign mistake in displacement", () => {
    const result = checkNumericAnswer(
      "5",
      horizontalComponentExercise
    );

    expect(result.correct).toBe(false);
    expect(result.feedback).toContain("negative");
  });

  it("accepts the magnitude after negative scaling", () => {
    const result = checkNumericAnswer(
      "18",
      scalingMagnitudeExercise
    );

    expect(result.correct).toBe(true);
  });

  it("rejects a negative magnitude", () => {
    const result = checkNumericAnswer(
      "-18",
      scalingMagnitudeExercise
    );

    expect(result.correct).toBe(false);
    expect(result.feedback).toContain(
      "magnitude cannot be negative"
    );
  });
});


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
