import { z } from "astro/zod";

/** Version-one limits bound parsing and exhaustive numerical validation. */
export const EXPLORE_LESSON_LIMITS = Object.freeze({
  bytes: 64 * 1024,
  depth: 12,
  nodes: 5000,
  steps: 32,
  objectives: 32,
  text: 1000,
});

const id = z.string().min(1).max(80).regex(/^[a-z][a-z0-9]*(?:[-/][a-z0-9]+)*$/);
const text = z.string().max(EXPLORE_LESSON_LIMITS.text).refine(value => value.trim().length > 0, "Text must be nonempty.");
const point = z.object({ x: z.number().finite(), y: z.number().finite() }).strict();
const pair = z.object({ id, start: point, target: point }).strict();
const threePairs = z.tuple([pair, pair, pair]);
const component = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("editable") }).strict(),
  z.object({ kind: z.literal("fixed"), value: z.literal(0) }).strict(),
]);
const base = {
  id,
  title: text,
  objectiveIds: z.array(id).min(1).max(EXPLORE_LESSON_LIMITS.objectives),
  question: text,
};

const displacementExplanation = z.discriminatedUnion("template", [
  z.object({ template: z.enum(["horizontal-v1", "vertical-v1", "components-v1", "shared-displacement-v1"]) }).strict(),
  z.object({ template: z.literal("return-displacement-v1"), referenceStepId: id }).strict(),
]);

export const exploreStepSchema = z.discriminatedUnion("type", [
  z.object({
    ...base,
    type: z.literal("movement"),
    start: point,
    target: point,
    hint: text,
    visualization: z.literal("movement-v1"),
    explanation: z.object({ template: z.literal("movement-v1") }).strict(),
  }).strict(),
  z.object({
    ...base,
    type: z.literal("displacement-prediction"),
    pairs: z.union([z.tuple([pair]), threePairs]),
    answer: z.object({
      choices: z.literal("integers-minus3-plus3-v1"),
      components: z.tuple([component, component]),
      notation: z.enum(["pair", "column"]),
    }).strict(),
    hint: text,
    visualization: z.literal("displacement-v1"),
    explanation: displacementExplanation,
  }).strict(),
  z.object({
    ...base,
    type: z.literal("position-discovery"),
    start: point,
    target: point,
    visualization: z.literal("position-discovery-v1"),
    explanation: z.object({ template: z.literal("position-discovery-v1") }).strict(),
  }).strict(),
  z.object({
    ...base,
    type: z.literal("equivalent-discovery"),
    pairs: threePairs,
    visualization: z.literal("equivalent-discovery-v1"),
    explanation: z.object({ template: z.literal("equivalent-discovery-v1") }).strict(),
  }).strict(),
]);

const lessonFields = {
  id,
  revision: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  title: text,
  course: z.literal("linear-algebra"),
  chapter: z.literal("vectors"),
  workspace: z.literal("explore"),
  learningObjectives: z.array(z.object({ id, statement: text }).strict()).min(1).max(EXPLORE_LESSON_LIMITS.objectives),
};

/** Version one remains strict, including its original numerical preset. */
export const exploreLessonV1Schema = z.object({ ...lessonFields, schemaVersion: z.literal(1),
  steps: z.array(exploreStepSchema).min(1).max(EXPLORE_LESSON_LIMITS.steps),
}).strict();

const operand = z.object({ x: z.number().int().min(-3).max(3), y: z.number().int().min(-3).max(3) }).strict();
const choice = z.number().int().min(-6).max(6);
const sevenChoices = z.tuple([choice, choice, choice, choice, choice, choice, choice])
  .refine(values => new Set(values).size === 7, "Each editable component needs seven distinct choices.");
const additionComponent = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("editable"), choices: sevenChoices }).strict(),
  z.object({ kind: z.literal("fixed"), value: z.literal(0) }).strict(),
]);
const additionPredictionSchema = z.object({
  ...base, type: z.literal("vector-addition-prediction"), start: point,
  addends: z.tuple([operand, operand]),
  answer: z.object({ components: z.tuple([additionComponent, additionComponent]), notation: z.enum(["pair", "column"]) }).strict(),
  hint: text, visualization: z.literal("vector-addition-v1"),
  explanation: z.object({ template: z.enum(["addition-horizontal-v1", "addition-components-v1", "addition-cancellation-v1"]) }).strict(),
}).strict();
const additionDiscoverySchema = z.object({
  ...base, type: z.literal("vector-addition-discovery"), visualization: z.literal("vector-addition-v1"),
  explanation: z.discriminatedUnion("template", [
    z.object({ template: z.literal("addition-head-to-tail-v1"), referenceStepId: id }).strict(),
    z.object({ template: z.literal("addition-commutativity-cancellation-v1"), referenceStepId: id, cancellationStepId: id }).strict(),
  ]),
}).strict();
export const exploreStepV2Schema = z.union([exploreStepSchema, additionPredictionSchema, additionDiscoverySchema]);
export const exploreLessonV2Schema = z.object({ ...lessonFields, schemaVersion: z.literal(2),
  steps: z.array(exploreStepV2Schema).min(1).max(EXPLORE_LESSON_LIMITS.steps),
}).strict();
export const exploreLessonSchema = z.discriminatedUnion("schemaVersion", [exploreLessonV1Schema, exploreLessonV2Schema]);

type DeepReadonly<T> = T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> } : T;
export type ExploreLessonSpec = DeepReadonly<z.infer<typeof exploreLessonSchema>>;
export type ExploreLessonV1 = DeepReadonly<z.infer<typeof exploreLessonV1Schema>>;
export type ExploreLessonV2 = DeepReadonly<z.infer<typeof exploreLessonV2Schema>>;
export type ExploreStep = ExploreLessonSpec["steps"][number];
export type DisplacementStep = Extract<ExploreStep, { type: "displacement-prediction" }>;
export type AdditionPredictionStep = Extract<ExploreStep, { type: "vector-addition-prediction" }>;
export type AdditionDiscoveryStep = Extract<ExploreStep, { type: "vector-addition-discovery" }>;
