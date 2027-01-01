import { addVectors, type Vector2 } from "../math/vectors";
import { displacementBetween } from "../math/displacement";
import { GROUP_A_START, GROUP_A_END } from "./displacementPrediction";
import { displacementChoices, displacementDraftVector, displacementPrediction, initialDisplacementValues, type DisplacementActivityConfig, type DisplacementResult } from "./displacementActivity";

export const COMPONENT_VALUES = Object.freeze(Array.from({ length: 13 }, (_, i) => i - 6));
export const COMPONENT_START = GROUP_A_START;
export const COMPONENT_TARGET = GROUP_A_END;
export const SIGNED_VECTORS = Object.freeze([
  Object.freeze({ id: "left-four", vector: Object.freeze({ x: -4, y: 0 }) }),
  Object.freeze({ id: "right-four", vector: Object.freeze({ x: 4, y: 0 }) }),
  Object.freeze({ id: "down-four", vector: Object.freeze({ x: 0, y: -4 }) }),
  Object.freeze({ id: "left-two", vector: Object.freeze({ x: -2, y: 0 }) }),
] as const);
export const DESTINATION_START = Object.freeze({ x: -3, y: 3 });
export const REFERENCE_VECTOR = Object.freeze({ x: 3, y: -2 });
export const DESTINATIONS = Object.freeze([
  Object.freeze({ id: "correct", point: Object.freeze({ x: 0, y: 1 }) }),
  Object.freeze({ id: "too-far", point: Object.freeze({ x: 3, y: -1 }) }),
  Object.freeze({ id: "vertical-only", point: Object.freeze({ x: -3, y: 1 }) }),
  Object.freeze({ id: "horizontal-only", point: Object.freeze({ x: 0, y: 3 }) }),
] as const);
export type SignedId = typeof SIGNED_VECTORS[number]["id"];
export type DestinationId = typeof DESTINATIONS[number]["id"];
export type GroupBKind = "components" | "signed" | "destination";
export type GroupBDraft =
  | Readonly<{ kind: "components"; values: readonly [number | null, number | null]; active: 0 | 1 }>
  | Readonly<{ kind: "signed"; selected: readonly SignedId[] }>
  | Readonly<{ kind: "destination"; selected: DestinationId | null }>;
export type GroupBSubmission =
  | Readonly<{ kind: "components" | "destination"; correct: boolean; start: Readonly<Vector2>; vector: Readonly<Vector2>; end: Readonly<Vector2>; positions?: readonly DisplacementResult[] }>
  | Readonly<{ kind: "signed"; correct: boolean; selected: readonly SignedId[] }>;
export interface GroupBState {
  readonly draft: GroupBDraft;
  readonly stage: "predict" | "animating" | "evaluated";
  readonly submission: (GroupBSubmission & { readonly id: number }) | null;
  readonly run: number;
  readonly attempt: number;
}
export function createGroupBState(kind: GroupBKind, config?: DisplacementActivityConfig): GroupBState {
  if (config && kind !== "components") throw new RangeError("Displacement configuration requires component prediction.");
  const draft: GroupBDraft = kind === "components" ? { kind, values: config ? initialDisplacementValues(config) : [null, null], active: config?.components[0].kind === "fixed" ? 1 : 0 }
    : kind === "signed" ? { kind, selected: [] } : kind === "destination" ? { kind, selected: null }
    : (() => { throw new RangeError("Unknown Group B challenge."); })();
  return { draft, stage: "predict", submission: null, run: 0, attempt: 0 };
}
export function groupBReady(draft: GroupBDraft, config?: DisplacementActivityConfig): boolean {
  if (draft.kind === "components" && config) return displacementDraftVector(config, draft.values) !== null;
  return draft.kind === "components" ? draft.values.length === 2 && draft.values.every(v => v !== null && COMPONENT_VALUES.includes(v))
    : draft.kind === "signed" ? draft.selected.length > 0 && new Set(draft.selected).size === draft.selected.length && draft.selected.every(id => SIGNED_VECTORS.some(v => v.id === id))
    : draft.selected !== null && DESTINATIONS.some(d => d.id === draft.selected);
}
/** Exact finite integer arithmetic in the authored domain; no rounding or clamping.
 * Submission geometry is captured once, independently of animation and rendering. */
export function evaluateGroupB(draft: GroupBDraft, config?: DisplacementActivityConfig): GroupBSubmission {
  if (!groupBReady(draft, config)) throw new RangeError("Complete the prediction before checking.");
  if (draft.kind === "components" && config) {
    const prediction = displacementPrediction(config, draft.values)!;
    const { start, end } = prediction.positions[0];
    return Object.freeze({ kind: draft.kind, ...prediction, start, end,
      correct: prediction.positions.every(p => p.end.x === p.target.x && p.end.y === p.target.y) });
  }
  if (draft.kind === "signed") {
    if (new Set(draft.selected).size !== draft.selected.length || draft.selected.some(id => !SIGNED_VECTORS.some(v => v.id === id))) throw new RangeError("Invalid vector selection.");
    const expected = SIGNED_VECTORS.filter(v => v.vector.x < 0 && v.vector.y === 0).map(v => v.id);
    return Object.freeze({ kind: draft.kind, selected: Object.freeze([...draft.selected]), correct: draft.selected.length === expected.length && expected.every(id => draft.selected.includes(id)) });
  }
  const start = draft.kind === "components" ? COMPONENT_START : DESTINATION_START;
  const vector = draft.kind === "components" ? { x: draft.values[0]!, y: draft.values[1]! }
    : (() => { const destination = DESTINATIONS.find(d => d.id === draft.selected); if (!destination) throw new RangeError("Invalid destination."); return displacementBetween(start, destination.point); })();
  const end = addVectors(start, vector);
  const target = draft.kind === "components" ? COMPONENT_TARGET : addVectors(DESTINATION_START, REFERENCE_VECTOR);
  return Object.freeze({ kind: draft.kind, start, vector: Object.freeze(vector), end: Object.freeze(end), correct: end.x === target.x && end.y === target.y });
}
export type GroupBCommand =
  | Readonly<{ type: "component"; value: number }>
  | Readonly<{ type: "slot"; index: 0 | 1 }>
  | Readonly<{ type: "toggle"; id: SignedId }>
  | Readonly<{ type: "destination"; id: DestinationId }>
  | Readonly<{ type: "finish"; id: number }>
  | Readonly<{ type: "check" | "retry" | "reset" }>;
export type GroupBAction = GroupBCommand & { readonly run: number; readonly stage: GroupBState["stage"] };
export function groupBReducer(state: GroupBState, action: GroupBAction, config?: DisplacementActivityConfig): GroupBState {
  if (action.run !== state.run || action.stage !== state.stage) return state;
  if (action.type === "reset") return { ...createGroupBState(state.draft.kind, config), run: state.run + 1 };
  if (action.type === "finish") return state.stage === "animating" && state.submission?.id === action.id ? { ...state, stage: "evaluated" } : state;
  if (action.type === "retry") return state.stage === "evaluated" && !state.submission?.correct ? { ...state, stage: "predict", submission: null } : state;
  if (state.stage !== "predict") return state;
  const draft = state.draft;
  if (action.type === "component" && draft.kind === "components" && (config ? displacementChoices(config.components[draft.active]) : COMPONENT_VALUES).includes(action.value) && config?.components[draft.active].kind !== "fixed") {
    const values: [number | null, number | null] = [...draft.values]; values[draft.active] = action.value;
    return { ...state, draft: { ...draft, values, active: draft.active === 0 && values[1] === null ? 1 : draft.active } };
  }
  if (action.type === "slot" && draft.kind === "components" && (action.index === 0 || action.index === 1) && config?.components[action.index].kind !== "fixed") return { ...state, draft: { ...draft, active: action.index } };
  if (action.type === "toggle" && draft.kind === "signed" && SIGNED_VECTORS.some(v => v.id === action.id)) return { ...state, draft: { ...draft, selected: draft.selected.includes(action.id) ? draft.selected.filter(id => id !== action.id) : [...draft.selected, action.id] } };
  if (action.type === "destination" && draft.kind === "destination" && DESTINATIONS.some(v => v.id === action.id)) return { ...state, draft: { ...draft, selected: action.id } };
  if (action.type === "check" && groupBReady(draft, config)) {
    const id = state.attempt + 1;
    return { ...state, attempt: id, stage: "animating", submission: Object.freeze({ ...evaluateGroupB(draft, config), id }) };
  }
  return state;
}
export function groupBFeedback(state: GroupBState, config?: DisplacementActivityConfig): string | null {
  if (state.stage !== "evaluated" || !state.submission) return null;
  const s = state.submission;
  if (s.kind === "components" && config) {
    if (s.correct) return config.correctMessage;
    if (s.positions && s.positions.length > 1) return `Your prediction (${s.vector.x}, ${s.vector.y}) places the points at ${s.positions.map((p, i) => `${i + 1}: (${p.end.x}, ${p.end.y})`).join("; ")}. Compare these endpoints with their orange targets, then try again.`;
    return `Your prediction (${s.vector.x}, ${s.vector.y}) ends at (${s.end.x}, ${s.end.y}). Compare it with the orange target at (${config.pairs[0].target.x}, ${config.pairs[0].target.y}), then try again.`;
  }
  if (s.kind === "signed") return s.correct
    ? "Both (−4, 0) and (−2, 0) have a negative horizontal component and zero vertical component. They point left, but are not equal: their horizontal changes differ."
    : "Choose every vector with a negative first component and a zero second component. Distance is unrestricted.";
  if (s.kind === "components") return s.correct
    ? "Four units right and three units up give the change from A to B. The component guides describe coordinate differences, not a travelled path."
    : `Your change (${s.vector.x}, ${s.vector.y}) ends at (${s.end.x}, ${s.end.y}). Compare that position with B = (5, 4), then revise either component.`;
  return s.correct ? "From (−3, 3), the reference change (3, −2) ends at (0, 1). The same vector can start at different positions."
    : `Your selected destination requires the change (${s.vector.x}, ${s.vector.y}). The reference change is (3, −2). Compare them before trying again.`;
}
