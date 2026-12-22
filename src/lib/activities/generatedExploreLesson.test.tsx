import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import candidate from "../../content/explore/linear-algebra/vectors-beginner-v1.json";
import { validateExploreLesson } from "./validateExploreLesson";
import { createMovementState, movementReducer } from "./movement";
import { createVectorExploreState, vectorExploreReducer, vectorExploreProgress } from "./vectorExploreSequence";
import { createGroupBState, evaluateGroupB, groupBFeedback, groupBReady, groupBReducer, type GroupBCommand } from "./vectorComponents";
import type { DisplacementActivityConfig } from "./displacementActivity";
import { mathematicalMovementDuration } from "../animation/mathematicalTiming";
import { displacementReveal } from "../math/displacement";
import { equivalentDisplacementScene } from "../math/componentConstruction";
import StructuredExploreLesson, { StructuredExploreActivity } from "../../components/lessons/vectors/StructuredExploreLesson";
import MovementActivity from "../../components/lessons/vectors/MovementActivity";
import DisplacementConceptExplanation from "../../components/lessons/vectors/DisplacementConceptExplanation";
import { GroupBChallenge, ComponentsConceptExplanation } from "../../components/lessons/vectors/GroupBActivities";

const validation = validateExploreLesson(candidate);
if (!validation.valid) throw Error(JSON.stringify(validation.issues, null, 2));
const lesson = validation.lesson;
// Execute the actual mapping inside React's server renderer, without mocking its hooks.
function mapped(index: number) {
  let element: ReactElement<any> | undefined;
  function Capture() {
    element = StructuredExploreActivity({ step: lesson.steps[index], lesson, onCompletionChange() {}, onContinue() {} });
    return element;
  }
  const html = renderToStaticMarkup(<Capture />);
  if (!element) throw Error("Missing mapped activity");
  return { element, html };
}
const configs = new Map(lesson.steps.flatMap((step, index) => step.type === "displacement-prediction"
  ? [[step.id, mapped(index).element.props.configuration as DisplacementActivityConfig] as const] : []));

// Independent mathematical expectations, not computed from candidate parameters.
const examples = [
  { id: "horizontal-displacement", starts: [[-2, 2]], targets: [[0, 2]], answer: [2, 0], editable: [true, false], message: "Two units right, with no vertical change: (2, 0) moves the point from (−2, 2) to (0, 2)." },
  { id: "vertical-displacement", starts: [[0, 2]], targets: [[0, 1]], answer: [0, -1], editable: [false, true], message: "One unit down, with no horizontal change: (0, −1) moves the point from (0, 2) to (0, 1)." },
  { id: "positive-components", starts: [[-2, 0]], targets: [[0, 1]], answer: [2, 1], editable: [true, true], message: "Two units right and one unit up: (2, 1) moves the point from (−2, 0) to (0, 1). The column records horizontal change above vertical change." },
  { id: "mixed-components", starts: [[0, 3]], targets: [[2, 2]], answer: [2, -1], editable: [true, true], message: "Two units right and one unit down: (2, −1) moves the point from (0, 3) to (2, 2). The column records horizontal change above vertical change." },
  { id: "reverse-displacement", starts: [[2, 2]], targets: [[0, 3]], answer: [-2, 1], editable: [true, true], message: "The return displacement (−2, 1) reverses both signs of (2, −1): two units left and one unit up." },
  { id: "multiple-point-displacement", starts: [[-2, 2], [2, 1], [3, -3]], targets: [[-4, 3], [0, 2], [1, -2]], answer: [-2, 1], editable: [true, true], message: "One displacement (−2, 1) moves every point two units left and one unit up. The same vector describes the change at different starting positions." },
];
const choices = [-3, -2, -1, 0, 1, 2, 3];
const submissions = examples.flatMap(example => (example.editable[0] ? choices : [0]).flatMap(x =>
  (example.editable[1] ? choices : [0]).map(y => ({ ...example, x, y }))));

describe("Externally supplied GE-004.2 lesson", () => {
  it("passes the unchanged validator without corrections and preserves both source documents", () => {
    expect(lesson).toEqual(candidate); expect(lesson.steps).toHaveLength(9);
    const hash = (name: string) => createHash("sha256").update(readFileSync(new URL(name, import.meta.url))).digest("hex");
    expect(hash("../../content/explore/linear-algebra/vectors-beginner-v1.json")).toBe("59f113c7f7466f8c302800484d641ec9a41a231d0e0fc6a380ed418a9c4d42a2");
    expect(hash("../../content/explore/linear-algebra/vectors.json")).toBe("5090dd6738f179feb49be32fb4dad08c3642ad0662a1048914e37edf3c65105e");
  });
  it("renders real 0/9 progress through the existing validated boundary", () => {
    const html = renderToStaticMarkup(<StructuredExploreLesson specification={candidate} />);
    expect(html).toContain('value="0" max="9"'); expect(html).toContain("Move the blue point to the destination.");
    expect(html).not.toContain('role="alert"'); expect(html).not.toContain('data-directional-controls');
  });
  it.each([0, 1, 2, 3, 4, 5, 6, 7, 8])("renders step %i with its exact question, parameters and existing family", index => {
    const step = lesson.steps[index], { element, html } = mapped(index);
    expect(element.type).toBe([MovementActivity, GroupBChallenge, GroupBChallenge, DisplacementConceptExplanation, GroupBChallenge, GroupBChallenge, GroupBChallenge, GroupBChallenge, ComponentsConceptExplanation][index]);
    expect(html).toContain(step.question);
    if (step.type === "displacement-prediction") {
      expect(element.props.configuration.pairs).toEqual(step.pairs);
      expect(element.props.configuration.components).toEqual(step.answer.components);
      expect(element.props.configuration.animatePreview).toBe(true);
      expect(html).toContain(step.hint);
      expect(html).toMatch(/class="explore-activity-primary"[^>]*disabled=""[^>]*>Check/);
    } else expect(element.props.configuration).toBe(step);
    if (step.type.endsWith("discovery")) {
      expect(html).not.toContain('>Check</button>'); expect(html).toContain('>Replay</button>'); expect(html).toContain('>Continue</button>');
    }
  });
  it.each(examples)("derives the exact approved template substitutions for $id", ({ id, message }) => {
    expect(configs.get(id)!.correctMessage).toBe(message);
  });
  it("uses the candidate's two conceptual examples, including exact equivalent endpoints", () => {
    const first = mapped(3).html.replace(/<[^>]*>/g, "");
    expect(first).toContain("The vector describes a displacement of two units right and one unit down.");
    expect(first).toContain('\\overrightarrow{AB}=(2,-1)');
    const second = mapped(8).html.replace(/<[^>]*>/g, "");
    expect(second).toContain("Three different starting positions. Each point moves two units left and one unit up.");
    const step = lesson.steps[8]; if (step.type !== "equivalent-discovery") throw Error("Expected discovery");
    const starts = [step.pairs[0].start, step.pairs[1].start, step.pairs[2].start] as const;
    for (const progress of [0, 0.5, 1]) {
      const scene = equivalentDisplacementScene(progress, { vector: { x: -2, y: 1 }, starts });
      expect(scene.representatives.map(p => [p.point.x, p.point.y])).toEqual([[-2 - 2 * progress, 2 + progress], [2 - 2 * progress, 1 + progress], [3 - 2 * progress, -3 + progress]]);
      expect(scene.representatives.map(p => [p.target.x, p.target.y])).toEqual([[-4, 3], [0, 2], [1, -2]]);
    }
  });
  it("retains Check-based Movement at the supplied endpoints with keyboard movement and reset", () => {
    const step = lesson.steps[0]; if (step.type !== "movement") throw Error("Expected Movement");
    let state = createMovementState(step);
    expect(state).toEqual({ point: { x: 1, y: 2 }, feedback: null, hasInput: false });
    state = movementReducer(state, { type: "translate", displacement: { x: 0.1, y: 0 } }, step);
    expect(state.point).toEqual({ x: 1.1, y: 2 });
    state = movementReducer(state, { type: "check" }, step); expect(state.feedback).toBe(false);
    state = movementReducer(state, { type: "move", point: { x: 4, y: 3 } }, step); expect(state.feedback).toBeNull();
    state = movementReducer(state, { type: "check" }, step); expect(state.feedback).toBe(true);
    expect(movementReducer(state, { type: "reset" }, step)).toEqual(createMovementState(step));
  });
  it("requires explicit advancement through all nine ordered steps before Explore-only completion", () => {
    expect(lesson.steps.map(step => step.id)).toEqual(["movement", "horizontal-displacement", "vertical-displacement", "displacement-discovery", "positive-components", "mixed-components", "reverse-displacement", "multiple-point-displacement", "component-discovery"]);
    let state = createVectorExploreState();
    for (const [index, step] of lesson.steps.entries()) {
      expect(state.finished).toBe(false); expect(state.activeIndex).toBe(index);
      const action = { activityId: step.id, run: state.run };
      expect(vectorExploreReducer(state, { ...action, type: "advance" }, lesson.steps)).toBe(state);
      state = vectorExploreReducer(state, { ...action, type: "completion", completed: true }, lesson.steps);
      expect(state.finished).toBe(false); expect(vectorExploreProgress(state, lesson.steps)).toEqual({ value: index + 1, max: 9 });
      state = vectorExploreReducer(state, { ...action, type: "advance" }, lesson.steps);
    }
    expect(state.finished).toBe(true); expect(vectorExploreProgress(state, lesson.steps)).toEqual({ value: 9, max: 9 });
  });
});

describe("Independent candidate mathematics and submission lifecycle", () => {
  it("exhausts 210 permitted submissions producing 308 individual endpoints", () => {
    expect(submissions).toHaveLength(210);
    expect(submissions.reduce((sum, p) => sum + p.starts.length, 0)).toBe(308);
  });
  it.each(submissions)("$id: submitted ($x, $y) has its actual mathematical consequences", ({ id, starts, targets, answer, x, y }) => {
    const config = configs.get(id)!;
    expect(config.pairs.map(p => [p.start.x, p.start.y])).toEqual(starts);
    expect(config.pairs.map(p => [p.target.x, p.target.y])).toEqual(targets);
    const result = evaluateGroupB({ kind: "components", values: [x, y], active: 0 }, config);
    if (result.kind === "signed") throw Error("Expected displacement");
    expect(result.correct).toBe(x === answer[0] && y === answer[1]);
    expect(result.positions!.map(p => [p.end.x, p.end.y])).toEqual(starts.map(([a, b]) => [a + x, b + y]));
    expect(mathematicalMovementDuration(result.vector)).toBeCloseTo(250 * Math.hypot(x, y), 10);
    for (const position of result.positions!) {
      const frame = displacementReveal(position.start, position.end, 0.5);
      expect(frame.end).toEqual({ x: position.start.x + x / 2, y: position.start.y + y / 2 });
      expect(Object.isFrozen(position.end)).toBe(true);
      expect(position.end.x).toBeGreaterThan(-8); expect(position.end.x).toBeLessThan(8);
      expect(position.end.y).toBeGreaterThan(-8); expect(position.end.y).toBeLessThan(8);
    }
  });
  it.each(examples)("$id preserves immutable submissions, delayed feedback, retries and stale/reset guards", ({ id, answer, editable }) => {
    const config = configs.get(id)!;
    let state = createGroupBState("components", config);
    const send = (command: GroupBCommand) => { state = groupBReducer(state, { ...command, run: state.run, stage: state.stage }, config); };
    expect(groupBReady(state.draft, config)).toBe(false);
    for (const index of [0, 1] as const) if (editable[index]) { send({ type: "slot", index }); send({ type: "component", value: 0 }); }
    expect(groupBReady(state.draft, config)).toBe(true);
    send({ type: "check" }); const wrong = state.submission!, run = state.run;
    expect(Object.isFrozen(wrong)).toBe(true); expect(wrong.correct).toBe(false); expect(groupBFeedback(state, config)).toBeNull();
    send({ type: "check" }); send({ type: "component", value: 3 }); expect(state.submission).toBe(wrong);
    send({ type: "finish", id: wrong.id + 1 }); expect(state.stage).toBe("animating");
    send({ type: "finish", id: wrong.id }); expect(state.stage).toBe("evaluated"); expect(groupBFeedback(state, config)).toContain("Your prediction (0, 0)");
    send({ type: "retry" }); expect(state.submission).toBeNull(); expect(state.draft).toMatchObject({ values: [0, 0] });
    for (const index of [0, 1] as const) if (editable[index]) { send({ type: "slot", index }); send({ type: "component", value: answer[index] }); }
    send({ type: "check" }); const correct = state.submission!;
    send({ type: "finish", id: wrong.id }); expect(state.stage).toBe("animating");
    expect(correct.correct).toBe(true); send({ type: "finish", id: correct.id });
    expect(groupBFeedback(state, config)).toBe(config.correctMessage);
    send({ type: "reset" }); expect(state.stage).toBe("predict"); expect(state.submission).toBeNull();
    expect(state.draft).toMatchObject({ values: editable.map(value => value ? null : 0) });
    expect(groupBReducer(state, { type: "finish", id: correct.id, run, stage: "animating" }, config)).toBe(state);
  });
});
