import { describe, expect, it } from "vitest";
import ordinary from "../../dev/fixtures/vector-addition-ordinary.json";
import cancellation from "../../dev/fixtures/vector-addition-cancellation.json";
import reference from "../../content/explore/linear-algebra/vectors.json";
import generated from "../../content/explore/linear-algebra/vectors-beginner-v1.json";
import { validateExploreLesson } from "./validateExploreLesson";
import { additionActivityConfiguration } from "./vectorAdditionActivity";
import { createGroupBState, groupBFeedback, groupBReady, groupBReducer, type GroupBCommand } from "./vectorComponents";
import { displacementDraftVector, displacementPrediction } from "./displacementActivity";
import type { AdditionPredictionStep } from "./exploreLessonSpec";
import { vectorAdditionScene } from "../math/vectorAdditionScene";
import { vectorAdditionLayout } from "../visualization/vectorAdditionLayout";

const draft = () => structuredClone(cancellation) as any;
function accepted(input: unknown) {
  const result = validateExploreLesson(input);
  if (!result.valid) throw Error(JSON.stringify(result.issues));
  return result;
}
function prediction(input: unknown, index = 0): AdditionPredictionStep {
  const step = accepted(input).lesson.steps[index];
  if (step.type !== "vector-addition-prediction") throw Error("Missing fixture prediction");
  return step;
}
const cases = [
  { document: ordinary, index: 0, expected: { x: 5, y: 2 }, xs: [0, 1, 2, 3, 4, 5, 6], ys: [-3, -2, -1, 0, 1, 2, 3] },
  { document: cancellation, index: 1, expected: { x: 0, y: 0 }, xs: [-3, -2, -1, 0, 1, 2, 3], ys: [-3, -2, -1, 0, 1, 2, 3] },
];
const submissions = cases.flatMap((example, i) => example.xs.flatMap(x => example.ys.map(y => ({ fixture: i, x, y, expected: example.expected }))));

describe("Version-two addition contracts", () => {
  it.each([ordinary, cancellation])("validates and freezes fixture $id without repairing data", document => {
    const result = accepted(document);
    expect(result.lesson).toEqual(document); expect(Object.isFrozen(result.lesson.steps)).toBe(true);
    expect(result.warnings.every(w => w.code === "visual-readiness")).toBe(true);
  });
  it.each([reference, generated])("preserves version-one validation and data for $id", document => {
    const result = accepted(document); expect(result.lesson).toEqual(document); expect(result.warnings).toEqual([]);
    const input: any = structuredClone(document);
    input.steps[1].answer.components[0].choices = [-3, -2, -1, 0, 1, 2, 3];
    expect(validateExploreLesson(input).valid).toBe(false);
  });
  it.each([1, 3, "2", null])("does not admit addition through unsupported version %s", version => {
    const input = draft(); input.schemaVersion = version;
    expect(validateExploreLesson(input).valid).toBe(false);
  });
  it("allows unchanged existing families in a version-two document", () => {
    expect(accepted({ ...reference, schemaVersion: 2 }).lesson.steps).toEqual(reference.steps);
  });
  it.each([[], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6, -1], [0, 1, 2, 3, 4, 5, 5], [-7, 0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 7], [0, 1, 2, 3, 4, 5, 5.5], [0, 1, 2, 3, 4, 5, "6"]].map(choices => ({ choices })))("rejects invalid choice list $choices", ({ choices }) => {
    const input = draft(); input.steps[0].answer.components[0].choices = choices;
    expect(validateExploreLesson(input).valid).toBe(false);
  });
  it("preserves independently ordered, nonconsecutive seven-value lists", () => {
    const input = draft(); input.steps[0].answer.components[0].choices = [6, 5, 3, 1, 0, -2, -6];
    expect((accepted(input).lesson.steps[0] as AdditionPredictionStep).answer.components[0]).toEqual(input.steps[0].answer.components[0]);
  });
  it.each([-4, 4, 0.5, NaN, Infinity])("rejects unsupported operand component %s", value => {
    const input = draft(); input.steps[0].addends[0].x = value;
    expect(validateExploreLesson(input).valid).toBe(false);
  });
  it.each(["answerKey", "correctAnswer", "durationMs", "domain"]) ("rejects generated engineering/answer field %s", key => {
    const input = draft(); input.steps[0][key] = 4;
    expect(validateExploreLesson(input).valid).toBe(false);
  });
  it("rejects a missing independently derived answer", () => {
    const input = draft(); input.steps[0].answer.components[0].choices = [-3, -2, -1, 0, 1, 2, 3];
    expect(validateExploreLesson(input).valid).toBe(false);
  });
  it("checks every permitted endpoint rather than only the correct answer", () => {
    const input = structuredClone(ordinary) as any;
    input.steps[0].start.x = 2; // Correct endpoint 7 fits, but the permitted +6 ends at 8.
    const result = validateExploreLesson(input); expect(result.valid).toBe(false);
    if (!result.valid) expect(result.issues.some(i => /margin/.test(i.message))).toBe(true);
  });
  it("rejects an unsafe reversed intermediate even if the forward path fits", () => {
    const input = draft(); input.steps = [input.steps[0]];
    input.steps[0].start = { x: 6, y: 0 };
    input.steps[0].addends = [{ x: -3, y: 0 }, { x: 3, y: 0 }];
    input.steps[0].answer.components[0].choices = [-6, -5, -4, -3, -2, -1, 0];
    expect(validateExploreLesson(input).valid).toBe(false); // Reverse intermediate is (9,0).
  });
  it("supports horizontal fixed zero, including zero as an explicit answer", () => {
    const input = structuredClone(ordinary) as any; input.steps = [input.steps[0]];
    input.steps[0].addends = [{ x: 3, y: 0 }, { x: 2, y: 0 }];
    input.steps[0].answer.components[1] = { kind: "fixed", value: 0 };
    input.steps[0].answer.notation = "pair"; input.steps[0].explanation.template = "addition-horizontal-v1";
    const config = additionActivityConfiguration(prediction(input));
    expect(createGroupBState("components", config).draft).toMatchObject({ values: [null, 0] });
    expect(displacementDraftVector(config, [0, 0])).toEqual({ x: 0, y: 0 });
    input.steps[0].answer.components[0] = { kind: "fixed", value: 0 };
    expect(validateExploreLesson(input).valid).toBe(false);
  });
  it("rejects fixed nonzero values, incompatible fixed zero and template assumptions", () => {
    for (const component of [{ kind: "fixed", value: 1 }, { kind: "fixed", value: 0 }]) {
      const input = draft(); input.steps[0].answer.components[0] = component;
      expect(validateExploreLesson(input).valid).toBe(false);
    }
    const input = draft(); input.steps[0].explanation.template = "addition-horizontal-v1";
    expect(validateExploreLesson(input).valid).toBe(false);
    input.steps[0].explanation.template = "addition-cancellation-v1";
    expect(validateExploreLesson(input).valid).toBe(false);
  });
  it("admits extreme derived components +6 and -6 without widening version-one choices", () => {
    const horizontal = structuredClone(ordinary) as any; horizontal.steps = [horizontal.steps[0]];
    horizontal.steps[0].addends = [{x:3,y:0},{x:3,y:0}];
    horizontal.steps[0].answer.components[1] = {kind:"fixed",value:0}; horizontal.steps[0].answer.notation = "pair";
    horizontal.steps[0].explanation.template = "addition-horizontal-v1";
    expect(additionActivityConfiguration(prediction(horizontal)).pairs[0].target).toEqual({x:6,y:0});
    const vertical = structuredClone(ordinary) as any; vertical.steps = [vertical.steps[0]];
    vertical.steps[0].addends = [{x:0,y:-3},{x:0,y:-3}]; vertical.steps[0].answer.components = [{kind:"fixed",value:0},{kind:"editable",choices:[-6,-5,-4,-3,-2,-1,0]}];
    const config = additionActivityConfiguration(prediction(vertical));
    expect(config.pairs[0].target).toEqual({x:0,y:-6}); expect(createGroupBState("components",config).draft).toMatchObject({values:[0,null],active:1});
  });
  it.each(["missing", "same-result", "cancel"]) ("rejects incompatible ordinary reference %s", referenceStepId => {
    const input = draft(); input.steps[2].explanation.referenceStepId = referenceStepId;
    expect(validateExploreLesson(input).valid).toBe(false);
  });
  it("classifies missing references separately from mathematical template failures", () => {
    const input = draft(); input.steps[2].explanation.referenceStepId = "missing";
    const result = validateExploreLesson(input);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.issues.some(issue => issue.code === "structure" && /earlier addition/.test(issue.message))).toBe(true);
  });
  it("rejects future references, discovery chains, wrong families and invalid cancellation", () => {
    const future = draft(); future.steps = [future.steps[2], future.steps[0], future.steps[1]];
    expect(validateExploreLesson(future).valid).toBe(false);
    const chain = draft(); chain.steps.push({ ...chain.steps[2], id: "chain", explanation: { template: "addition-head-to-tail-v1", referenceStepId: "same-result" } });
    expect(validateExploreLesson(chain).valid).toBe(false);
    const wrong = draft(); wrong.steps[0] = { ...reference.steps[0], id: "combine", objectiveIds: ["addition"] };
    expect(validateExploreLesson(wrong).valid).toBe(false);
    const notOpposite = draft(); notOpposite.steps[1].addends[1].y = 1;
    expect(validateExploreLesson(notOpposite).valid).toBe(false);
  });
  it("requires distinct nonzero ordinary addends and nonzero cancellation addends", () => {
    for (const addends of [[{ x: 0, y: 0 }, { x: 2, y: 2 }], [{ x: 2, y: 1 }, { x: 2, y: 1 }]]) {
      const input = draft(); input.steps[0].addends = addends;
      expect(validateExploreLesson(input).valid).toBe(false);
    }
    const input = draft(); input.steps[1].addends = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
    expect(validateExploreLesson(input).valid).toBe(false);
  });
  it("supports zero addends and all-zero general construction without inventing direction", () => {
    const input = structuredClone(ordinary) as any; input.steps[0].addends = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
    expect(accepted(input).valid).toBe(true);
  });
  it("separates label fallback warnings from invalid geometry and merges coincident identities", () => {
    const scene = vectorAdditionScene(prediction(cancellation, 1));
    const layout = vectorAdditionLayout(scene, { resultant: true });
    expect(layout.points.find(p => p.position.x === 0 && p.position.y === 0)?.id).toBe("A/C/O");
    expect(layout.labels.every(l => l.box.left >= 0 && l.box.right <= 456 && l.box.top >= 0 && l.box.bottom <= 456)).toBe(true);
    expect(layout.warnings.length).toBe(layout.labels.filter(l => l.fallback).length);
  });
});

describe("Every permitted fixture submission through the existing reducer", () => {
  const configs = cases.map(example => additionActivityConfiguration(prediction(example.document, example.index)));
  it.each(submissions)("fixture $fixture prediction ($x,$y) retains its actual endpoint", ({ fixture, x, y, expected }) => {
    const config = configs[fixture]; let state = createGroupBState("components", config);
    const send = (command: GroupBCommand) => { state = groupBReducer(state, { ...command, run: state.run, stage: state.stage }, config); };
    expect(groupBReady(state.draft, config)).toBe(false); send({ type: "component", value: x });
    expect(groupBReady(state.draft, config)).toBe(false); send({ type: "component", value: y });
    expect(groupBReady(state.draft, config)).toBe(true); expect(state.submission).toBeNull();
    if (state.draft.kind !== "components") throw Error("Wrong draft");
    expect(displacementPrediction(config, state.draft.values)?.positions[0].end).toEqual({ x, y });
    send({ type: "check" }); const submitted = state.submission;
    expect(submitted).toMatchObject({ vector: { x, y }, end: { x, y }, correct: x === expected.x && y === expected.y });
    expect(groupBFeedback(state, config)).toBeNull();
    send({ type: "check" }); send({ type: "component", value: 0 }); expect(state.submission).toBe(submitted);
    send({ type: "finish", id: submitted!.id }); expect(groupBFeedback(state, config)).not.toBeNull();
    if (!submitted!.correct) {
      send({ type: "retry" }); expect(state.draft).toMatchObject({ values: [x, y] }); expect(state.submission).toBeNull();
    }
    const old = { type: "finish" as const, id: submitted!.id, stage: "animating" as const, run: state.run };
    send({ type: "reset" }); expect(state.draft).toMatchObject({ values: [null, null] });
    expect(groupBReducer(state, old, config)).toBe(state);
  });
});
