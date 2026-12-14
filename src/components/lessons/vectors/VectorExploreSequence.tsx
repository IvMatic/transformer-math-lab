import { useCallback, useLayoutEffect, useReducer, useRef, type ComponentProps, type ComponentType } from "react";
import LearningWorkspace from "../../learning/LearningWorkspace";
import {
  VECTOR_EXPLORE_ACTIVITIES, createVectorExploreState, vectorExploreProgress, vectorExploreReducer,
  type VectorExploreActivityCallbacks, type VectorExploreActivityId,
} from "../../../lib/activities/vectorExploreSequence";
import "./VectorExploreSequence.css";

type ActivityComponent = ComponentType<VectorExploreActivityCallbacks>;
export type VectorExploreActivities = Readonly<Partial<Record<VectorExploreActivityId, ActivityComponent>>> & { readonly movement: ActivityComponent };
interface Props extends Pick<ComponentProps<typeof LearningWorkspace>, "backLink"> { activities: VectorExploreActivities }

/** Group A coordination. Close retains the mounted activity. After the concept,
 * Continue returns to the lesson through the native dialog's existing close path;
 * it neither invents Group 2 nor marks the entire lesson complete. */
export default function VectorExploreSequence({ activities, backLink }: Props) {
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
  const onContinue = state.readyToAdvance && ((next?.implemented && !!activities[next.id]) || current.id === "displacement-discovery") ? () => {
    const committed = previous.current;
    if (!canInteract() || committed.activeIndex !== state.activeIndex || committed.run !== state.run || !committed.readyToAdvance) return;
    if (next?.implemented && activities[next.id]) dispatch({ type: "advance", activityId: current.id, run: state.run });
    else rootRef.current?.closest("dialog")?.close();
  } : undefined;
  useLayoutEffect(() => {
    const changed = previous.current.activeIndex !== state.activeIndex || previous.current.run !== state.run;
    previous.current = state;
    if (changed && canInteract()) rootRef.current?.closest("dialog")?.querySelector<HTMLHeadingElement>(".learning-workspace-header h2")?.focus({ preventScroll: true });
  }, [state]);
  return <LearningWorkspace backLink={backLink} exploreProgress={vectorExploreProgress(state)} explore={
    <div key={`${state.run}-${current.id}`} ref={rootRef} className="vector-explore-sequence" role="group" aria-label={current.title}>
      <Activity onCompletionChange={onCompletionChange} onContinue={onContinue} />
    </div>
  } />;
}
