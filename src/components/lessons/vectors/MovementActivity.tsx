import { useEffect, useId, useReducer, useRef } from "react";
import { useCoordinateDrag } from "../../../hooks/useCoordinateDrag";
import { mathToSvg } from "../../../lib/math/coordinates";
import { displacementBetween } from "../../../lib/math/displacement";
import { createMovementState, movementReducer, MOVEMENT_BOUNDS, MOVEMENT_DESTINATION, MOVEMENT_STEP } from "../../../lib/activities/movement";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import type { ActivityFeedbackValue } from "../../learning/ActivityFeedback";
import PointMarker from "../../visualization/PointMarker";
import "./MovementActivity.css";

const COORDINATES = { originX: 300, originY: 180, scale: 55 };

/** One local mathematical position serves dragging, native keyboard controls,
 * validation and reset. The host keeps this activity mounted on workspace exit. */
export default function MovementActivity() {
  const id = `movement-${useId().replace(/:/g, "")}`;
  const [state, dispatch] = useReducer(movementReducer, undefined, createMovementState);
  const rootRef = useRef<HTMLDivElement>(null);
  const { handlers, dragging, cancel } = useCoordinateDrag({
    coordinates: COORDINATES,
    onChange: point => {
      const root = rootRef.current;
      if (root && !root.closest("[hidden]")) dispatch({ type: "move", point });
    },
  });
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
      primaryAction={{ label: "Check", onClick: () => { cancel(); dispatch({ type: "check" }); } }}
      controls={<>
      <button className="movement-reset" type="button" onClick={() => { cancel(); dispatch({ type: "reset" }); }}>Start over</button>
      <details className="movement-keyboard-controls">
        <summary>Keyboard controls</summary>
        <p id={`${id}-keyboard-help`}>Focus a movement control and use its arrow keys. The orange destination stays still.</p>
        <label htmlFor={`${id}-horizontal`}>Move the blue point left or right</label>
        <input id={`${id}-horizontal`} type="range" min={MOVEMENT_BOUNDS.xMin} max={MOVEMENT_BOUNDS.xMax} step={MOVEMENT_STEP} value={state.point.x}
          aria-valuetext={remaining.x === 0 ? "Horizontally aligned with the orange point" : `The orange point is to the ${remaining.x > 0 ? "right" : "left"}`}
          onChange={event => { cancel(); dispatch({ type: "component", axis: "x", value: Number(event.target.value) }); }} />
        <label htmlFor={`${id}-vertical`}>Move the blue point down or up</label>
        <input id={`${id}-vertical`} type="range" min={MOVEMENT_BOUNDS.yMin} max={MOVEMENT_BOUNDS.yMax} step={MOVEMENT_STEP} value={state.point.y}
          aria-valuetext={remaining.y === 0 ? "Vertically aligned with the orange point" : `The orange point is ${remaining.y > 0 ? "above" : "below"} you`}
          onChange={event => { cancel(); dispatch({ type: "component", axis: "y", value: Number(event.target.value) }); }} />
      </details>
      </>}>
      <noscript><p>Enable JavaScript to move the point and use Check.</p></noscript>
      <svg className={dragging ? "movement-field is-dragging" : "movement-field"} viewBox="0 0 600 360" preserveAspectRatio="xMidYMid meet"
        role="img" aria-label="A movable blue point and a stationary orange destination with an outer ring." aria-describedby={`${id}-keyboard-help`}
        {...handlers} onPointerDown={event => {
          if ((event.target as Element).closest?.("[data-movement-handle]")) handlers.onPointerDown(event);
        }}>
        <circle className="movement-destination-ring" cx={destination.u} cy={destination.v} r="21" />
        <PointMarker position={MOVEMENT_DESTINATION} coordinates={COORDINATES} color="horizontal" radius={14} outlined />
        <g data-movement-handle="true">
          <circle className="movement-hit" cx={point.u} cy={point.v} r="46" />
          <PointMarker position={state.point} coordinates={COORDINATES} radius={14} outlined />
        </g>
      </svg>
    </ExploreActivityLayout>
  </div>;
}
