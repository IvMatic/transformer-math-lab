import { z } from "astro/zod";
import { exploreLessonSchema, EXPLORE_LESSON_LIMITS, type ExploreLessonSpec, type DisplacementStep } from "./exploreLessonSpec";
import { EXPLORE_LESSON_PRESETS } from "./exploreLessonPresets";
import { exploreExplanation } from "./exploreLessonTemplates";
import { constrainMovementPoint } from "./movement";
import { DISPLACEMENT_VALUES, initialDisplacementValues, displacementPrediction, type DisplacementActivityConfig } from "./displacementActivity";
import { displacementBetween } from "../math/displacement";
import { componentConstructionScene, equivalentDisplacementScene } from "../math/componentConstruction";
import { positionDisplacementScene } from "../math/positionDisplacementScene";
import { mathToSvg } from "../math/coordinates";
import { mathematicalMovementDuration } from "../animation/mathematicalTiming";
import type { Vector2 } from "../math/vectors";
import { validateVectorAddition } from "./validateVectorAddition";

export interface LessonValidationIssue {
  readonly path: string;
  readonly code: "structure" | "mathematics";
  readonly message: string;
  readonly stepId?: string;
}
export interface LessonVisualWarning {
  readonly path: string; readonly code: "visual-readiness";
  readonly message: string; readonly stepId: string;
}
export type LessonValidationResult =
  | Readonly<{ valid: true; lesson: ExploreLessonSpec; warnings: readonly LessonVisualWarning[] }>
  | Readonly<{ valid: false; issues: readonly LessonValidationIssue[] }>;

function fieldPath(parts: readonly PropertyKey[]) {
  return "$" + parts.map(part => typeof part === "number" ? `[${part}]` : `.${String(part)}`).join("");
}

function schemaIssues(issues: readonly z.ZodIssue[], prefix: readonly PropertyKey[] = []): LessonValidationIssue[] {
  return issues.flatMap(issue => issue.code === "invalid_union" && issue.errors.length > 0
    ? issue.errors.flatMap(branch => schemaIssues(branch, [...prefix, ...issue.path]))
    : [{ path: fieldPath([...prefix, ...issue.path]), code: "structure" as const,
      message: issue.code === "invalid_union" ? "Unsupported activity or explanation type." : issue.message }]);
}

/** Bound plain JSON data before schema parsing/cloning. Accessors, cycles and
 * non-JSON values are rejected without executing getters or toJSON methods. */
function checkDocumentBudget(input: unknown): LessonValidationIssue | undefined {
  let nodes = 0;
  const ancestors = new Set<object>();
  function visit(value: unknown, path: string, depth: number): LessonValidationIssue | undefined {
    const invalid = (message: string): LessonValidationIssue => ({ path, code: "structure", message });
    if (++nodes > EXPLORE_LESSON_LIMITS.nodes || depth > EXPLORE_LESSON_LIMITS.depth) return invalid("Document exceeds its node or nesting limit.");
    if (typeof value === "string") return value.length > EXPLORE_LESSON_LIMITS.bytes ? invalid("String exceeds the document size limit.") : undefined;
    if (value === null || typeof value === "boolean") return;
    if (typeof value === "number") return Number.isFinite(value) ? undefined : invalid("Numbers must be finite.");
    if (typeof value !== "object") return invalid("Expected plain JSON data.");
    if (ancestors.has(value)) return invalid("Cyclic data is unsupported.");
    const array = Array.isArray(value);
    if (array && Object.getPrototypeOf(value) !== Array.prototype) return invalid("Expected a plain JSON array.");
    if (!array && Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) return invalid("Expected a plain object.");
    if (Object.getOwnPropertySymbols(value).length) return invalid("Symbol properties are unsupported.");
    if (array && value.length > EXPLORE_LESSON_LIMITS.nodes) return invalid("Array exceeds the document size limit.");
    const properties = Object.getOwnPropertyDescriptors(value);
    const keys = Object.keys(properties).filter(key => !(array && key === "length"));
    if (keys.length > EXPLORE_LESSON_LIMITS.nodes) return invalid("Object exceeds the document size limit.");
    if (array && (keys.length !== value.length || keys.some(key => !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= value.length))) return invalid("Expected a dense JSON array.");
    ancestors.add(value);
    for (const key of keys) {
      const property = properties[key];
      if (!property.enumerable || !("value" in property)) return invalid("Only enumerable data properties are supported.");
      const childPath = array ? `${path}[${key}]` : `${path}.${key}`;
      const issue = visit(property.value, childPath, depth + 1);
      if (issue) return issue;
    }
    ancestors.delete(value);
  }
  const issue = visit(input, "$", 0);
  if (issue) return issue;
  if (new TextEncoder().encode(JSON.stringify(input)).length > EXPLORE_LESSON_LIMITS.bytes) {
    return { path: "$", code: "structure", message: "Document exceeds 64 KiB of serialized UTF-8 data." };
  }
}

function freezeData<T>(value: T): T {
  if (value && typeof value === "object") {
    for (const child of Object.values(value)) freezeData(child);
    Object.freeze(value);
  }
  return value;
}

/** Structural and deterministic mathematical validation. A valid document still
 * requires educational approval. Rendering must pass through this boundary. */
export function validateExploreLesson(input: unknown): LessonValidationResult {
  const budgetIssue = checkDocumentBudget(input);
  if (budgetIssue) return { valid: false, issues: [budgetIssue] };
  const parsed = exploreLessonSchema.safeParse(input);
  if (!parsed.success) return { valid: false, issues: schemaIssues(parsed.error.issues).slice(0, 32) };
  const lesson: ExploreLessonSpec = parsed.data;
  const issues: LessonValidationIssue[] = [];
  const warnings: LessonVisualWarning[] = [];
  const add = (path: string, message: string, stepId?: string, code: LessonValidationIssue["code"] = "mathematics") => {
    if (issues.length < 32) issues.push({ path, code, message, ...(stepId ? { stepId } : {}) });
  };
  function unique(values: readonly string[], path: string) {
    const seen = new Set<string>();
    values.forEach((value, index) => {
      if (seen.has(value)) add(`${path}[${index}]`, `Duplicate identity/reference '${value}'.`, undefined, "structure");
      seen.add(value);
    });
  }
  unique(lesson.learningObjectives.map(objective => objective.id), "$.learningObjectives");
  unique(lesson.steps.map(step => step.id), "$.steps");
  const objectiveIds = new Set(lesson.learningObjectives.map(objective => objective.id));
  const steps = new Map(lesson.steps.map((step, index) => [step.id, { step, index }]));

  function pointInPreset(point: Readonly<Vector2>, preset: typeof EXPLORE_LESSON_PRESETS[keyof typeof EXPLORE_LESSON_PRESETS], path: string, stepId: string, integer = true) {
    if (integer && (!Number.isSafeInteger(point.x) || !Number.isSafeInteger(point.y))) add(path, "This family supports integer coordinates.", stepId);
    const { xMin, xMax, yMin, yMax } = preset.domain;
    if (point.x < xMin || point.x > xMax || point.y < yMin || point.y > yMax) add(path, "Point is outside the approved coordinate domain.", stepId);
    const svg = mathToSvg(point, preset.coordinates);
    const radius = preset === EXPLORE_LESSON_PRESETS.movement ? 46 : 15.5;
    if (svg.u - radius < 0 || svg.v - radius < 0 || svg.u + radius > preset.size || svg.v + radius > preset.size) add(path, "Point/marker would exceed the approved SVG bounds.", stepId);
  }

  for (const [index, step] of lesson.steps.entries()) {
    const path = `$.steps[${index}]`;
    unique(step.objectiveIds, `${path}.objectiveIds`);
    step.objectiveIds.forEach((id, i) => {
      if (!objectiveIds.has(id)) add(`${path}.objectiveIds[${i}]`, `Unknown objective '${id}'.`, step.id, "structure");
    });
    if (step.type === "vector-addition-prediction" || step.type === "vector-addition-discovery") {
      try {
        for (const message of validateVectorAddition(step, lesson.steps.slice(0, index))) {
          warnings.push({ path, code: "visual-readiness", stepId: step.id, message });
        }
      } catch (error) { add(path, error instanceof Error ? error.message : "Addition validation failed.", step.id, error instanceof ReferenceError ? "structure" : "mathematics"); }
      continue;
    }
    if ("pairs" in step) unique(step.pairs.map(pair => pair.id), `${path}.pairs`);
    const preset = step.type === "movement" ? EXPLORE_LESSON_PRESETS.movement
      : step.type === "displacement-prediction" ? EXPLORE_LESSON_PRESETS.displacement : EXPLORE_LESSON_PRESETS.discovery;
    const pairs = "pairs" in step ? step.pairs : [step];
    try {
      for (const [i, pair] of pairs.entries()) {
        const pairPath = "pairs" in step ? `${path}.pairs[${i}]` : path;
        pointInPreset(pair.start, preset, `${pairPath}.start`, step.id, step.type !== "movement");
        pointInPreset(pair.target, preset, `${pairPath}.target`, step.id, step.type !== "movement");
      }
      if (step.type === "movement") {
        for (const key of ["start", "target"] as const) {
          const constrained = constrainMovementPoint(step[key]);
          if (constrained.x !== step[key].x || constrained.y !== step[key].y) add(`${path}.${key}`, "Movement points must belong to the supported bounded tenth-unit lattice.", step.id);
        }
        // Every pair of lattice points is connected by the existing arrow-key increments.
        continue;
      }
      const vector = displacementBetween(pairs[0].start, pairs[0].target);
      mathematicalMovementDuration(vector);
      let reference: DisplacementStep | undefined;
      if (step.type === "displacement-prediction") {
        const config: DisplacementActivityConfig = {
          id: step.id, question: step.question, pairs: step.pairs,
          components: step.answer.components, notation: step.answer.notation, correctMessage: "",
        };
        initialDisplacementValues(config);
        const horizontal = config.components[0].kind === "editable";
        const vertical = config.components[1].kind === "editable";
        const template = step.explanation.template;
        const one = step.pairs.length === 1;
        const compatible = template === "horizontal-v1" ? one && horizontal && !vertical && step.answer.notation === "pair"
          : template === "vertical-v1" ? one && !horizontal && vertical && step.answer.notation === "pair"
          : template === "shared-displacement-v1" ? step.pairs.length === 3 && horizontal && vertical && step.answer.notation === "column"
          : one && horizontal && vertical && step.answer.notation === "column";
        if (!compatible) add(`${path}.explanation.template`, "Template is incompatible with pair count, component settings or notation.", step.id);
        if (step.explanation.template === "return-displacement-v1") {
          const prior = steps.get(step.explanation.referenceStepId);
          if (!prior || prior.index >= index || prior.step.type !== "displacement-prediction" || prior.step.pairs.length !== 1) {
            add(`${path}.explanation.referenceStepId`, "Return reference must name an earlier single-pair displacement prediction.", step.id, "structure");
          } else {
            reference = prior.step;
            const original = reference.pairs[0], current = step.pairs[0];
            if (current.start.x !== original.target.x || current.start.y !== original.target.y || current.target.x !== original.start.x || current.target.y !== original.start.y) add(`${path}.pairs[0]`, "Return endpoints must reverse the referenced journey exactly.", step.id);
          }
        }
        const choices = config.components.map(setting => setting.kind === "fixed" ? [setting.value] : DISPLACEMENT_VALUES);
        for (const x of choices[0]) for (const y of choices[1]) {
          const prediction = displacementPrediction(config, [x, y])!;
          mathematicalMovementDuration(prediction.vector);
          for (const [i, result] of prediction.positions.entries()) {
            const resultPath = `${path}.pairs[${i}]`;
            const { xMin, xMax, yMin, yMax } = preset.domain;
            if (result.end.x <= xMin || result.end.x >= xMax || result.end.y <= yMin || result.end.y >= yMax) {
              add(resultPath, `Permitted prediction (${x}, ${y}) ends at (${result.end.x}, ${result.end.y}) without the required integer-domain margin.`, step.id);
            }
            const construction = componentConstructionScene(result.start, prediction.vector, 1);
            pointInPreset(construction.horizontal.end, preset, resultPath, step.id);
            pointInPreset(result.end, preset, resultPath, step.id);
          }
        }
      } else if (step.type === "position-discovery") {
        positionDisplacementScene(step.start, step.target, 1);
      } else {
        const starts = step.pairs.map(pair => pair.start) as [Readonly<Vector2>, Readonly<Vector2>, Readonly<Vector2>];
        const scene = equivalentDisplacementScene(1, { vector, starts });
        step.pairs.forEach((pair, i) => {
          const target = scene.representatives[i].target;
          if (target.x !== pair.target.x || target.y !== pair.target.y) add(`${path}.pairs[${i}].target`, "Equivalent representatives must have identical derived components.", step.id);
        });
      }
      if ("pairs" in step && step.pairs.length === 3) {
        const starts = new Set(step.pairs.map(pair => `${pair.start.x},${pair.start.y}`));
        if (starts.size !== 3) add(`${path}.pairs`, "This explanation requires three distinct starting positions.", step.id);
      }
      if (step.type !== "displacement-prediction" || step.explanation.template !== "return-displacement-v1" || reference) exploreExplanation(step, reference);
    } catch (error) {
      add(path, error instanceof Error ? error.message : "Mathematical validation failed.", step.id);
    }
  }
  return issues.length ? { valid: false, issues } : { valid: true, lesson: freezeData(lesson), warnings: Object.freeze(warnings) };
}
