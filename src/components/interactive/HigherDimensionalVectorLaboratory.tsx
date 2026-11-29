import { useId, useReducer } from "react";
import {
  createHigherDimensionalState, higherDimensionalReducer, coordinateProjection,
  VECTOR_DIMENSIONS, HIGHER_VECTOR_LIMIT, HIGHER_VECTOR_STEP,
} from "../../lib/math/higherDimensionalVectors";
import { mathToSvg } from "../../lib/math/coordinates";
import CartesianPlane from "../visualization/CartesianPlane";
import VectorArrow from "../visualization/VectorArrow";
import PointMarker from "../visualization/PointMarker";
import "./HigherDimensionalVectorLaboratory.css";

export interface HigherDimensionalVectorLaboratoryProps {
  /** 2, 3, 4 or 8 components; normalized to [-5,5] in tenths on initialization/reset. */
  initialComponents?: readonly number[];
}
const INITIAL_COMPONENTS = [3, 4];
const COORDINATES = { originX: 170, originY: 170, scale: 25 };
const SUBSCRIPTS = ["₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈"];

/** Sliders own interaction; the diagram is explicitly a coordinate projection.
 * No second vector state, cached norm or inactive components are retained.
 */
export default function HigherDimensionalVectorLaboratory({ initialComponents = INITIAL_COMPONENTS }: HigherDimensionalVectorLaboratoryProps) {
  const id = `higher-vector-${useId().replace(/:/g, "")}`;
  const [state, dispatch] = useReducer(higherDimensionalReducer, initialComponents, createHigherDimensionalState);
  const { components, indices } = state;
  const n = components.length;
  const [i, j] = indices;
  const result = coordinateProjection(components, indices);
  const zeroProjection = result.projection.x === 0 && result.projection.y === 0;
  const barHeight = n * 36 + 40;
  const zero = mathToSvg({ x: 0, y: 0 }, COORDINATES).u;

  return <section className="higher-vector-laboratory" aria-labelledby={`${id}-heading`}>
    <h3 id={`${id}-heading`}>Explore higher-dimensional vectors</h3>
    <p>Change the dimension and edit signed components. The bars show all active components; the plane shows only the selected two.</p>
    <div className="higher-vector-setup">
      <label>Dimension (n)
        <select value={n} onChange={(event) => dispatch({ type: "dimension", dimension: Number(event.target.value) })}>
          {VECTOR_DIMENSIONS.map((dimension) => <option key={dimension} value={dimension}>{dimension}</option>)}
        </select>
      </label>
      <button type="button" onClick={() => dispatch({ type: "reset", initial: initialComponents })}>Reset vector</button>
    </div>
    <p className="higher-vector-note">Adding dimensions appends zeros. Removing dimensions discards their components; adding them again starts at zero. All calculations use only active components.</p>
    <div className="higher-vector-workspace">
      <div>
        <h4 id={`${id}-bars-heading`}>All {n} components</h4>
        <svg className="higher-vector-bars" viewBox={`0 0 340 ${barHeight}`} role="img" aria-labelledby={`${id}-bars-heading`} aria-describedby={`${id}-bars-description`}>
          <text x="45" y="14" textAnchor="middle">−5</text><text x={zero} y="14" textAnchor="middle">0</text><text x="295" y="14" textAnchor="middle">5</text>
          {components.map((value, k) => {
            const end = mathToSvg({ x: value, y: 0 }, COORDINATES).u;
            const y = k * 36 + 28;
            return <g key={k}>
              <text x="8" y={y + 15}>v{SUBSCRIPTS[k]}</text>
              {value !== 0 && <rect className="higher-vector-bar" x={Math.min(zero, end)} y={y} width={Math.abs(end - zero)} height="22" />}
              {value === 0 && <circle className="higher-vector-zero" cx={zero} cy={y + 11} r="3" />}
            </g>;
          })}
          <line className="higher-vector-baseline" x1={zero} y1="20" x2={zero} y2={barHeight - 12} />
        </svg>
        <p className="higher-vector-note" id={`${id}-bars-description`}>Zero is the vertical baseline. Positive components extend right; negative components extend left. Values: ({components.join(", ")}).</p>
      </div>
      <div className="higher-vector-components">
        {components.map((value, k) => <label key={k}>
          <span>Component v{SUBSCRIPTS[k]}: <strong>{value}</strong></span>
          <input type="range" min={-HIGHER_VECTOR_LIMIT} max={HIGHER_VECTOR_LIMIT} step={HIGHER_VECTOR_STEP} value={value}
            onChange={(event) => dispatch({ type: "component", index: k, value: Number(event.target.value) })} />
        </label>)}
      </div>
    </div>
    <div className="higher-vector-results" aria-live="polite" aria-atomic="true">
      <p><strong>v</strong> = ({components.join(", ")}) ∈ ℝ{superscript(n)}</p>
      <p>Squared contributions (vₖ²): ({result.contributions.map((value) => value.toFixed(2)).join(", ")})</p>
      <p>‖v‖₂ = √{result.squaredNorm.toFixed(2)} ≈ <strong>{result.norm.toFixed(3)}</strong></p>
    </div>
    <h4 id={`${id}-projection-heading`}>2D coordinate projection: π{SUBSCRIPTS[i]}{SUBSCRIPTS[j]}(v) = (v{SUBSCRIPTS[i]}, v{SUBSCRIPTS[j]})</h4>
    <div className="higher-vector-setup">
      {([0, 1] as const).map((axis) => <label key={axis}>{axis === 0 ? "Horizontal" : "Vertical"} coordinate
        <select value={indices[axis]} onChange={(event) => dispatch({ type: "projection", axis, index: Number(event.target.value) })}>
          {components.map((_, k) => <option key={k} value={k}>v{SUBSCRIPTS[k]} (coordinate {k + 1})</option>)}
        </select>
      </label>)}
    </div>
    <p className="higher-vector-note">Selecting the other axis swaps the two indices. {n === 2 ? "In dimension 2, the coordinate projection shows both components, possibly reordered." : "This diagram shows a coordinate projection into ℝ², not the complete higher-dimensional vector."}</p>
    <div className="higher-vector-workspace">
      <svg className="higher-vector-plane" viewBox="0 0 340 340" preserveAspectRatio="xMidYMid meet" role="img"
        aria-labelledby={`${id}-projection-heading`} aria-describedby={`${id}-projection-description`}>
        <CartesianPlane domain={{ xMin: -6, xMax: 6, yMin: -6, yMax: 6 }} coordinates={COORDINATES} showTicks={false} axisLabels={{ x: `v${SUBSCRIPTS[i]}`, y: `v${SUBSCRIPTS[j]}` }} labelInset={1} />
        {zeroProjection
          ? <PointMarker position={result.projection} coordinates={COORDINATES} radius={5} label="π(v) = 0" />
          : <VectorArrow start={{ x: 0, y: 0 }} vector={result.projection} coordinates={COORDINATES} label="π(v)" />}
      </svg>
      <div className="higher-vector-results" aria-live="polite" aria-atomic="true" id={`${id}-projection-description`}>
        <p>Projection: ({result.projection.x}, {result.projection.y})</p>
        <p>Projected magnitude: √{result.projectedSquaredNorm.toFixed(2)} ≈ <strong>{result.projectedNorm.toFixed(3)}</strong></p>
        <p>Original magnitude: ≈ <strong>{result.norm.toFixed(3)}</strong></p>
        <p>Sum of omitted squares: {result.omittedSquaredNorm.toFixed(2)}</p>
        <p>{result.preservesNorm ? "Equal magnitudes: every omitted component is zero." : "The projection has strictly smaller magnitude: at least one omitted component is nonzero."}</p>
      </div>
    </div>
    <p className="higher-vector-note">All component values use a 0.1-step model. Squared values and radical expressions are exact for those decimal components; ≈ marks norms rounded to three decimals. Rounded norms can look equal even when the exact inequality is strict.</p>
  </section>;
}

function superscript(n: number): string {
  return ({ 2: "²", 3: "³", 4: "⁴", 8: "⁸" } as Record<number, string>)[n];
}
