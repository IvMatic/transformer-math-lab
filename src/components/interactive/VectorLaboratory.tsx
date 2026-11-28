import { useEffect, useId, useReducer, useRef, useState } from "react";
import katex from "katex";
import { STANDARD_BASIS, standardBasisComponents, vectorDirection, vectorMagnitude } from "../../lib/math/vectors";
import type { Vector2 } from "../../lib/math/vectors";
import {
  constrainLaboratoryVector, vectorLaboratoryReducer, VECTOR_LAB_LIMIT, VECTOR_LAB_STEP,
} from "../../lib/math/vectorLaboratory";
import { mathToSvg } from "../../lib/math/coordinates";
import { useCoordinateDrag } from "../../hooks/useCoordinateDrag";
import CartesianPlane from "../visualization/CartesianPlane";
import VectorArrow from "../visualization/VectorArrow";
import PointMarker from "../visualization/PointMarker";
import "./VectorLaboratory.css";

export interface VectorLaboratoryProps {
  /** Initial/reset vector, normalized to [-5, 5] with 0.1 increments. */
  initialVector?: Readonly<Vector2>;
  /** Initial display preferences; changing these controls does not alter the vector. */
  showProjections?: boolean;
  showDirection?: boolean;
  /** Components mode hides magnitude/direction and exposes basis decomposition. */
  mode?: "explore" | "components";
  /** Initial basis-arrow preference in components mode. */
  showBasis?: boolean;
}

const INITIAL_VECTOR = { x: 3, y: 2 };
const COORDINATES = { originX: 170, originY: 170, scale: 25 };

/** A target-free experiment; the existing scored DraggableVector stays separate. */
export default function VectorLaboratory({
  initialVector = INITIAL_VECTOR, showProjections = true, showDirection = true,
  mode = "explore", showBasis = false,
}: VectorLaboratoryProps) {
  const componentsMode = mode === "components";
  const Heading = componentsMode ? "h3" : "h2";
  const id = `vector-laboratory-${useId().replace(/:/g, "")}`;
  const [vector, dispatch] = useReducer(vectorLaboratoryReducer, initialVector, constrainLaboratoryVector);
  const [projectionsVisible, setProjectionsVisible] = useState(showProjections);
  const [directionVisible, setDirectionVisible] = useState(showDirection);
  const [basisVisible, setBasisVisible] = useState(showBasis);
  const rootRef = useRef<HTMLElement>(null);
  const { dragging, handlers, cancel } = useCoordinateDrag({
    coordinates: COORDINATES,
    onChange: (point) => dispatch({ type: "set", vector: point }),
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const stopIfHidden = () => { if (root.closest("[hidden]")) cancel(); };
    const observer = new MutationObserver(stopIfHidden);
    for (let element: HTMLElement | null = root; element; element = element.parentElement) {
      observer.observe(element, { attributes: true, attributeFilter: ["hidden"] });
    }
    stopIfHidden();
    return () => observer.disconnect();
  }, [cancel]);

  const components = standardBasisComponents(vector);
  const magnitude = vectorMagnitude(vector);
  const direction = vectorDirection(vector);
  const directionText = direction === null ? "Undefined (zero vector)" : `≈ ${(direction * 180 / Math.PI).toFixed(1)}°`;
  const origin = mathToSvg({ x: 0, y: 0 }, COORDINATES);
  const endpoint = mathToSvg(vector, COORDINATES);
  // The angle arc is a visual annotation with a mathematical radius. Its points
  // use the same uniform transform; sweep=0 follows counterclockwise math angles.
  const radius = Math.min(1, magnitude / 2);
  const arcStart = mathToSvg({ x: radius, y: 0 }, COORDINATES);
  const arcEnd = direction === null ? null : mathToSvg({
    x: radius * Math.cos(direction), y: radius * Math.sin(direction),
  }, COORDINATES);
  const angleLabel = direction === null ? null : mathToSvg({
    x: (radius + 0.35) * Math.cos(direction / 2),
    y: (radius + 0.35) * Math.sin(direction / 2),
  }, COORDINATES);
  const decomposition = componentsMode ? katex.renderToString(
    String.raw`\mathbf{v}=(${components.horizontal.x})\mathbf{e}_1+(${components.vertical.y})\mathbf{e}_2=\begin{bmatrix}${vector.x}\\${vector.y}\end{bmatrix}`,
    { displayMode: true, throwOnError: true, output: "htmlAndMathml" }
  ) : null;

  function reset() {
    cancel();
    dispatch({ type: "reset", initialVector });
  }

  return (
    <section className="vector-laboratory" ref={rootRef} aria-labelledby={`${id}-heading`}>
      <Heading id={`${id}-heading`}>{componentsMode ? "Explore vector components" : "Vector laboratory"}</Heading>
      <p id={`${id}-instructions`}>Drag the endpoint or tap the plane. Use the sliders to change either component with a keyboard.</p>

      <div className="vector-laboratory-workspace">
        <svg
          viewBox="0 0 340 340"
          preserveAspectRatio="xMidYMid meet"
          className={`vector-laboratory-canvas${dragging ? " is-dragging" : ""}`}
          role="img"
          aria-label={componentsMode
            ? `Vector (${vector.x}, ${vector.y}) in the standard Cartesian basis. Horizontal component ${vector.x}, vertical component ${vector.y}.`
            : `Vector (${vector.x}, ${vector.y}). Magnitude approximately ${magnitude.toFixed(3)}. Direction ${directionText}.`}
          aria-describedby={`${id}-instructions`}
          {...handlers}
        >
          <CartesianPlane
            domain={{ xMin: -6, xMax: 6, yMin: -6, yMax: 6 }}
            coordinates={COORDINATES} showTicks={false} axisExtension={5} labelInset={1}
          />
          {projectionsVisible && <g className="vector-laboratory-projections">
            <line x1={origin.u} y1={origin.v} x2={endpoint.u} y2={origin.v} />
            <line x1={endpoint.u} y1={origin.v} x2={endpoint.u} y2={endpoint.v} strokeDasharray="5 4" />
          </g>}
          {componentsMode && basisVisible && <g className="vector-laboratory-basis">
            <VectorArrow start={{ x: 0, y: 0 }} vector={STANDARD_BASIS.e1} coordinates={COORDINATES} label="e₁" />
            <VectorArrow start={{ x: 0, y: 0 }} vector={STANDARD_BASIS.e2} coordinates={COORDINATES} label="e₂" />
          </g>}
          {!componentsMode && directionVisible && direction !== null && direction > 0 && arcEnd && angleLabel && <g className="vector-laboratory-direction">
            <path d={`M ${arcStart.u} ${arcStart.v} A ${radius * COORDINATES.scale} ${radius * COORDINATES.scale} 0 ${direction > Math.PI ? 1 : 0} 0 ${arcEnd.u} ${arcEnd.v}`} />
            <text x={angleLabel.u} y={angleLabel.v} textAnchor="middle">θ</text>
          </g>}
          {direction !== null && <VectorArrow start={{ x: 0, y: 0 }} vector={vector} coordinates={COORDINATES} label="v" />}
          <circle className="vector-laboratory-hit-area" cx={endpoint.u} cy={endpoint.v} r="12" />
          <PointMarker position={vector} coordinates={COORDINATES} radius={6} outlined label={direction === null ? "v = 0" : undefined} />
        </svg>

        <div className="vector-laboratory-controls">
          {(["x", "y"] as const).map((axis) => <label key={axis}>
            <span>{axis === "x" ? "Horizontal" : "Vertical"} component ({axis}): <strong>{vector[axis]}</strong></span>
            <input
              type="range" min={-VECTOR_LAB_LIMIT} max={VECTOR_LAB_LIMIT} step={VECTOR_LAB_STEP}
              value={vector[axis]}
              onChange={(event) => {
                cancel();
                dispatch({ type: "component", axis, value: Number(event.target.value) });
              }}
            />
          </label>)}
          <label className="vector-laboratory-toggle">
            <input type="checkbox" checked={projectionsVisible} onChange={(event) => setProjectionsVisible(event.target.checked)} />
            Show component projections
          </label>
          {!componentsMode && <label className="vector-laboratory-toggle">
            <input type="checkbox" checked={directionVisible} onChange={(event) => setDirectionVisible(event.target.checked)} />
            Show direction angle
          </label>}
          {componentsMode && <label className="vector-laboratory-toggle">
            <input type="checkbox" checked={basisVisible} onChange={(event) => setBasisVisible(event.target.checked)} />
            Show standard basis vectors
          </label>}
          <button type="button" onClick={reset}>Reset vector</button>
        </div>
      </div>

      <div className="vector-laboratory-results" aria-live="polite" aria-atomic="true">
        <p className="vector-laboratory-notation"><strong>v</strong> = ({vector.x}, {vector.y})</p>
        {componentsMode ? <>
          <p>Horizontal component vector: x e₁ = ({components.horizontal.x}, 0)</p>
          <p>Vertical component vector: y e₂ = (0, {components.vertical.y})</p>
          <div className="vector-laboratory-decomposition" dangerouslySetInnerHTML={{ __html: decomposition! }} />
        </> : <>
          <p>Euclidean magnitude: <strong>‖v‖₂ ≈ {magnitude.toFixed(3)}</strong></p>
          <p>Direction: <strong>θ {directionText}</strong></p>
        </>}
      </div>
      <p className="vector-laboratory-note">{componentsMode
        ? "When component segments are shown, solid orange marks the horizontal component and dashed orange marks the vertical component, placed after the horizontal displacement. The optional dashed blue arrows show the fixed unit basis vectors e₁ and e₂."
        : "Magnitude is √(x² + y²). Direction is measured counterclockwise from the positive x-axis. Magnitudes and angles are rounded to three decimals and one decimal respectively. The zero vector has no defined direction."}</p>
    </section>
  );
}
