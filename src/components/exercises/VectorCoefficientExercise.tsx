import { useId, useReducer, useState } from "react";
import katex from "katex";
import { COEFFICIENT_TARGET, createVectorCoefficientState, vectorCoefficientReducer } from "../../lib/exercises/vectorCoefficients";
import { CONSTRUCTION_LIMIT, parseConstructionComponent } from "../../lib/exercises/vectorConstructionChallenge";
import { mathToSvg } from "../../lib/math/coordinates";
import CartesianPlane from "../visualization/CartesianPlane";
import VectorArrow from "../visualization/VectorArrow";
import PointMarker from "../visualization/PointMarker";
import "./VectorCoefficientExercise.css";

const COORDINATES = { originX: 170, originY: 170, scale: 25 };
const ORIGIN = { x: 0, y: 0 };

export default function VectorCoefficientExercise() {
  const id = `vector-coefficients-${useId().replace(/:/g, "")}`;
  const [state, dispatch] = useReducer(vectorCoefficientReducer, undefined, createVectorCoefficientState);
  const [hintVisible, setHintVisible] = useState(false);
  const submitted = state.submission?.vector;
  const zero = submitted?.x === 0 && submitted.y === 0;
  const endpoint = submitted ? mathToSvg(submitted, COORDINATES) : null;
  const decomposition = state.submission?.correct && submitted ? katex.renderToString(
    String.raw`\mathbf{v}=(${submitted.x})\mathbf{e}_1+(${submitted.y})\mathbf{e}_2`,
    { throwOnError: true, output: "htmlAndMathml" },
  ) : null;

  return <section className="vector-coefficient-exercise" aria-labelledby={`${id}-heading`}>
    <h3 id={`${id}-heading`}>Complete the vector decomposition</h3>
    <p id={`${id}-instructions`}>Read the target vector in the standard Cartesian basis. Enter its two coefficients, then compare your construction.</p>
    <svg className="vector-coefficient-plane" viewBox="0 0 340 340" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label={submitted
        ? `Target v: (${COEFFICIENT_TARGET.x}, ${COEFFICIENT_TARGET.y}). Submitted u: (${submitted.x}, ${submitted.y}).`
        : "Target vector v points left and upward from the origin. Read its components using the equally scaled coordinate grid."}
      aria-describedby={`${id}-legend`}>
      <CartesianPlane domain={{ xMin: -6, xMax: 6, yMin: -6, yMax: 6 }} coordinates={COORDINATES} showTicks={false} labelInset={1} />
      <g className="vector-coefficient-target"><VectorArrow start={ORIGIN} vector={COEFFICIENT_TARGET} coordinates={COORDINATES} label="v" /></g>
      {submitted && <g className="vector-coefficient-submitted">
        {zero ? <PointMarker position={submitted} coordinates={COORDINATES} color="horizontal" radius={4} label="u = 0" />
          : <>
            <VectorArrow start={ORIGIN} vector={submitted} coordinates={COORDINATES} color="horizontal" />
            <text className="vector-coefficient-submitted-label" x={endpoint!.u} y={endpoint!.v + 20} textAnchor="middle">u</text>
          </>}
      </g>}
    </svg>
    <p className="vector-coefficient-legend" id={`${id}-legend`}>Solid blue v: target.{submitted && " Dashed orange u (a point at zero): your submitted construction."}</p>
    <form noValidate onSubmit={event => { event.preventDefault(); dispatch({ type: "check" }); }}>
      <fieldset>
        <legend>Complete v = a e₁ + b e₂ using integers from −5 to 5.</legend>
        <div className="vector-coefficient-equation">
          <strong>v</strong><span>=</span>
          {(["a", "b"] as const).map((coefficient, index) => {
            const invalid = state.submission !== null && parseConstructionComponent(state.inputs[coefficient]) === null;
            return <span className="vector-coefficient-term" key={coefficient}>
              {index === 1 && <span>+</span>}
              <input type="number" min={-CONSTRUCTION_LIMIT} max={CONSTRUCTION_LIMIT} step="1" value={state.inputs[coefficient]}
                aria-label={`Coefficient ${coefficient} of standard basis vector e${index === 0 ? "₁" : "₂"}`}
                aria-invalid={invalid} aria-describedby={invalid ? `${id}-feedback` : `${id}-instructions`}
                onChange={event => dispatch({ type: "input", coefficient, value: event.target.value })} />
              <strong>e<sub>{index + 1}</sub></strong>
            </span>;
          })}
        </div>
      </fieldset>
      <div className="vector-coefficient-actions">
        <button type="submit">Check answer</button>
        <button type="button" aria-expanded={hintVisible} aria-controls={`${id}-hint`} onClick={() => setHintVisible(visible => !visible)}>{hintVisible ? "Hide hint" : "Show hint"}</button>
        <button type="button" onClick={() => { dispatch({ type: "reset" }); setHintVisible(false); }}>Reset</button>
      </div>
    </form>
    <div id={`${id}-feedback`} className="vector-coefficient-feedback" role="status" aria-live="polite" aria-atomic="true">
      {state.submission && <p>{state.submission.feedback}</p>}
      {decomposition && <p className="vector-coefficient-completed" dangerouslySetInnerHTML={{ __html: decomposition }} />}
    </div>
    <div id={`${id}-hint`} hidden={!hintVisible}>
      {hintVisible && <p>The coefficient of e₁ gives signed horizontal displacement; the coefficient of e₂ gives signed vertical displacement. Count grid units from the origin.</p>}
    </div>
  </section>;
}
