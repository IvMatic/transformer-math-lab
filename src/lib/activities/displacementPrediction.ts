import { displacementBetween } from "../math/displacement";
import { MOVEMENT_INITIAL, MOVEMENT_DESTINATION } from "./movement";

// Lesson 01 Group A: authored endpoints, not SVG coordinates or independent vector state.
export const GROUP_A_START = MOVEMENT_INITIAL;
export const GROUP_A_END = MOVEMENT_DESTINATION;
export const GROUP_A_ORIGIN = Object.freeze({ x: 0, y: 0 });
export type PredictionDirection = "outward" | "return";
export type PredictionArrowId = "forward" | "reverse" | "origin";
export function displacementPredictionOptions() {
  return Object.freeze([
    Object.freeze({ id: "forward" as const, start: GROUP_A_START, end: GROUP_A_END }),
    Object.freeze({ id: "reverse" as const, start: GROUP_A_END, end: GROUP_A_START }),
    Object.freeze({ id: "origin" as const, start: GROUP_A_ORIGIN, end: GROUP_A_END }),
  ]);
}
export function evaluateDisplacementPrediction(direction: PredictionDirection, id: PredictionArrowId) {
  if (direction !== "outward" && direction !== "return") throw new RangeError("Unknown journey direction.");
  const arrow = displacementPredictionOptions().find(option => option.id === id);
  if (!arrow) throw new RangeError("Unknown arrow selection.");
  const start = direction === "outward" ? GROUP_A_START : GROUP_A_END;
  const end = direction === "outward" ? GROUP_A_END : GROUP_A_START;
  const correct = arrow.start.x === start.x && arrow.start.y === start.y && arrow.end.x === end.x && arrow.end.y === end.y;
  return Object.freeze({ arrow, vector: Object.freeze(displacementBetween(arrow.start, arrow.end)), correct });
}
export interface DisplacementPredictionState {
  readonly direction: PredictionDirection;
  readonly stage: "predict" | "animating" | "evaluated";
  readonly selection: PredictionArrowId | null;
  readonly submission: (ReturnType<typeof evaluateDisplacementPrediction> & { readonly id: number }) | null;
  readonly run: number;
  readonly attempt: number;
}
export function createDisplacementPrediction(direction: PredictionDirection = "outward"): DisplacementPredictionState {
  evaluateDisplacementPrediction(direction, "forward");
  return { direction, stage: "predict", selection: null, submission: null, run: 0, attempt: 0 };
}
export type PredictionCommand =
  | { readonly type: "choose"; readonly id: PredictionArrowId }
  | { readonly type: "finish"; readonly submissionId: number }
  | { readonly type: "check" | "retry" | "reset" };
export type PredictionAction = PredictionCommand & { readonly run: number; readonly stage: DisplacementPredictionState["stage"] };
/** Immutable submitted geometry is independent of playback. Generation and attempt
 * identities reject duplicate Check, stale completion and interrupted reset events. */
export function displacementPredictionReducer(state: DisplacementPredictionState, action: PredictionAction): DisplacementPredictionState {
  if (action.run !== state.run || action.stage !== state.stage) return state;
  if (action.type === "reset") return { ...createDisplacementPrediction(state.direction), run: state.run + 1 };
  if (action.type === "choose" && state.stage === "predict") {
    if (!displacementPredictionOptions().some(a => a.id === action.id)) return state;
    return { ...state, selection: action.id };
  }
  if (action.type === "check" && state.stage === "predict" && state.selection) {
    const id = state.attempt + 1;
    return { ...state, stage: "animating", attempt: id,
      submission: Object.freeze({ ...evaluateDisplacementPrediction(state.direction, state.selection), id }) };
  }
  if (action.type === "finish" && state.stage === "animating" && state.submission?.id === action.submissionId) return { ...state, stage: "evaluated" };
  if (action.type === "retry" && state.stage === "evaluated" && !state.submission?.correct) return { ...state, stage: "predict", submission: null };
  return state;
}
export function displacementPredictionFeedback(state: DisplacementPredictionState): string | null {
  if (state.stage !== "evaluated" || !state.submission) return null;
  if (state.submission.correct) return state.direction === "outward"
    ? "A → B starts at the initial position A and ends at the final position B."
    : "B → A reverses the displacement: the same length, in the opposite direction.";
  if (state.selection === "origin") return "O → B starts at the origin, not at this journey’s initial position. It represents a different displacement from A → B.";
  return state.direction === "outward" ? "B → A is the opposite displacement. This journey starts at A and ends at B."
    : "A → B repeats the outward journey. To return, the arrow must start at B and end at A.";
}
