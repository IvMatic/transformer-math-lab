import { useCallback, useLayoutEffect, useReducer, useRef, type ComponentProps, type ComponentType } from "react";
import LearningWorkspace from "../../learning/LearningWorkspace";
import {
  VECTOR_EXPLORE_ACTIVITIES, createVectorExploreState, vectorExploreProgress, vectorExploreReducer,
  type VectorExploreActivityCallbacks, type VectorExploreActivityId,
} from "../../../lib/activities/vectorExploreSequence";
import "./VectorExploreSequence.css";

type ActivityComponent = ComponentType<VectorExploreActivityCallbacks>;
export type VectorExploreActivities = Readonly<Partial<Record<VectorExploreActivityId, ActivityComponent>>> & {
  readonly movement: ActivityComponent;
};
interface Props extends Pick<ComponentProps<typeof LearningWorkspace>, "backLink"> {
  activities: VectorExploreActivities;
}

/** Lesson-local coordination. Only the active interface is mounted; the workspace
 * keeps it mounted on Close. Missing future interfaces never become learner screens.
 */
export default function VectorExploreSequence({ activities, backLink }: Props) {
  const [state, dispatch] = useReducer(vectorExploreReducer, undefined, createVectorExploreState);
  const rootRef = useRef<HTMLDivElement>(null);
  const previous = useRef({ index: state.activeIndex, run: state.run });
  const current = VECTOR_EXPLORE_ACTIVITIES[state.activeIndex];
  const complete = state.activeIndex === VECTOR_EXPLORE_ACTIVITIES.length;
  const Activity = current ? activities[current.id] : undefined;
  if (!complete && !Activity) throw new Error("The active vector activity must have an implementation.");
  const next = VECTOR_EXPLORE_ACTIVITIES[state.activeIndex + 1];
  const canContinue = state.readyToAdvance && (!next || !!activities[next.id]);
  const activityId = current?.id;
  const onCompletionChange = useCallback((completed: boolean) => {
    if (activityId) dispatch({ type: "completion", activityId, run: state.run, completed });
  }, [activityId, state.run]);
  function canInteract() {
    const root = rootRef.current;
    const dialog = root?.closest("dialog");
    return !!root && !root.closest("[hidden], [inert]") && !root.ownerDocument.hidden && (!dialog || dialog.open);
  }
  const onContinue = canContinue ? () => {
    if (activityId && canInteract()) dispatch({ type: "advance", activityId, run: state.run });
  } : undefined;

  useLayoutEffect(() => {
    const changed = previous.current.index !== state.activeIndex || previous.current.run !== state.run;
    previous.current = { index: state.activeIndex, run: state.run };
    if (changed && canInteract()) {
      // Reuse the workspace's existing heading focus target. The broad activity
      // wrapper needs neither programmatic focus nor its own tabindex.
      rootRef.current?.closest("dialog")?.querySelector<HTMLHeadingElement>(".learning-workspace-header h2")?.focus({ preventScroll: true });
    }
  }, [state.activeIndex, state.run]);

  return <LearningWorkspace backLink={backLink} exploreProgress={vectorExploreProgress(state)} explore={
    <div key={`${state.run}-${current?.id ?? "complete"}`} ref={rootRef} className="vector-explore-sequence"
      role="group" aria-label={complete ? "Explore complete" : current.title}>
      {complete ? <>
        <p role="status">Explore complete.</p>
        <button type="button" onClick={() => { if (canInteract()) dispatch({ type: "restart" }); }}>Restart lesson</button>
      </> : Activity && <Activity onCompletionChange={onCompletionChange} onContinue={onContinue} />}
    </div>
  } />;
}
