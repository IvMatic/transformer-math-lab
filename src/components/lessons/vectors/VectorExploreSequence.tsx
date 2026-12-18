import { useCallback, useLayoutEffect, useReducer, useRef, type ComponentProps, type ComponentType } from "react";
import LearningWorkspace from "../../learning/LearningWorkspace";
import ExploreCompletion from "../../learning/ExploreCompletion";
import {
  VECTOR_EXPLORE_ACTIVITIES, createVectorExploreState, vectorExploreProgress, vectorExploreReducer,
  type VectorExploreActivityCallbacks, type VectorExploreActivityId,
} from "../../../lib/activities/vectorExploreSequence";
import "./VectorExploreSequence.css";

type ActivityComponent = ComponentType<VectorExploreActivityCallbacks>;
export type VectorExploreActivities = Readonly<Partial<Record<VectorExploreActivityId, ActivityComponent>>> & { readonly movement: ActivityComponent };
interface Props extends Pick<ComponentProps<typeof LearningWorkspace>, "backLink" | "math" | "transformer"> { activities: VectorExploreActivities }

/** Lesson-local sequence. Close preserves the current mounted activity/result.
 * Explicit Continue after discovery 2 shows Explore completion, never Math/Transformer completion. */
export default function VectorExploreSequence({ activities, backLink, math, transformer }: Props) {
  const [state, dispatch] = useReducer(vectorExploreReducer, undefined, createVectorExploreState);
  const rootRef = useRef<HTMLDivElement>(null);
  const previous = useRef(state);
  const current = VECTOR_EXPLORE_ACTIVITIES[state.activeIndex];
  const Activity = activities[current.id];
  if (!Activity) throw new Error("The active vector activity must have an implementation.");
  const next = VECTOR_EXPLORE_ACTIVITIES[state.activeIndex + 1];
  const onCompletionChange = useCallback((completed: boolean) => {
    dispatch({ type: "completion", activityId: current.id, run: state.run, completed });
  }, [current.id, state.run]);
  function canInteract() {
    const root = rootRef.current, dialog = root?.closest("dialog");
    return !!root && !root.closest("[hidden], [inert]") && !root.ownerDocument.hidden && (!dialog || dialog.open);
  }
  const onContinue = !state.finished && state.readyToAdvance && ((next?.implemented && !!activities[next.id]) || !next) ? () => {
    const committed = previous.current;
    if (!canInteract() || committed.finished !== state.finished || committed.activeIndex !== state.activeIndex || committed.run !== state.run || !committed.readyToAdvance) return;
    dispatch({ type: "advance", activityId: current.id, run: state.run });
  } : undefined;
  useLayoutEffect(() => {
    const changed = previous.current.activeIndex !== state.activeIndex || previous.current.run !== state.run || previous.current.finished !== state.finished;
    previous.current = state;
    if (changed && canInteract()) rootRef.current?.closest("dialog")?.querySelector<HTMLHeadingElement>(".learning-workspace-header h2")?.focus({ preventScroll: true });
  }, [state]);
  return <LearningWorkspace backLink={backLink} math={math} transformer={transformer} exploreProgress={vectorExploreProgress(state)} explore={
    <div key={`${state.run}-${current.id}`} ref={rootRef} className="vector-explore-sequence" role="group" aria-label={current.title}>
      {state.finished ? <ExploreCompletion scope="explore" title="What Is a Vector?" completed={VECTOR_EXPLORE_ACTIVITIES.length} total={VECTOR_EXPLORE_ACTIVITIES.length} actionLabel="Back to lesson"
        onContinue={() => { if (canInteract() && previous.current.finished) rootRef.current?.closest("dialog")?.close(); }} />
        : <Activity onCompletionChange={onCompletionChange} onContinue={onContinue} />}
    </div>
  } />;
}
