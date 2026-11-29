import { useEffect, useId, useReducer, useRef, useState } from "react";
import { useCoordinateDrag } from "../../hooks/useCoordinateDrag";
import { mathToSvg } from "../../lib/math/coordinates";
import {
  CONSTRUCTION_LIMIT, createConstructionChallengeState, constructionChallengeReducer, parseConstructionComponent,
} from "../../lib/exercises/vectorConstructionChallenge";
import CartesianPlane from "../visualization/CartesianPlane";
import VectorArrow from "../visualization/VectorArrow";
import PointMarker from "../visualization/PointMarker";
import "./VectorConstructionChallenge.css";

const COORDINATES = { originX: 170, originY: 170, scale: 25 };

/** A single authored challenge, not an alternate vector laboratory or activity framework. */
export default function VectorConstructionChallenge() {
  const id = `construction-challenge-${useId().replace(/:/g, "")}`;
  const [state, dispatch] = useReducer(constructionChallengeReducer, undefined, createConstructionChallengeState);
  const [hintVisible, setHintVisible] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const { handlers, dragging, cancel } = useCoordinateDrag({
    coordinates: COORDINATES,
    onChange: vector => dispatch({ type: "drag", vector }),
  });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const stopIfHidden = () => { if (root.closest("[hidden]")) cancel(); };
    const observer = new MutationObserver(stopIfHidden);
    for (let node: HTMLElement | null = root; node; node = node.parentElement) {
      observer.observe(node, { attributes: true, attributeFilter: ["hidden"] });
    }
    stopIfHidden();
    return () => observer.disconnect();
  }, [cancel]);
  const endpoint = mathToSvg(state.vector, COORDINATES);
  const zero = state.vector.x === 0 && state.vector.y === 0;

  return <section className="vector-construction-challenge" ref={rootRef} aria-labelledby={`${id}-heading`}>
    <h3 id={`${id}-heading`}>Construct (3, 2)</h3>
    <p id={`${id}-instructions`}>Drag the endpoint or enter integer components from −5 to 5. Check your construction when ready.</p>
    <svg className={dragging ? "construction-challenge-plane is-dragging" : "construction-challenge-plane"}
      viewBox="0 0 340 340" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label={`Your vector: (${state.vector.x}, ${state.vector.y}).`}
      aria-describedby={`${id}-instructions`} {...handlers}>
      <CartesianPlane domain={{ xMin: -6, xMax: 6, yMin: -6, yMax: 6 }} coordinates={COORDINATES} showTicks={false} labelInset={1} />
      {!zero && <VectorArrow start={{ x: 0, y: 0 }} vector={state.vector} coordinates={COORDINATES} />}
      <circle className="construction-challenge-hit" cx={endpoint.u} cy={endpoint.v} r="16" />
      <PointMarker position={state.vector} coordinates={COORDINATES} radius={6} outlined label={zero ? "v = 0" : undefined} />
    </svg>
    <p className="construction-challenge-reading">Your vector: <strong>v = ({state.vector.x}, {state.vector.y})</strong></p>
    <form noValidate onSubmit={event => { event.preventDefault(); cancel(); dispatch({ type: "check" }); }}>
      <div className="construction-challenge-inputs">
        {(["x", "y"] as const).map(axis => {
          const invalid = parseConstructionComponent(state.inputs[axis]) === null;
          return <div key={axis}>
            <label htmlFor={`${id}-${axis}`}>{axis === "x" ? "Horizontal" : "Vertical"} component ({axis})</label>
            <input id={`${id}-${axis}`} type="number" min={-CONSTRUCTION_LIMIT} max={CONSTRUCTION_LIMIT} step="1"
              value={state.inputs[axis]} aria-invalid={invalid} aria-describedby={invalid ? `${id}-${axis}-error` : undefined}
              onChange={event => { cancel(); dispatch({ type: "input", axis, value: event.target.value }); }} />
            {invalid && <p id={`${id}-${axis}-error`} className="construction-challenge-error">Enter an integer from −5 to 5. The diagram keeps the last valid value.</p>}
          </div>;
        })}
      </div>
      <div className="construction-challenge-actions">
        <button type="submit">Check construction</button>
        <button type="button" aria-expanded={hintVisible} aria-controls={`${id}-hint`} onClick={() => setHintVisible(visible => !visible)}>{hintVisible ? "Hide hint" : "Show hint"}</button>
        <button type="button" onClick={() => { cancel(); dispatch({ type: "reset" }); setHintVisible(false); }}>Reset</button>
      </div>
    </form>
    <div className="construction-challenge-feedback" role="status" aria-live="polite" aria-atomic="true">
      {state.feedback && <p>{state.feedback.feedback}</p>}
    </div>
    <div id={`${id}-hint`} hidden={!hintVisible}>
      {hintVisible && <p>The first component measures horizontal displacement from the origin; the second measures vertical displacement. Check each axis separately.</p>}
    </div>
  </section>;
}
