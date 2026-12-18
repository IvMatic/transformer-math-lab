import { useEffect, useId, useReducer, useRef } from "react";
import { useCoordinateDrag } from "../../../hooks/useCoordinateDrag";
import { useDirectionalKeyboard } from "../../../hooks/useDirectionalKeyboard";
import { mathToSvg } from "../../../lib/math/coordinates";
import { displacementBetween } from "../../../lib/math/displacement";
import { createMovementState, movementReducer, DEFAULT_MOVEMENT, MOVEMENT_STEP } from "../../../lib/activities/movement";
import { EXPLORE_LESSON_PRESETS } from "../../../lib/activities/exploreLessonPresets";
import { exploreExplanation } from "../../../lib/activities/exploreLessonTemplates";
import type { ExploreStep } from "../../../lib/activities/exploreLessonSpec";
import type { Vector2 } from "../../../lib/math/vectors";
import type { VectorExploreActivityCallbacks } from "../../../lib/activities/vectorExploreSequence";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import { ExploreResetButton } from "../../learning/ExploreInputs";
import type { ActivityFeedbackValue } from "../../learning/ActivityFeedback";
import PointMarker from "../../visualization/PointMarker";
import "./MovementActivity.css";

// Bounds [0,6] × [0,5] and this uniform transform leave room for every hit area.
const COORDINATES = EXPLORE_LESSON_PRESETS.movement.coordinates;

/** One local mathematical position serves dragging, native keyboard controls,
 * validation and reset. The host keeps this activity mounted on workspace exit. */
export default function MovementActivity({ onCompletionChange, onContinue, configuration }: Partial<VectorExploreActivityCallbacks> & { configuration?: Extract<ExploreStep, { type: "movement" }> } = {}) {
  const id = `movement-${useId().replace(/:/g, "")}`;
  const geometry = configuration ?? DEFAULT_MOVEMENT;
  const [state, dispatch] = useReducer((current: ReturnType<typeof createMovementState>, action: Parameters<typeof movementReducer>[1]) => movementReducer(current, action, geometry), geometry, createMovementState);
  useEffect(() => { onCompletionChange?.(state.feedback === true); }, [state.feedback, onCompletionChange]);
  const rootRef = useRef<HTMLDivElement>(null);
  const pointRef = useRef<SVGGElement>(null);
  const { svgRef, handlers, dragging, cancel } = useCoordinateDrag({
    coordinates: COORDINATES,
    onChange: point => {
      if (canInteract()) dispatch({ type: "move", point });
    },
  });
  function canInteract() {
    const root = rootRef.current, dialog = root?.closest("dialog");
    return !!root && root.isConnected && !root.ownerDocument.hidden && !root.closest("[hidden], [inert]") && (!dialog || dialog.open);
  }
  function moveBy(displacement: Readonly<Vector2>) {
    if (!canInteract()) return;
    cancel();
    dispatch({ type: "translate", displacement });
  }
  useDirectionalKeyboard({ activityRef: rootRef, keyboardTargetRef: pointRef, onMove: moveBy, step: MOVEMENT_STEP });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let disposed = false;
    const stopIfHidden = () => { if (!disposed && !canInteract()) cancel(); };
    const observer = new MutationObserver(stopIfHidden);
    for (let node: HTMLElement | null = root; node; node = node.parentElement) observer.observe(node, { attributes: true, attributeFilter: ["hidden", "inert", "open"] });
    stopIfHidden();
    root.ownerDocument.addEventListener("visibilitychange", stopIfHidden);
    return () => { disposed = true; observer.disconnect(); root.ownerDocument.removeEventListener("visibilitychange", stopIfHidden); };
  }, [cancel]);

  const point = mathToSvg(state.point, COORDINATES);
  const destination = mathToSvg(geometry.target, COORDINATES);
  const remaining = displacementBetween(state.point, geometry.target);
  const explanation = exploreExplanation({ type: "movement" });
  const feedback: ActivityFeedbackValue | null = state.feedback === null ? null : {
    status: state.feedback ? "correct" : "incorrect",
    message: state.feedback ? explanation.success! : explanation.retry!,
  };

  return <div className="movement-activity" ref={rootRef}>
    <ExploreActivityLayout instruction={configuration?.question ?? "Move the blue point to the destination."} feedback={feedback}
      hint={<span id={`${id}-keyboard-help`}>{configuration?.hint ?? "Drag the point or use the arrow keys."}</span>}
      primaryAction={state.feedback === true && onContinue
        ? { label: "Continue", onClick: () => { if (canInteract()) { cancel(); onContinue(); } } }
        : { label: "Check", disabled: !state.hasInput, onClick: () => { if (canInteract()) { cancel(); dispatch({ type: "check" }); } } }}
      controls={<ExploreResetButton className="movement-reset" onReset={() => { if (canInteract()) { cancel(); dispatch({ type: "reset" }); } }} />}>
      <p className="movement-sr-only" id={`${id}-destination-help`}>The orange destination is {remaining.x === 0 ? "horizontally aligned" : `to the ${remaining.x > 0 ? "right" : "left"}`} and {remaining.y === 0 ? "vertically aligned" : remaining.y > 0 ? "above" : "below"} the blue point.</p>
      <noscript><p>Enable JavaScript to move the point and use Check.</p></noscript>
      <svg ref={svgRef} className={dragging ? "movement-field is-dragging" : "movement-field"} viewBox="0 0 456 456" preserveAspectRatio="xMidYMid meet"
        role="group" aria-label="A movable blue point and a stationary orange destination with an outer ring." aria-describedby={`${id}-keyboard-help`}
        {...handlers} onPointerDown={event => {
          if ((event.target as Element).closest?.("[data-movement-handle]")) handlers.onPointerDown(event);
        }}>
        <circle className="movement-destination-ring" cx={destination.u} cy={destination.v} r="21" />
        <PointMarker position={geometry.target} coordinates={COORDINATES} color="horizontal" radius={14} outlined />
        <g ref={pointRef} data-movement-handle="true" tabIndex={0} role="group" aria-label="Blue point"
          aria-describedby={`${id}-keyboard-help ${id}-destination-help`}>
          <circle className="movement-hit" cx={point.u} cy={point.v} r="46" />
          <PointMarker position={state.point} coordinates={COORDINATES} radius={14} outlined />
        </g>
      </svg>
    </ExploreActivityLayout>
  </div>;
}
