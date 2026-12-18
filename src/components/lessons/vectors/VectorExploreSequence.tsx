import { useCallback, useLayoutEffect, useReducer, useRef, type ComponentProps, type ComponentType, type ReactNode } from "react";
import type { ExploreLessonSpec, ExploreStep } from "../../../lib/activities/exploreLessonSpec";
import LearningWorkspace from "../../learning/LearningWorkspace";
import ExploreCompletion from "../../learning/ExploreCompletion";
import {
  VECTOR_EXPLORE_ACTIVITIES, createVectorExploreState, vectorExploreProgress, vectorExploreReducer,
  type VectorExploreActivityCallbacks, type VectorExploreActivityId, type ExploreSequenceStep,
} from "../../../lib/activities/vectorExploreSequence";
import "./VectorExploreSequence.css";

type ActivityComponent = ComponentType<VectorExploreActivityCallbacks>;
export type VectorExploreActivities = Readonly<Partial<Record<VectorExploreActivityId, ActivityComponent>>> & { readonly movement: ActivityComponent };
type Props = Pick<ComponentProps<typeof LearningWorkspace>, "backLink" | "math" | "transformer"> & (
  | { activities: VectorExploreActivities; lesson?: never; renderActivity?: never }
  | { lesson: ExploreLessonSpec; renderActivity: (step: ExploreStep, callbacks: VectorExploreActivityCallbacks) => ReactNode; activities?: never }
);

/** Lesson-local sequence. Close preserves the current mounted activity/result.
 * Final explicit Continue shows Explore completion, never Math/Transformer completion. */
export default function VectorExploreSequence({ activities, lesson, renderActivity, backLink, math, transformer }: Props) {
  const steps: readonly ExploreSequenceStep[] = lesson?.steps ?? VECTOR_EXPLORE_ACTIVITIES;
  const [state, dispatch] = useReducer((current: ReturnType<typeof createVectorExploreState>, action: Parameters<typeof vectorExploreReducer>[1]) => vectorExploreReducer(current, action, steps), undefined, createVectorExploreState);
  const rootRef = useRef<HTMLDivElement>(null);
  const previous = useRef(state);
  const current = steps[state.activeIndex];
  const Activity = activities?.[current.id as VectorExploreActivityId];
  if (!Activity && !renderActivity) throw new Error("The active vector activity must have an implementation.");
  const next = steps[state.activeIndex + 1];
  const onCompletionChange = useCallback((completed: boolean) => {
    dispatch({ type: "completion", activityId: current.id, run: state.run, completed });
  }, [current.id, state.run]);
  function canInteract() {
    const root = rootRef.current, dialog = root?.closest("dialog");
    return !!root && !root.closest("[hidden], [inert]") && !root.ownerDocument.hidden && (!dialog || dialog.open);
  }
  const nextAvailable = next && next.implemented !== false && (!!renderActivity || !!activities?.[next.id as VectorExploreActivityId]);
  const onContinue = !state.finished && state.readyToAdvance && (nextAvailable || !next) ? () => {
    const committed = previous.current;
    if (!canInteract() || committed.finished !== state.finished || committed.activeIndex !== state.activeIndex || committed.run !== state.run || !committed.readyToAdvance) return;
    dispatch({ type: "advance", activityId: current.id, run: state.run });
  } : undefined;
  useLayoutEffect(() => {
    const changed = previous.current.activeIndex !== state.activeIndex || previous.current.run !== state.run || previous.current.finished !== state.finished;
    previous.current = state;
    if (changed && canInteract()) rootRef.current?.closest("dialog")?.querySelector<HTMLHeadingElement>(".learning-workspace-header h2")?.focus({ preventScroll: true });
  }, [state]);
  return <LearningWorkspace backLink={backLink} math={math} transformer={transformer} exploreProgress={vectorExploreProgress(state, steps)} explore={
    <div key={`${state.run}-${current.id}`} ref={rootRef} className="vector-explore-sequence" role="group" aria-label={current.title}>
      {state.finished ? <ExploreCompletion scope="explore" title={lesson?.title ?? "What Is a Vector?"} completed={steps.length} total={steps.length} actionLabel="Back to lesson"
        onContinue={() => { if (canInteract() && previous.current.finished) rootRef.current?.closest("dialog")?.close(); }} />
        : lesson && renderActivity ? renderActivity(lesson.steps[state.activeIndex], { onCompletionChange, onContinue })
        : Activity ? <Activity onCompletionChange={onCompletionChange} onContinue={onContinue} /> : null}
    </div>
  } />;
}
