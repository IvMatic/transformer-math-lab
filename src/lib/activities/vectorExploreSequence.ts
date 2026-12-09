import { vectorDisplacementActivities, type VectorDisplacementActivity } from "./vectorDisplacement";

export type VectorExploreActivityId = "movement" | VectorDisplacementActivity["id"];

/** Fixed lesson order, independent of which activity interfaces are implemented. */
export const VECTOR_EXPLORE_ACTIVITIES: readonly { readonly id: VectorExploreActivityId; readonly title: string }[] = [
  { id: "movement", title: "Movement" },
  ...vectorDisplacementActivities.map(({ id, title }) => ({ id, title })),
];

/** Activities own validation and report the validity of their current submission.
 * Editing/reset reports false. Continue is supplied only when advancement is usable.
 */
export interface VectorExploreActivityCallbacks {
  onCompletionChange: (completed: boolean) => void;
  onContinue?: () => void;
}

export interface VectorExploreState {
  /** Index 5 is the final completion view, reached only by explicit advancement. */
  readonly activeIndex: number;
  readonly readyToAdvance: boolean;
  /** Restart identity: stale callbacks from a previous lesson run are ignored. */
  readonly run: number;
}
export type VectorExploreAction =
  | { readonly type: "completion"; readonly activityId: VectorExploreActivityId; readonly run: number; readonly completed: boolean }
  | { readonly type: "advance"; readonly activityId: VectorExploreActivityId; readonly run: number }
  | { readonly type: "restart" };

export function createVectorExploreState(): VectorExploreState {
  return { activeIndex: 0, readyToAdvance: false, run: 0 };
}

/** Sequence state only: never positions, answers, mathematical validation or storage.
 * Completion reports do not advance. Earlier activities form a completed prefix;
 * only the current activity's readiness can be invalidated by an edit/reset.
 */
export function vectorExploreReducer(state: VectorExploreState, action: VectorExploreAction): VectorExploreState {
  const count = VECTOR_EXPLORE_ACTIVITIES.length;
  if (action.type === "restart") {
    return state.activeIndex === count ? { ...createVectorExploreState(), run: state.run + 1 } : state;
  }
  if (action.run !== state.run || action.activityId !== VECTOR_EXPLORE_ACTIVITIES[state.activeIndex]?.id) return state;
  if (action.type === "completion") {
    return state.readyToAdvance === action.completed ? state : { ...state, readyToAdvance: action.completed };
  }
  return state.readyToAdvance ? { ...state, activeIndex: state.activeIndex + 1, readyToAdvance: false } : state;
}

export function vectorExploreProgress(state: VectorExploreState): { value: number; max: number } {
  return { value: state.activeIndex + (state.readyToAdvance ? 1 : 0), max: VECTOR_EXPLORE_ACTIVITIES.length };
}
