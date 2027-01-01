import { displacementBetween } from "../math/displacement";
import type { Vector2 } from "../math/vectors";
import type { AdditionDiscoveryStep, DisplacementStep, ExploreStep } from "./exploreLessonSpec";
import type { VectorAdditionScene } from "../math/vectorAdditionScene";

/** Fixed trusted narrative; mathematical substitutions come from validated scenes. */
export function additionDiscoveryExplanation(step: AdditionDiscoveryStep, scene: VectorAdditionScene) {
  if (step.explanation.template === "addition-head-to-tail-v1") return {
    introduction: "Place the second displacement at the end of the first. The resultant joins the initial and final positions.",
    conclusion: `Add corresponding components: ${pair(scene.u)} + ${pair(scene.v)} = ${pair(scene.resultant)}. The resultant gives the same final change in position.`,
  };
  return {
    introduction: "Changing the order changes the construction, but not the resultant. Opposite displacements return to the start.",
    conclusion: "Component-wise addition is commutative because real-number addition is commutative. Opposite components sum to zero: the journey can move outward and return even though its resultant is the zero vector.",
  };
}

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const pair = (point: Readonly<Vector2>) => `(${point.x}, ${point.y})`.replaceAll("-", "−");
const capital = (value: string) => value[0].toUpperCase() + value.slice(1);

function change(value: number, axis: "horizontal" | "vertical") {
  const count = WORDS[Math.abs(value)];
  if (!Number.isInteger(value) || count === undefined) throw new RangeError("Template components must be integers with absolute value at most twelve.");
  if (value === 0) return `no ${axis} change`;
  const direction = axis === "horizontal" ? value > 0 ? "right" : "left" : value > 0 ? "up" : "down";
  return `${count} ${Math.abs(value) === 1 ? "unit" : "units"} ${direction}`;
}
export function displacementChangeWords(vector: Readonly<Vector2>) {
  return { horizontal: change(vector.x, "horizontal"), vertical: change(vector.y, "vertical") };
}
type ExplanationStep = { readonly type: "movement" }
  | Pick<DisplacementStep, "type" | "pairs" | "explanation">
  | Pick<Extract<ExploreStep, { type: "position-discovery" }>, "type" | "start" | "target">
  | { readonly type: "equivalent-discovery"; readonly pairs: readonly { readonly start: Readonly<Vector2>; readonly target: Readonly<Vector2> }[] };

/** Trusted, versioned text templates. ExploreConceptText supplies the existing
 * emphasis and mathematical-color spans without accepting generated markup. */
export function exploreExplanation(step: ExplanationStep, reference?: DisplacementStep): Readonly<{
  success?: string;
  retry?: string;
  introduction?: string;
  conclusion?: string;
}> {
  if (step.type === "movement") return {
    success: "You moved from one position to another.",
    retry: "Move the blue point closer to the orange point.",
  };
  const first = "pairs" in step ? step.pairs[0] : step;
  const vector = displacementBetween(first.start, first.target);
  const { horizontal, vertical } = displacementChangeWords(vector);
  const description = `${horizontal} and ${vertical}`;
  const zero = vector.x === 0 && vector.y === 0;
  if (step.type === "position-discovery") return {
    introduction: "Points describe positions. A displacement vector describes the change from one position to another.",
    conclusion: `The vector describes a displacement of ${description}. The first component represents horizontal change, and the second represents vertical change.`,
  };
  if (step.type === "equivalent-discovery") return {
    introduction: zero ? "Three different starting positions. Each point stays in place." : `Three different starting positions. Each point moves ${description}.`,
    conclusion: zero
      ? "The displacements have identical zero components, so they represent the same zero vector, independently of their starting positions."
      : "The arrows have identical displacement components, so they represent the same free vector, independently of their starting positions.",
  };
  const motion = zero ? `Zero displacement ${pair(vector)} leaves the point at ${pair(first.start)}.`
    : `${capital(description)}: ${pair(vector)} moves the point from ${pair(first.start)} to ${pair(first.target)}.`;
  switch (step.explanation.template) {
    case "horizontal-v1": return { success: zero ? motion : `${capital(horizontal)}, with no vertical change: ${pair(vector)} moves the point from ${pair(first.start)} to ${pair(first.target)}.` };
    case "vertical-v1": return { success: zero ? motion : `${capital(vertical)}, with no horizontal change: ${pair(vector)} moves the point from ${pair(first.start)} to ${pair(first.target)}.` };
    case "components-v1": return { success: `${motion} The column records horizontal change above vertical change.` };
    case "shared-displacement-v1": return { success: zero
      ? "One zero displacement leaves every point at its starting position. The same zero vector applies at different positions."
      : `One displacement ${pair(vector)} moves every point ${description}. The same vector describes the change at different starting positions.` };
    case "return-displacement-v1": {
      if (!reference) throw new RangeError("Return explanation requires its validated reference step.");
      const original = displacementBetween(reference.pairs[0].start, reference.pairs[0].target);
      if (zero) return { success: `The return displacement ${pair(vector)} keeps both components zero.` };
      const signs = vector.x !== 0 && vector.y !== 0 ? "both signs" : "the nonzero component's sign";
      return { success: `The return displacement ${pair(vector)} reverses ${signs} of ${pair(original)}: ${description}.` };
    }
  }
}
