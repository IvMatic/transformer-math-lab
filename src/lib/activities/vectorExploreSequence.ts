/** Exactly eight lesson-local learning steps; completion is a result, not a ninth step. */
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
  | { readonly type: "completion"; readonly activityId: VectorExploreActivityId; readonly run: number; readonly completed: boolean }
  | { readonly type: "advance"; readonly activityId: VectorExploreActivityId; readonly run: number };
export function createVectorExploreState(): VectorExploreState {
  return { activeIndex: 0, readyToAdvance: false, run: 0, finished: false };
}
/** Progress is educational steps, including discoveries, not attempts or frames.
 * Activity mathematics and playback remain outside the coordinator. */
export function vectorExploreReducer(state: VectorExploreState, action: VectorExploreAction): VectorExploreState {
  const activity = VECTOR_EXPLORE_ACTIVITIES[state.activeIndex];
  if (state.finished || !activity?.implemented || action.run !== state.run || action.activityId !== activity.id) return state;
  if (action.type === "completion") return state.readyToAdvance === action.completed ? state : { ...state, readyToAdvance: action.completed };
  if (!state.readyToAdvance) return state;
  return VECTOR_EXPLORE_ACTIVITIES[state.activeIndex + 1]?.implemented
    ? { ...state, activeIndex: state.activeIndex + 1, readyToAdvance: false }
    : state.activeIndex === VECTOR_EXPLORE_ACTIVITIES.length - 1 ? { ...state, finished: true } : state;
}
export function vectorExploreProgress(state: VectorExploreState): { value: number; max: number } {
  return { value: state.activeIndex + (state.readyToAdvance ? 1 : 0), max: VECTOR_EXPLORE_ACTIVITIES.length };
}
