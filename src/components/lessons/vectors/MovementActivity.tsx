import { useEffect, useId, useReducer, useRef } from "react";
import { useCoordinateDrag } from "../../../hooks/useCoordinateDrag";
import { useDirectionalKeyboard } from "../../../hooks/useDirectionalKeyboard";
import { mathToSvg } from "../../../lib/math/coordinates";
import { displacementBetween } from "../../../lib/math/displacement";
import { createMovementState, movementReducer, MOVEMENT_DESTINATION, MOVEMENT_STEP } from "../../../lib/activities/movement";
import type { Vector2 } from "../../../lib/math/vectors";
import type { VectorExploreActivityCallbacks } from "../../../lib/activities/vectorExploreSequence";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import type { ActivityFeedbackValue } from "../../learning/ActivityFeedback";
import PointMarker from "../../visualization/PointMarker";
import "./MovementActivity.css";

const COORDINATES = { originX: 300, originY: 180, scale: 55 };

/** One local mathematical position serves dragging, native keyboard controls,
 * validation and reset. The host keeps this activity mounted on workspace exit. */
export default function MovementActivity({ onCompletionChange, onContinue }: Partial<VectorExploreActivityCallbacks> = {}) {
  const id = `movement-${useId().replace(/:/g, "")}`;
  const [state, dispatch] = useReducer(movementReducer, undefined, createMovementState);
  useEffect(() => { onCompletionChange?.(state.feedback === true); }, [state.feedback, onCompletionChange]);
  const rootRef = useRef<HTMLDivElement>(null);
  const pointRef = useRef<SVGGElement>(null);
  const { svgRef, handlers, dragging, cancel } = useCoordinateDrag({
    coordinates: COORDINATES,
    onChange: point => {
      const root = rootRef.current;
      if (root && !root.closest("[hidden]")) dispatch({ type: "move", point });
    },
  });
  function moveBy(displacement: Readonly<Vector2>) {
    const root = rootRef.current;
    if (!root || root.closest("[hidden], [inert]")) return;
    const dialog = root.closest("dialog");
    if (dialog && !dialog.open) return;
    cancel();
    dispatch({ type: "translate", displacement });
  }
  useDirectionalKeyboard({ activityRef: rootRef, keyboardTargetRef: pointRef, onMove: moveBy, step: MOVEMENT_STEP });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const stopIfHidden = () => { if (root.closest("[hidden]")) cancel(); };
    const observer = new MutationObserver(stopIfHidden);
    for (let node: HTMLElement | null = root; node; node = node.parentElement) observer.observe(node, { attributes: true, attributeFilter: ["hidden"] });
    stopIfHidden();
    return () => observer.disconnect();
  }, [cancel]);

  const point = mathToSvg(state.point, COORDINATES);
  const destination = mathToSvg(MOVEMENT_DESTINATION, COORDINATES);
  const remaining = displacementBetween(state.point, MOVEMENT_DESTINATION);
  const feedback: ActivityFeedbackValue | null = state.feedback === null ? null : {
    status: state.feedback ? "correct" : "incorrect",
    message: state.feedback ? "You moved from one position to another." : "Move the blue point closer to the orange point.",
  };

  return <div className="movement-activity" ref={rootRef}>
    <ExploreActivityLayout instruction="Move the blue point to the orange point." feedback={feedback}
      primaryAction={state.feedback === true && onContinue
        ? { label: "Continue", onClick: () => { cancel(); onContinue(); } }
        : { label: "Check", onClick: () => { cancel(); dispatch({ type: "check" }); } }}
      controls={<button className="movement-reset" type="button" aria-label="Start over" onClick={() => { cancel(); dispatch({ type: "reset" }); }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
          <path d="M3 11a9 9 0 1 1 2.6 6.4M3 4v7h7" />
        </svg><span>Start over</span>
      </button>}>
      <p className="movement-help" id={`${id}-keyboard-help`}>Drag the point or use the arrow keys.</p>
      <p className="movement-sr-only" id={`${id}-destination-help`}>The orange destination is {remaining.x === 0 ? "horizontally aligned" : `to the ${remaining.x > 0 ? "right" : "left"}`} and {remaining.y === 0 ? "vertically aligned" : remaining.y > 0 ? "above" : "below"} the blue point.</p>
      <noscript><p>Enable JavaScript to move the point and use Check.</p></noscript>
      <svg ref={svgRef} className={dragging ? "movement-field is-dragging" : "movement-field"} viewBox="0 0 600 360" preserveAspectRatio="xMidYMid meet"
        role="group" aria-label="A movable blue point and a stationary orange destination with an outer ring." aria-describedby={`${id}-keyboard-help`}
        {...handlers} onPointerDown={event => {
          if ((event.target as Element).closest?.("[data-movement-handle]")) handlers.onPointerDown(event);
        }}>
        <circle className="movement-destination-ring" cx={destination.u} cy={destination.v} r="21" />
        <PointMarker position={MOVEMENT_DESTINATION} coordinates={COORDINATES} color="horizontal" radius={14} outlined />
        <g ref={pointRef} data-movement-handle="true" tabIndex={0} role="group" aria-label="Blue point"
          aria-describedby={`${id}-keyboard-help ${id}-destination-help`}>
          <circle className="movement-hit" cx={point.u} cy={point.v} r="46" />
          <PointMarker position={state.point} coordinates={COORDINATES} radius={14} outlined />
        </g>
      </svg>
    </ExploreActivityLayout>
  </div>;
}
