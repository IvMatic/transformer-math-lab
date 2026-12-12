export type VectorExploreActivityId = "movement" | "A1";
/** Two mounted activity owners deliver the first five of 13 planned experiences.
 * Later groups are not registered or exposed. Explanations are not assessments. */
export const VECTOR_EXPLORE_ACTIVITIES = [
  { id: "movement", title: "Movement", experienceCount: 1 },
  { id: "A1", title: "From movement to displacement", experienceCount: 4 },
] as const;
export interface VectorExploreActivityCallbacks {
  onCompletionChange: (completed: boolean, completedExperiences?: number) => void;
  onContinue?: () => void;
}
export interface VectorExploreState {
  readonly activeIndex: number;
  readonly readyToAdvance: boolean;
  readonly completedExperiences: number;
  readonly run: number;
}
export type VectorExploreAction =
  | { readonly type: "completion"; readonly activityId: VectorExploreActivityId; readonly run: number; readonly completed: boolean; readonly completedExperiences?: number }
  | { readonly type: "advance"; readonly activityId: VectorExploreActivityId; readonly run: number };
export function createVectorExploreState(): VectorExploreState {
  return { activeIndex: 0, readyToAdvance: false, completedExperiences: 0, run: 0 };
}
/** Sequence state only. The activity reports validated progress; frames never
 * advance the sequence. A1 reset retains Movement's completed prefix. */
export function vectorExploreReducer(state: VectorExploreState, action: VectorExploreAction): VectorExploreState {
  const activity = VECTOR_EXPLORE_ACTIVITIES[state.activeIndex];
  if (!activity || action.run !== state.run || action.activityId !== activity.id) return state;
  if (action.type === "completion") {
    const count = action.completedExperiences ?? (action.completed ? activity.experienceCount : 0);
    if (!Number.isInteger(count) || count < 0 || count > activity.experienceCount || action.completed !== (count === activity.experienceCount)) return state;
    return state.readyToAdvance === action.completed && state.completedExperiences === count ? state
      : { ...state, readyToAdvance: action.completed, completedExperiences: count };
  }
  return state.readyToAdvance && state.activeIndex === 0
    ? { ...state, activeIndex: 1, readyToAdvance: false, completedExperiences: 0 } : state;
}
export function vectorExploreProgress(state: VectorExploreState): { value: number; max: number } {
  return { value: (state.activeIndex === 1 ? 1 : 0) + state.completedExperiences, max: 13 };
}
