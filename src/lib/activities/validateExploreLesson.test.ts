import { describe, expect, it, vi } from "vitest";
import reference from "../../content/explore/linear-algebra/vectors.json";
import { EXPLORE_LESSON_LIMITS } from "./exploreLessonSpec";
import { validateExploreLesson } from "./validateExploreLesson";
import { exploreExplanation } from "./exploreLessonTemplates";
import { mathematicalMovementDuration } from "../animation/mathematicalTiming";

// Deliberately mutable/unknown test inputs exercise the external data boundary.
const draft = (): any => structuredClone(reference);
function accepted(input: unknown) {
  const result = validateExploreLesson(input);
  if (!result.valid) throw new Error(JSON.stringify(result.issues));
  return result.lesson;
}
function rejected(input: unknown, path: string, message?: RegExp) {
  const result = validateExploreLesson(input);
  expect(result.valid).toBe(false);
  if (result.valid) throw new Error("Expected invalid lesson");
  expect(result.issues.some(issue => issue.path.startsWith(path))).toBe(true);
  if (message) expect(result.issues.some(issue => message.test(issue.message))).toBe(true);
  return result.issues;
}

describe("Bounded serializable Explore specification", () => {
  it("accepts the reference and a JSON round-trip without mutating input, and freezes the validated copy", () => {
    const input = draft();
    const lesson = accepted(input);
    expect(lesson).toEqual(reference);
    expect(accepted(JSON.parse(JSON.stringify(lesson)))).toEqual(lesson);
    expect(lesson).not.toBe(input);
    expect(Object.isFrozen(lesson)).toBe(true);
    expect(Object.isFrozen(lesson.steps)).toBe(true);
    expect(Object.isFrozen(lesson.steps[0])).toBe(true);
    expect(Object.isFrozen((lesson.steps[0] as any).start)).toBe(true);
    input.steps[0].start.x = 2;
    expect((lesson.steps[0] as any).start.x).toBe(1);
  });
  it.each([0, 3, "1", null])("rejects unsupported schema version %s", value => {
    const input = draft(); input.schemaVersion = value; rejected(input, "$.schemaVersion");
  });
  it.each(["title", "id", "steps", "learningObjectives", "revision", "workspace"])("requires %s", key => {
    const input = draft(); delete input[key]; rejected(input, `$.${key}`);
  });
  it.each([null, [], "lesson", true, new Date()])("rejects non-document input %s", input => { rejected(input, "$"); });
  it("rejects unknown activity/preset/template IDs and generated answer keys", () => {
    for (const [key, value] of [["type", "custom-code"], ["visualization", "new-theme"], ["explanation", { template: "free-prose" }], ["correctAnswer", [3, 0]]]) {
      const input = draft(); input.steps[1][key as string] = value; rejected(input, "$.steps[1]");
    }
    const input = draft(); input.steps[1].answer.choices = "any-real-number"; rejected(input, "$.steps[1].answer.choices");
  });
  it("retains nested field paths when a pair fails both supported tuple alternatives", () => {
    const input = draft(); delete input.steps[1].pairs[0].target.x;
    rejected(input, "$.steps[1].pairs[0].target.x");
  });
  it("rejects cycles, functions, bigint, accessors and sparse or decorated arrays", () => {
    const cyclic = draft(); cyclic.extra = cyclic; rejected(cyclic, "$.extra", /Cyclic/);
    const executable = draft(); executable.action = () => {}; rejected(executable, "$.action");
    const integer = draft(); integer.extra = 1n; rejected(integer, "$.extra");
    const input = draft(), getter = vi.fn();
    Object.defineProperty(input, "secret", { enumerable: true, get: getter });
    rejected(input, "$", /data properties/); expect(getter).not.toHaveBeenCalled();
    const sparse = draft(); delete sparse.steps[1]; rejected(sparse, "$.steps", /dense/);
    const decorated = draft(); decorated.steps.extra = 1; rejected(decorated, "$.steps", /dense/);
  });
  it("bounds steps, objectives, strings, UTF-8 bytes, nesting and total nodes", () => {
    const steps = draft(); steps.steps = Array.from({ length: 33 }, (_, i) => ({ ...steps.steps[0], id: `move-${i}` })); rejected(steps, "$.steps");
    const goals = draft(); goals.learningObjectives = Array.from({ length: 33 }, (_, i) => ({ id: `goal-${i}`, statement: "Goal" })); rejected(goals, "$.learningObjectives");
    const text = draft(); text.title = "a".repeat(1001); rejected(text, "$.title");
    const blank = draft(); blank.steps[0].question = "  "; rejected(blank, "$.steps[0].question");
    const bytes = draft(); bytes.steps = Array.from({ length: 32 }, (_, i) => ({ ...bytes.steps[0], id: `move-${i}`, question: "数".repeat(1000) })); rejected(bytes, "$", /64 KiB/);
    const nested = draft(); let node = nested;
    for (let i = 0; i <= EXPLORE_LESSON_LIMITS.depth; i++) node = node.extra = {};
    rejected(nested, "$", /nesting/);
    const wide = draft(); wide.extra = Array(EXPLORE_LESSON_LIMITS.nodes + 1).fill(0); rejected(wide, "$.extra");
    const nodes = draft(); nodes.extra = Array.from({ length: 2500 }, () => ({ a: 1 })); rejected(nodes, "$", /node/);
  });
  it("rejects custom array prototypes before inherited serialization code can run", () => {
    const input = draft(), toJSON = vi.fn(() => []);
    Object.setPrototypeOf(input.steps, { toJSON });
    rejected(input, "$.steps", /plain JSON array/);
    expect(toJSON).not.toHaveBeenCalled();
  });
  it("requires unique identities and defined, unique objective references", () => {
    const steps = draft(); steps.steps[1].id = steps.steps[0].id; rejected(steps, "$.steps", /Duplicate/);
    const goals = draft(); goals.learningObjectives[1].id = goals.learningObjectives[0].id; rejected(goals, "$.learningObjectives", /Duplicate/);
    const unknown = draft(); unknown.steps[0].objectiveIds = ["missing"]; rejected(unknown, "$.steps[0].objectiveIds", /Unknown objective/);
    const duplicate = draft(); duplicate.steps[0].objectiveIds.push(duplicate.steps[0].objectiveIds[0]); rejected(duplicate, "$.steps[0].objectiveIds", /Duplicate/);
    const pairs = draft(); pairs.steps[6].pairs[1].id = pairs.steps[6].pairs[0].id; rejected(pairs, "$.steps[6].pairs", /Duplicate/);
  });
  it.each([1, 4, 9])("supports a %i-step alternative without enforcing the reference lesson's step count", count => {
    const input = draft();
    input.steps = Array.from({ length: count }, (_, i) => ({ ...input.steps[0], id: `movement-${i}` }));
    expect(accepted(input).steps).toHaveLength(count);
  });
});

describe("Deterministic mathematical validation", () => {
  it.each([NaN, Infinity, -Infinity])("rejects non-finite coordinate %s with its field path", value => {
    const input = draft(); input.steps[1].pairs[0].target.x = value; rejected(input, "$.steps[1].pairs[0].target.x", /finite/);
  });
  it("rejects unsolvable, inconsistent and fixed-component-conflicting predictions", () => {
    const impossible = draft(); impossible.steps[1].pairs[0].target.x = 4;
    const issues = rejected(impossible, "$.steps[1]", /selectable/); expect(issues[0].stepId).toBe("horizontal-displacement");
    const inconsistent = draft(); inconsistent.steps[6].pairs[2].target.x = 1; rejected(inconsistent, "$.steps[6]", /One displacement/);
    const conflict = draft(); conflict.steps[1].pairs[0].target.y = 4; rejected(conflict, "$.steps[1]", /fixed components/);
    const fixed = draft(); fixed.steps[1].answer.components[0] = { kind: "fixed", value: 0 }; rejected(fixed, "$.steps[1]", /editable/);
  });
  it("checks every permitted incorrect endpoint, not just the solvable target", () => {
    const input = draft(); input.steps[1].pairs[0] = { id: "journey", start: { x: 6, y: 3 }, target: { x: 7, y: 3 } };
    rejected(input, "$.steps[1].pairs[0]", /Permitted prediction.*9/);
  });
  it("rejects out-of-domain coordinates and unsupported numerical precision", () => {
    const outside = draft(); outside.steps[0].target.x = 7; rejected(outside, "$.steps[0].target", /domain/);
    const precision = draft(); precision.steps[1].pairs[0].start.x = -1.5; rejected(precision, "$.steps[1]", /integer coordinates/);
    const movement = draft(); movement.steps[0].target.x = 1.15; rejected(movement, "$.steps[0].target", /tenth-unit/);
  });
  it("accepts reachable tenth-unit Movement alternatives using the existing constraint policy", () => {
    const input = draft(); input.steps = [input.steps[0]];
    input.steps[0].start = { x: 0.1, y: 0.2 }; input.steps[0].target = { x: 5.9, y: 4.9 };
    expect(accepted(input).steps).toHaveLength(1);
  });
  it.each(["missing", "reverse-displacement", "multiple-point-displacement", "movement"])("rejects invalid return reference %s", id => {
    const input = draft(); input.steps[5].explanation.referenceStepId = id; rejected(input, "$.steps[5].explanation.referenceStepId");
  });
  it("requires swapped endpoints even if a translated return has the same vector", () => {
    const input = draft(); input.steps[5].pairs[0].start = { x: 2, y: 2 }; input.steps[5].pairs[0].target = { x: -1, y: 0 };
    rejected(input, "$.steps[5].pairs[0]", /reverse.*exactly/);
  });
  it("rejects incompatible templates, unequal representatives and repeated starting positions", () => {
    const template = draft(); template.steps[4].explanation.template = "horizontal-v1"; rejected(template, "$.steps[4].explanation.template", /incompatible/);
    const equivalent = draft(); equivalent.steps[7].pairs[1].target.x = -1; rejected(equivalent, "$.steps[7].pairs[1].target", /identical/);
    const repeated = draft(); repeated.steps[7].pairs[1].start = repeated.steps[7].pairs[0].start; repeated.steps[7].pairs[1].target = repeated.steps[7].pairs[0].target;
    rejected(repeated, "$.steps[7].pairs", /distinct/);
  });
  it("supports negative horizontal alternatives with computed, direction-correct explanations", () => {
    const input = draft(); input.steps = [input.steps[1]];
    input.steps[0].pairs[0].start = { x: 2, y: 3 }; input.steps[0].pairs[0].target = { x: -1, y: 3 };
    const lesson = accepted(input);
    expect(exploreExplanation(lesson.steps[0]).success).toBe("Three units left, with no vertical change: (−3, 0) moves the point from (2, 3) to (−1, 3).");
  });
  it("computes positive vertical and reversed conceptual directions with singular units", () => {
    const input = draft(); input.steps = [input.steps[2], input.steps[3], input.steps[7]];
    input.steps[0].pairs[0].target.y = 5;
    input.steps[1].start = { x: 2, y: 0 }; input.steps[1].target = { x: 1, y: 1 };
    for (const pair of input.steps[2].pairs) pair.target = { x: pair.start.x + 1, y: pair.start.y - 1 };
    const lesson = accepted(input);
    expect(exploreExplanation(lesson.steps[0]).success).toBe("One unit up, with no horizontal change: (0, 1) moves the point from (2, 4) to (2, 5).");
    expect(exploreExplanation(lesson.steps[1]).conclusion).toContain("one unit left and one unit up");
    expect(exploreExplanation(lesson.steps[2]).introduction).toContain("one unit right and one unit down");
  });
  it("describes an axis-aligned return without claiming that a zero component has a sign", () => {
    const input = draft();
    input.steps[5].explanation.referenceStepId = "vertical-displacement";
    input.steps[5].pairs[0].start = { x: 2, y: 2 }; input.steps[5].pairs[0].target = { x: 2, y: 4 };
    const lesson = accepted(input);
    const reference = lesson.steps[2];
    if (reference.type !== "displacement-prediction") throw Error("Expected reference");
    expect(exploreExplanation(lesson.steps[5], reference).success).toContain("the nonzero component's sign");
  });
  it("retains zero-vector validity and zero movement duration", () => {
    const input = draft(); input.steps = [input.steps[4], input.steps[7]];
    input.steps[0].pairs[0].target = structuredClone(input.steps[0].pairs[0].start);
    for (const pair of input.steps[1].pairs) pair.target = structuredClone(pair.start);
    const lesson = accepted(input);
    expect(exploreExplanation(lesson.steps[0]).success).toContain("Zero displacement");
    expect(exploreExplanation(lesson.steps[1]).conclusion).toContain("same zero vector");
    expect(mathematicalMovementDuration({ x: 0, y: 0 })).toBe(0);
  });
});
