import { useEffect, useId, useReducer, useRef } from "react";
import { addVectors } from "../../lib/math/vectors";
import {
  DISPLACEMENT, INITIAL_DISPLACEMENT_START, DISPLACEMENT_START_MIN,
  DISPLACEMENT_START_MAX, displacementReducer,
} from "../../lib/math/displacement";
import { mathToSvg } from "../../lib/math/coordinates";
import { useCoordinateDrag } from "../../hooks/useCoordinateDrag";
import CartesianPlane from "../visualization/CartesianPlane";
import VectorArrow from "../visualization/VectorArrow";
import PointMarker from "../visualization/PointMarker";
import "./DisplacementExplorer.css";

const COORDINATES = { originX: 200, originY: 200, scale: 30 };

export default function DisplacementExplorer() {
  const id = `displacement-${useId().replace(/:/g, "")}`;
  const [start, dispatch] = useReducer(displacementReducer, INITIAL_DISPLACEMENT_START);
  const rootRef = useRef<HTMLElement>(null);
  const end = addVectors(start, DISPLACEMENT);
  const startSvg = mathToSvg(start, COORDINATES);
  const { dragging, handlers, cancel } = useCoordinateDrag({
    coordinates: COORDINATES,
    onChange: (point) => dispatch({ type: "set", start: point }),
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // LessonNavigation preserves mounted islands with hidden attributes. End only
    // the active gesture when hidden; preserve P so returning resumes the experiment.
    const stopIfHidden = () => { if (root.closest("[hidden]")) cancel(); };
    const observer = new MutationObserver(stopIfHidden);
    for (let element: HTMLElement | null = root; element; element = element.parentElement) {
      observer.observe(element, { attributes: true, attributeFilter: ["hidden"] });
    }
    stopIfHidden();
    return () => observer.disconnect();
  }, [cancel]);

  function reset() {
    cancel();
    dispatch({ type: "reset" });
  }

  return (
    <section className="displacement-explorer" ref={rootRef} aria-labelledby={`${id}-heading`}>
      <h3 id={`${id}-heading`}>Translate the displacement</h3>
      <p id={`${id}-instructions`}>Drag P or tap a new starting position. The sliders provide a keyboard alternative.</p>
      <p className="displacement-legend">Dashed: reference from the origin. Solid: translated displacement from P to Q.</p>
      <svg
        viewBox="0 0 400 400"
        preserveAspectRatio="xMidYMid meet"
        className={dragging ? "displacement-canvas is-dragging" : "displacement-canvas"}
        role="img"
        aria-label={`Starting point P (${start.x}, ${start.y}); ending point Q (${end.x}, ${end.y}); displacement (3, 2). Dashed reference starts at the origin; solid arrow runs from P to Q.`}
        aria-describedby={`${id}-instructions`}
        {...handlers}
      >
        <CartesianPlane
          domain={{ xMin: -5, xMax: 5, yMin: -5, yMax: 5 }}
          coordinates={COORDINATES} showTicks={false}
        />
        <g className="displacement-reference">
          <VectorArrow start={{ x: 0, y: 0 }} vector={DISPLACEMENT} coordinates={COORDINATES} />
        </g>
        <g className="displacement-translated">
          <VectorArrow start={start} vector={DISPLACEMENT} coordinates={COORDINATES} />
        </g>
        <circle className="displacement-hit-area" cx={startSvg.u} cy={startSvg.v} r="12" />
        <PointMarker position={start} coordinates={COORDINATES} radius={5} label="P" outlined />
        <PointMarker position={end} coordinates={COORDINATES} radius={3} label="Q" outlined />
      </svg>

      <div className="displacement-controls">
        {(["x", "y"] as const).map((axis) => <label key={axis}>
          <span>Starting {axis === "x" ? "horizontal" : "vertical"} coordinate ({axis}): <strong>{start[axis]}</strong></span>
          <input
            type="range" min={DISPLACEMENT_START_MIN} max={DISPLACEMENT_START_MAX} step="1"
            value={start[axis]}
            onChange={(event) => {
              cancel();
              dispatch({ type: "component", axis, value: Number(event.target.value) });
            }}
          />
        </label>)}
      </div>
      <div className="displacement-result" aria-live="polite" aria-atomic="true">
        <p>P = ({start.x}, {start.y})</p>
        <p>Q = ({end.x}, {end.y})</p>
        <p><strong>Q − P = ({end.x - start.x}, {end.y - start.y})</strong></p>
        {start.x === 0 && start.y === 0 && <p>The translated arrow coincides with the reference at this position.</p>}
      </div>
      <button type="button" onClick={reset}>Reset position</button>
    </section>
  );
}
