
import type { NumericExercise } from "../../exercises/types";

export interface AnswerResult {
  correct: boolean;
  feedback: string;
}

export function checkNumericAnswer(
  input: string,
  exercise: NumericExercise
): AnswerResult {
  if (input.trim() === "") {
    return {
      correct: false,
      feedback: "Please enter an answer."
    };
  }

  const answer = Number(input);

  if (!Number.isFinite(answer)) {
    return {
      correct: false,
      feedback: "Please enter a valid finite number."
    };
  }

  const tolerance = exercise.tolerance ?? 0.001;

  if (Math.abs(answer - exercise.correctAnswer) <= tolerance) {
    return {
      correct: true,
      feedback: exercise.successFeedback
    };
  }

  const knownMistake = exercise.mistakes?.find(
    (mistake) => Math.abs(answer - mistake.answer) <= tolerance
  );

  if (knownMistake) {
    return {
      correct: false,
      feedback: knownMistake.feedback
    };
  }

  return {
    correct: false,
    feedback: exercise.generalHint
  };
}
