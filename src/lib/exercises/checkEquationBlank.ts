
import type { EquationBlank } from "../../exercises/types";

export function checkEquationBlank(
  answer: string,
  blank: EquationBlank
): boolean {
  if (answer.trim() === "") {
    return false;
  }

  const numericAnswer = Number(answer);

  if (!Number.isFinite(numericAnswer)) {
    return false;
  }

  const tolerance = blank.tolerance ?? 0.001;

  return (
    Math.abs(numericAnswer - blank.correctAnswer)
    <= tolerance
  );
}
