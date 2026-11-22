
import type { MultipleChoiceExercise } from "../../exercises/types";

export function checkMultipleChoiceAnswer(
  selectedId: string,
  exercise: MultipleChoiceExercise
) {
  const option = exercise.options.find(
    (item) => item.id === selectedId
  );

  if (!option) {
    return {
      correct: false,
      feedback: "Please select a valid answer.",
    };
  }

  return {
    correct: selectedId === exercise.correctOptionId,
    feedback: option.feedback,
  };
}
