import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import document from "../../content/explore/linear-algebra/vectors.json";
import { validateExploreLesson } from "./validateExploreLesson";
import { exploreExplanation } from "./exploreLessonTemplates";
import { EXPLORE_LESSON_PRESETS } from "./exploreLessonPresets";
import { VECTOR_EXPLORE_ACTIVITIES } from "./vectorExploreSequence";
import { HORIZONTAL_DISPLACEMENT, VERTICAL_DISPLACEMENT, BOTH_COMPONENTS_DISPLACEMENT, REVERSE_DISPLACEMENT, MULTIPLE_POINTS_DISPLACEMENT, type DisplacementActivityConfig } from "./displacementActivity";
import { evaluateGroupB } from "./vectorComponents";
import { MOVEMENT_INITIAL, MOVEMENT_DESTINATION, MOVEMENT_STEP, MOVEMENT_TOLERANCE } from "./movement";
import type { DisplacementStep } from "./exploreLessonSpec";
import { equivalentDisplacementScene } from "../math/componentConstruction";
import { displacementBetween } from "../math/displacement";
import MovementActivity from "../../components/lessons/vectors/MovementActivity";
import DisplacementConceptExplanation from "../../components/lessons/vectors/DisplacementConceptExplanation";
import { GroupBChallenge, ComponentsConceptExplanation } from "../../components/lessons/vectors/GroupBActivities";
import { DISPLACEMENT_ACTIVITY_PLANE } from "../../components/lessons/vectors/GroupBFigures";
import { DISPLACEMENT_PLANE } from "../../components/lessons/vectors/displacementPlane";

const validation = validateExploreLesson(document);
if (!validation.valid) throw new Error(JSON.stringify(validation.issues));
const lesson = validation.lesson;
const numeric = lesson.steps.filter((step): step is DisplacementStep => step.type === "displacement-prediction");
const production = [HORIZONTAL_DISPLACEMENT, VERTICAL_DISPLACEMENT, BOTH_COMPONENTS_DISPLACEMENT, REVERSE_DISPLACEMENT, MULTIPLE_POINTS_DISPLACEMENT];
function config(step: DisplacementStep): DisplacementActivityConfig {
  return { id: step.id, question: step.question, pairs: step.pairs, components: step.answer.components, notation: step.answer.notation, correctMessage: "", hint: step.hint, animatePreview: true };
}
const plain = (html: string) => html.replace(/<[^>]*>/g, "");
const paragraphs = (html: string) => [...html.matchAll(/<p(?:\s[^>]*)?>(.*?)<\/p>/gs)].map(match => plain(match[1]));

describe("Existing eight-step lesson regression fixture", () => {
  it("preserves every step identity, title and its order", () => {
    expect(lesson.steps.map(step => ({ id: step.id, title: step.title }))).toEqual(VECTOR_EXPLORE_ACTIVITIES.map(({ id, title }) => ({ id, title })));
    expect(lesson.steps.map(step => step.type)).toEqual(["movement", "displacement-prediction", "displacement-prediction", "position-discovery", "displacement-prediction", "displacement-prediction", "displacement-prediction", "equivalent-discovery"]);
  });
  it("matches Movement geometry, question, hint and both existing feedback messages", () => {
    const step = lesson.steps[0];
    if (step.type !== "movement") throw Error("Expected Movement fixture");
    expect(step.start).toEqual(MOVEMENT_INITIAL); expect(step.target).toEqual(MOVEMENT_DESTINATION);
    expect(EXPLORE_LESSON_PRESETS.movement.increment).toBe(MOVEMENT_STEP);
    expect(EXPLORE_LESSON_PRESETS.movement.tolerance).toBe(MOVEMENT_TOLERANCE);
    const html = renderToStaticMarkup(<MovementActivity />);
    expect(html).toContain(step.question); expect(html).toContain(step.hint);
    const source = readFileSync(new URL("../../components/lessons/vectors/MovementActivity.tsx", import.meta.url), "utf8");
    expect(source).toContain(JSON.stringify(exploreExplanation(step).success));
    expect(source).toContain(JSON.stringify(exploreExplanation(step).retry));
    expect(html).toContain('cx="108" cy="324"');
    expect(html).toContain('cx="348" cy="144"');
    expect(html).toContain('disabled=""');
    expect(html).not.toContain('data-directional-controls');
  });
  it.each(production)("preserves $id mathematical data, questions, hints, notation and success explanation", current => {
    const step = numeric.find(item => item.id === current.id)!;
    expect(step.pairs).toEqual(current.pairs);
    expect(step.answer.components).toEqual(current.components);
    expect(step.answer.notation).toBe(current.notation ?? "pair");
    expect(step.question).toBe(current.question);
    const html = renderToStaticMarkup(<GroupBChallenge kind="components" configuration={current} />);
    expect(html).toContain(step.question); expect(html).toContain(step.hint);
    const explanation = step.explanation;
    const reference = explanation.template === "return-displacement-v1" ? numeric.find(item => item.id === explanation.referenceStepId) : undefined;
    expect(exploreExplanation(step, reference).success).toBe(current.correctMessage);
  });
  it("preserves both conceptual examples and exact visible explanation wording", () => {
    const first = lesson.steps[3], second = lesson.steps[7];
    if (first.type !== "position-discovery" || second.type !== "equivalent-discovery") throw Error("Expected conceptual fixtures");
    expect(first.start).toEqual({ x: -2, y: 3 }); expect(first.target).toEqual({ x: 1, y: 1 });
    expect(second.pairs.map(pair => ({ start: pair.start, target: pair.target }))).toEqual(equivalentDisplacementScene(1).representatives.map(({ start, target }) => ({ start, target })));
    for (const [step, view] of [[first, <DisplacementConceptExplanation />], [second, <ComponentsConceptExplanation />]] as const) {
      const html = renderToStaticMarkup(view);
      expect(html).toContain(step.question);
      const explanation = exploreExplanation(step);
      expect(paragraphs(html)).toContain(explanation.introduction);
      expect(paragraphs(html)).toContain(explanation.conclusion);
      expect(html).toContain("Replay");
    }
  });
  it("binds validation presets to production planes and protects their constants", () => {
    expect(EXPLORE_LESSON_PRESETS.displacement.domain).toEqual(DISPLACEMENT_ACTIVITY_PLANE.domain);
    expect(EXPLORE_LESSON_PRESETS.displacement.coordinates).toEqual(DISPLACEMENT_ACTIVITY_PLANE.coordinates);
    expect(EXPLORE_LESSON_PRESETS.discovery.domain).toEqual(DISPLACEMENT_PLANE.domain);
    expect(EXPLORE_LESSON_PRESETS.discovery.coordinates).toEqual(DISPLACEMENT_PLANE.coordinates);
    for (const preset of Object.values(EXPLORE_LESSON_PRESETS)) {
      expect(Object.isFrozen(preset)).toBe(true); expect(Object.isFrozen(preset.coordinates)).toBe(true);
    }
  });
});

// Independent mathematical expectations, not derived from the production configs.
const examples = [
  { index: 0, starts: [[-1, 3]], targets: [[2, 3]], answer: [3, 0], horizontal: true, vertical: false },
  { index: 1, starts: [[2, 4]], targets: [[2, 2]], answer: [0, -2], horizontal: false, vertical: true },
  { index: 2, starts: [[-2, 0]], targets: [[1, 2]], answer: [3, 2], horizontal: true, vertical: true },
  { index: 3, starts: [[1, 2]], targets: [[-2, 0]], answer: [-3, -2], horizontal: true, vertical: true },
  { index: 4, starts: [[-3, 1], [0, 2], [2, -3]], targets: [[-5, 4], [-2, 5], [0, 0]], answer: [-2, 3], horizontal: true, vertical: true },
];
const integerChoices = [-3, -2, -1, 0, 1, 2, 3];
const submissions = examples.flatMap(example => (example.horizontal ? integerChoices : [0]).flatMap(x =>
  (example.vertical ? integerChoices : [0]).map(y => ({ ...example, x, y }))));

describe("Structured reference mathematical predictions", () => {
  it("contains exactly 161 permitted submissions producing 259 individual endpoints", () => {
    expect(submissions).toHaveLength(161);
    expect(submissions.reduce((sum, item) => sum + item.starts.length, 0)).toBe(259);
  });
  it.each(submissions)("step fixture $index predicts ($x, $y) exactly", ({ index, starts, targets, answer, x, y }) => {
    const step = numeric[index];
    expect(step.pairs.map(pair => [pair.start.x, pair.start.y])).toEqual(starts);
    expect(step.pairs.map(pair => [pair.target.x, pair.target.y])).toEqual(targets);
    const result = evaluateGroupB({ kind: "components", values: [x, y], active: 0 }, config(step));
    if (result.kind === "signed") throw Error("Expected numerical prediction");
    expect(result.positions!.map(pair => [pair.end.x, pair.end.y])).toEqual(starts.map(([a, b]) => [a + x, b + y]));
    expect(result.correct).toBe(x === answer[0] && y === answer[1]);
    expect(Object.isFrozen(result)).toBe(true);
    for (const pair of result.positions!) {
      expect(displacementBetween(pair.start, pair.end)).toEqual({ x, y });
      expect(pair.end.x).toBeGreaterThan(-8); expect(pair.end.x).toBeLessThan(8);
      expect(pair.end.y).toBeGreaterThan(-8); expect(pair.end.y).toBeLessThan(8);
    }
  });
});
