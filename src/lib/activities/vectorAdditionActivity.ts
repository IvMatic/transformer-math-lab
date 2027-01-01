import type { AdditionPredictionStep } from "./exploreLessonSpec";
import type { DisplacementActivityConfig } from "./displacementActivity";
import { vectorAdditionScene } from "../math/vectorAdditionScene";

/** Adapts derived geometry to the existing immutable component submission reducer.
 * No stored answer key or second activity-state/animation implementation. */
export function additionActivityConfiguration(step: AdditionPredictionStep): DisplacementActivityConfig {
  const scene = vectorAdditionScene(step);
  return { id: step.id, question: step.question, hint: step.hint, animatePreview: true,
    pairs: [{ id: "addition", start: scene.A, target: scene.C }],
    components: step.answer.components, notation: step.answer.notation,
    correctMessage: `The resultant is (${scene.resultant.x}, ${scene.resultant.y}): add the horizontal components and the vertical components separately.${scene.resultant.x === 0 && scene.resultant.y === 0 ? " The two displacements cancel; the final position equals the initial position." : ""}`,
  };
}
