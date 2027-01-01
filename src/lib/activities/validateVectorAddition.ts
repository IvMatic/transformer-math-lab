import type { AdditionDiscoveryStep, AdditionPredictionStep, ExploreStep } from "./exploreLessonSpec";
import { additionActivityConfiguration } from "./vectorAdditionActivity";
import { displacementChoices, initialDisplacementValues } from "./displacementActivity";
import { vectorAdditionScene, additionPredictionScene, type VectorAdditionScene } from "../math/vectorAdditionScene";
import { vectorAdditionLayout, ADDITION_PLANE } from "../visualization/vectorAdditionLayout";
import { mathToSvg } from "../math/coordinates";
import type { Vector2 } from "../math/vectors";

const zero = (v: Readonly<Vector2>) => v.x === 0 && v.y === 0;
/** References are author configurations, never learner attempts. Earlier-only
 * lookup prevents cycles and never follows discovery-to-discovery chains. */
export function additionDiscoveryReferences(step: AdditionDiscoveryStep, previous: readonly ExploreStep[]) {
  const find = (id: string): AdditionPredictionStep => {
    const ref = previous.find(item => item.id === id);
    if (!ref || ref.type !== "vector-addition-prediction") throw new ReferenceError("Addition discovery must reference an earlier addition prediction.");
    return ref;
  };
  const ordinary = find(step.explanation.referenceStepId);
  const cancellation = step.explanation.template === "addition-commutativity-cancellation-v1" ? find(step.explanation.cancellationStepId) : undefined;
  if (cancellation) {
    const first = vectorAdditionScene(ordinary), second = vectorAdditionScene(cancellation);
    if (ordinary.id === cancellation.id || zero(first.u) || zero(first.v) || zero(first.resultant) || (first.u.x === first.v.x && first.u.y === first.v.y)) throw new RangeError("Order comparison requires distinct nonzero addends, a nonzero resultant and a separate cancellation reference.");
    if (zero(second.u) || zero(second.v) || !zero(second.resultant)) throw new RangeError("Cancellation reference requires nonzero opposite addends.");
  }
  return { ordinary, cancellation };
}

/** Throws only for invalid mathematics or clipped essential graphics. Label
 * collisions are collected separately for development-preview human review. */
export function validateVectorAddition(step: AdditionPredictionStep | AdditionDiscoveryStep, previous: readonly ExploreStep[]): readonly string[] {
  const warnings = new Set<string>();
  function point(p: Readonly<Vector2>) {
    if (![p.x, p.y].every(n => Number.isSafeInteger(n) && n >= -7 && n <= 7)) throw new RangeError("Addition positions require integer coordinates inside [-8,8] with a one-unit margin.");
    const svg = mathToSvg(p, ADDITION_PLANE.coordinates);
    if ([svg.u, svg.v].some(n => n - 17.5 < 0 || n + 17.5 > ADDITION_PLANE.size)) throw new RangeError("Addition marker or arrowhead would be clipped.");
  }
  function geometry(scene: VectorAdditionScene, order: "uv" | "vu", prediction?: Readonly<Vector2>, resultant = false) {
    [scene.A, scene.B, scene.C, scene.reversedIntermediate, scene.reversed[1].end].forEach(point);
    if (prediction) point(additionPredictionScene(scene, prediction).end);
    const layout = vectorAdditionLayout(scene, { order, prediction, resultant });
    for (const l of layout.labels) {
      if (l.box.left < 0 || l.box.top < 0 || l.box.right > ADDITION_PLANE.size || l.box.bottom > ADDITION_PLANE.size) throw new RangeError("An essential addition label would be clipped.");
    }
    layout.warnings.forEach(warning => warnings.add(warning));
  }
  if (step.type === "vector-addition-discovery") {
    const refs = additionDiscoveryReferences(step, previous);
    const scene = vectorAdditionScene(refs.ordinary);
    geometry(scene, "uv", undefined, true);
    if (refs.cancellation) {
      geometry(scene, "vu", undefined, true);
      geometry(vectorAdditionScene(refs.cancellation), "uv", undefined, true);
    }
  } else {
    const scene = vectorAdditionScene(step), config = additionActivityConfiguration(step);
    initialDisplacementValues(config); // Independently derives the selectable answer.
    const [x, y] = step.answer.components;
    const template = step.explanation.template;
    if (template === "addition-horizontal-v1" && (scene.u.y !== 0 || scene.v.y !== 0 || x.kind !== "editable" || y.kind !== "fixed" || step.answer.notation !== "pair")) throw new RangeError("Horizontal addition needs horizontal operands, an editable horizontal component, fixed zero vertical component and pair notation.");
    if (template === "addition-cancellation-v1" && (zero(scene.u) || zero(scene.v) || !zero(scene.resultant) || x.kind !== "editable" || y.kind !== "editable" || step.answer.notation !== "column")) throw new RangeError("Cancellation needs nonzero opposite addends, two editable components and column notation.");
    if (Math.abs(scene.resultant.x) > 6 || Math.abs(scene.resultant.y) > 6) throw new RangeError("Resultant components must be within [-6,6].");
    geometry(scene, "uv");
    for (const dx of displacementChoices(x)) for (const dy of displacementChoices(y)) geometry(scene, "uv", { x: dx, y: dy });
  }
  return [...warnings];
}
