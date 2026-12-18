/** Retained eight-step regression reference; active progression uses the validated document. */
export const VECTOR_EXPLORE_ACTIVITIES = [
  { id: "movement", title: "Movement", implemented: true },
  { id: "horizontal-displacement", title: "Horizontal displacement", implemented: true },
  { id: "vertical-displacement", title: "Vertical displacement", implemented: true },
  { id: "displacement-discovery", title: "A vector describes a displacement.", implemented: true },
  { id: "both-components", title: "Both components", implemented: true },
  { id: "reverse-displacement", title: "Reverse the displacement", implemented: true },
  { id: "multiple-point-displacement", title: "One vector, multiple points", implemented: true },
  { id: "component-discovery", title: "Two numbers. One vector.", implemented: true },
] as const;
export type VectorExploreActivityId = typeof VECTOR_EXPLORE_ACTIVITIES[number]["id"];
export interface VectorExploreActivityCallbacks {
  onCompletionChange: (completed: boolean) => void;
  onContinue?: () => void;
}
export interface VectorExploreState {
  readonly activeIndex: number;
  readonly readyToAdvance: boolean;
  readonly run: number;
  readonly finished: boolean;
}
export type VectorExploreAction =
  | { readonly type: "completion"; readonly activityId: string; readonly run: number; readonly completed: boolean }
  | { readonly type: "advance"; readonly activityId: string; readonly run: number };
export interface ExploreSequenceStep { readonly id: string; readonly title: string; readonly implemented?: boolean }
export function createVectorExploreState(): VectorExploreState {
  return { activeIndex: 0, readyToAdvance: false, run: 0, finished: false };
}
/** Progress is educational steps, including discoveries, not attempts or frames.
 * Activity mathematics and playback remain outside the coordinator. */
export function vectorExploreReducer(state: VectorExploreState, action: VectorExploreAction, steps: readonly ExploreSequenceStep[] = VECTOR_EXPLORE_ACTIVITIES): VectorExploreState {
  const activity = steps[state.activeIndex];
  if (state.finished || !activity || activity.implemented === false || action.run !== state.run || action.activityId !== activity.id) return state;
  if (action.type === "completion") return state.readyToAdvance === action.completed ? state : { ...state, readyToAdvance: action.completed };
  if (!state.readyToAdvance) return state;
  return steps[state.activeIndex + 1] && steps[state.activeIndex + 1].implemented !== false
    ? { ...state, activeIndex: state.activeIndex + 1, readyToAdvance: false }
    : state.activeIndex === steps.length - 1 ? { ...state, finished: true } : state;
}
export function vectorExploreProgress(state: VectorExploreState, steps: readonly ExploreSequenceStep[] = VECTOR_EXPLORE_ACTIVITIES): { value: number; max: number } {
  return { value: state.activeIndex + (state.readyToAdvance ? 1 : 0), max: steps.length };
}
