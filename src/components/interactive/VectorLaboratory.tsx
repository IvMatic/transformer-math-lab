import { useEffect, useId, useReducer, useRef, useState } from "react";
import katex from "katex";
import { STANDARD_BASIS, standardBasisComponents, vectorDirection, vectorMagnitude } from "../../lib/math/vectors";
import type { Vector2 } from "../../lib/math/vectors";
import {
  constrainLaboratoryVector, vectorLaboratoryReducer, VECTOR_LAB_LIMIT, VECTOR_LAB_STEP,
} from "../../lib/math/vectorLaboratory";
import {
  constrainDirectionVector, directionLaboratoryReducer, directionComponentLimit,
  degreesToRadians, radiansToDegrees, unitDirectionVector, type DirectionLaboratoryAction,
} from "../../lib/math/vectorDirectionLaboratory";
import { vectorMagnitudeGeometry } from "../../lib/math/vectorMagnitudeGeometry";
import { mathToSvg } from "../../lib/math/coordinates";
import { useCoordinateDrag } from "../../hooks/useCoordinateDrag";
import CartesianPlane from "../visualization/CartesianPlane";
import VectorArrow from "../visualization/VectorArrow";
import PointMarker from "../visualization/PointMarker";
import "./VectorLaboratory.css";

export interface VectorLaboratoryProps {
  /** Initial/reset vector: tenths in [-5,5]², or continuous radius <= 5 in direction mode. */
  initialVector?: Readonly<Vector2>;
  /** Initial display preferences; changing these controls does not alter the vector. */
  showProjections?: boolean;
  showDirection?: boolean;
  /** Guided modes focus on components, Euclidean magnitude or polar direction. */
  mode?: "explore" | "components" | "magnitude" | "direction";
  /** Squares: magnitude mode only. Circle: magnitude or direction mode. */
  showSquares?: boolean;
  showEqualMagnitudeCircle?: boolean;
  /** Initial basis-arrow preference in components mode. */
  showBasis?: boolean;
}

const INITIAL_VECTOR = { x: 3, y: 2 };
const COORDINATES = { originX: 170, originY: 170, scale: 25 };
// Radius <= sqrt(50) fits inside [-8,8]² for every allowed vector.
const MAGNITUDE_COORDINATES = { originX: 170, originY: 170, scale: 20 };

/** A target-free experiment; the existing scored DraggableVector stays separate. */
export default function VectorLaboratory({
  initialVector = INITIAL_VECTOR, showProjections = true, showDirection = true,
  mode = "explore", showBasis = false, showSquares = false, showEqualMagnitudeCircle = false,
}: VectorLaboratoryProps) {
  const componentsMode = mode === "components";
  const magnitudeMode = mode === "magnitude";
  const directionMode = mode === "direction";
  const coordinates = magnitudeMode ? MAGNITUDE_COORDINATES : COORDINATES;
  const Heading = componentsMode || magnitudeMode || directionMode ? "h3" : "h2";
  const id = `vector-laboratory-${useId().replace(/:/g, "")}`;
  const [vector, dispatch] = useReducer((state: Vector2, action: DirectionLaboratoryAction) => {
    if (directionMode) return directionLaboratoryReducer(state, action);
    if (action.type === "set" || action.type === "component" || action.type === "reset") {
      return vectorLaboratoryReducer(state, action);
    }
    return state;
  }, initialVector, directionMode ? constrainDirectionVector : constrainLaboratoryVector);
  const [projectionsVisible, setProjectionsVisible] = useState(showProjections);
  const [directionVisible, setDirectionVisible] = useState(showDirection);
  const [basisVisible, setBasisVisible] = useState(showBasis);
  const [squaresVisible, setSquaresVisible] = useState(showSquares);
  const [circleVisible, setCircleVisible] = useState(showEqualMagnitudeCircle);
  const rootRef = useRef<HTMLElement>(null);
  const { svgRef, dragging, handlers, cancel } = useCoordinateDrag({
    coordinates,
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
  const unit = directionMode ? unitDirectionVector(vector) : null;
  const displayComponent = (value: number) => directionMode ? value.toFixed(3) : String(value);
  const directionText = direction === null ? "Undefined (zero vector)" : `≈ ${radiansToDegrees(direction).toFixed(1)}°`;
  const origin = mathToSvg({ x: 0, y: 0 }, coordinates);
  const endpoint = mathToSvg(vector, coordinates);
  const displayLimited = direction !== null && (
    (vector.x !== 0 && endpoint.u === origin.u) || (vector.y !== 0 && endpoint.v === origin.v)
  );
  const resolutionNote = displayLimited
    ? "Nonzero vector: one or both components are below SVG coordinate precision. The diagram cannot show the full displacement; mathematical values and direction are unchanged."
    : "";
  // The angle arc is a visual annotation with a mathematical radius. Its points
  // use the same uniform transform; sweep=0 follows counterclockwise math angles.
  const radius = Math.min(1, magnitude / 2);
  const arcStart = mathToSvg({ x: radius, y: 0 }, coordinates);
  const arcEnd = direction === null ? null : mathToSvg({
    x: radius * Math.cos(direction), y: radius * Math.sin(direction),
  }, coordinates);
  const angleLabel = direction === null ? null : mathToSvg({
    x: (radius + 0.35) * Math.cos(direction / 2),
    y: (radius + 0.35) * Math.sin(direction / 2),
  }, coordinates);
  const decomposition = componentsMode ? katex.renderToString(
    String.raw`\mathbf{v}=(${components.horizontal.x})\mathbf{e}_1+(${components.vertical.y})\mathbf{e}_2=\begin{bmatrix}${vector.x}\\${vector.y}\end{bmatrix}`,
    { displayMode: true, throwOnError: true, output: "htmlAndMathml" }
  ) : null;

  const geometry = magnitudeMode ? vectorMagnitudeGeometry(vector) : null;
  const svgPoints = (points: readonly Vector2[]) => points.map((point) => {
    const { u, v } = mathToSvg(point, coordinates);
    return `${u},${v}`;
  }).join(" ");
  // State is in tenths, so its exact squared decimal values have at most two
  // decimal places. Formatting removes binary floating-point display artifacts.
  const squaredText = (value: number) => value.toFixed(2);
  const magnitudeEquation = geometry ? katex.renderToString(
    String.raw`\|\mathbf{v}\|_2=\sqrt{(${vector.x})^2+(${vector.y})^2}=\sqrt{${squaredText(geometry.squaredMagnitude)}}\approx ${magnitude.toFixed(3)}`,
    { displayMode: true, throwOnError: true, output: "htmlAndMathml" }
  ) : null;

  function reset() {
    cancel();
    dispatch({ type: "reset", initialVector });
  }

  return (
    <section className="vector-laboratory" ref={rootRef} aria-labelledby={`${id}-heading`}>
      <Heading id={`${id}-heading`}>{componentsMode ? "Explore vector components" : magnitudeMode ? "Explore vector magnitude" : directionMode ? "Explore vector direction" : "Vector laboratory"}</Heading>
      <p id={`${id}-instructions`}>Drag the endpoint or tap the plane. Use the sliders to change either component with a keyboard.</p>

      <div className="vector-laboratory-workspace">
        <svg
          ref={svgRef}
          viewBox="0 0 340 340"
          preserveAspectRatio="xMidYMid meet"
          className={`vector-laboratory-canvas${dragging ? " is-dragging" : ""}`}
          role="img"
          aria-label={componentsMode
            ? `Vector (${vector.x}, ${vector.y}) in the standard Cartesian basis. Horizontal component ${vector.x}, vertical component ${vector.y}.`
            : magnitudeMode ? `Vector (${vector.x}, ${vector.y}). Side lengths ${Math.abs(vector.x)} and ${Math.abs(vector.y)}. Euclidean magnitude approximately ${magnitude.toFixed(3)}.`
            : `Vector (${displayComponent(vector.x)}, ${displayComponent(vector.y)}). Magnitude approximately ${magnitude.toFixed(3)}. Direction ${directionText}. ${resolutionNote}`}
          aria-describedby={`${id}-instructions`}
          {...handlers}
        >
          <CartesianPlane
            domain={magnitudeMode ? { xMin: -8, xMax: 8, yMin: -8, yMax: 8 } : { xMin: -6, xMax: 6, yMin: -6, yMax: 6 }}
            gridInterval={magnitudeMode ? 2 : 1}
            coordinates={coordinates} showTicks={false} axisExtension={magnitudeMode ? 0 : 5} labelInset={1}
          />
          {geometry && squaresVisible && <g className="vector-laboratory-squares">
            {geometry.horizontalSquare && <polygon className="horizontal-square" points={svgPoints(geometry.horizontalSquare)} />}
            {geometry.verticalSquare && <polygon className="vertical-square" points={svgPoints(geometry.verticalSquare)} />}
          </g>}
          {(geometry || directionMode) && circleVisible && magnitude > 0 && <circle
            className="vector-laboratory-equal-magnitude" cx={origin.u} cy={origin.v} r={magnitude * coordinates.scale}
          />}
          {geometry?.triangle && projectionsVisible && <g className="vector-laboratory-triangle">
            <polygon points={svgPoints(geometry.triangle)} />
            <polyline points={svgPoints(geometry.rightAngle!)} />
          </g>}
          {geometry && projectionsVisible && <g className="vector-laboratory-side-labels">
            {geometry.xLength > 0 && <text x={mathToSvg(geometry.horizontalLabel, coordinates).u} y={mathToSvg(geometry.horizontalLabel, coordinates).v} textAnchor="middle">|x| = {geometry.xLength}</text>}
            {geometry.yLength > 0 && <text x={mathToSvg(geometry.verticalLabel, coordinates).u} y={mathToSvg(geometry.verticalLabel, coordinates).v} textAnchor={vector.x < 0 ? "end" : "start"}>|y| = {geometry.yLength}</text>}
          </g>}
          {projectionsVisible && <g className="vector-laboratory-projections">
            <line x1={origin.u} y1={origin.v} x2={endpoint.u} y2={origin.v} />
            <line x1={endpoint.u} y1={origin.v} x2={endpoint.u} y2={endpoint.v} strokeDasharray="5 4" />
          </g>}
          {componentsMode && basisVisible && <g className="vector-laboratory-basis">
            <VectorArrow start={{ x: 0, y: 0 }} vector={STANDARD_BASIS.e1} coordinates={coordinates} label="e₁" />
            <VectorArrow start={{ x: 0, y: 0 }} vector={STANDARD_BASIS.e2} coordinates={coordinates} label="e₂" />
          </g>}
          {!componentsMode && !magnitudeMode && (directionMode || directionVisible) && direction !== null && direction > 0 && arcEnd && angleLabel && <g className="vector-laboratory-direction">
            <path d={`M ${arcStart.u} ${arcStart.v} A ${radius * coordinates.scale} ${radius * coordinates.scale} 0 ${direction > Math.PI ? 1 : 0} 0 ${arcEnd.u} ${arcEnd.v}`} />
            <text x={angleLabel.u} y={angleLabel.v} textAnchor="middle">θ</text>
          </g>}
          {direction !== null && <VectorArrow start={{ x: 0, y: 0 }} vector={vector} coordinates={coordinates} label="v" />}
          <circle className="vector-laboratory-hit-area" cx={endpoint.u} cy={endpoint.v} r="12" />
          <PointMarker position={vector} coordinates={coordinates} radius={6} outlined label={direction === null ? "v = 0" : undefined} />
        </svg>

        <div className="vector-laboratory-controls">
          {(["x", "y"] as const).map((axis) => <label key={axis}>
            <span>{axis === "x" ? "Horizontal" : "Vertical"} component ({axis}): <strong>{displayComponent(vector[axis])}</strong></span>
            <input
              type="range"
              min={directionMode ? -directionComponentLimit(vector[axis === "x" ? "y" : "x"]) : -VECTOR_LAB_LIMIT}
              max={directionMode ? directionComponentLimit(vector[axis === "x" ? "y" : "x"]) : VECTOR_LAB_LIMIT}
              step={directionMode ? "any" : VECTOR_LAB_STEP}
              value={vector[axis]}
              onChange={(event) => {
                cancel();
                dispatch({ type: "component", axis, value: Number(event.target.value) });
              }}
            />
          </label>)}
          {directionMode && <>
            <label>
              <span>Magnitude (r): <strong>≈ {magnitude.toFixed(3)}</strong></span>
              <input type="range" min="0" max={VECTOR_LAB_LIMIT} step="any" value={Math.min(VECTOR_LAB_LIMIT, magnitude)}
                onChange={(event) => { cancel(); dispatch({ type: "magnitude", radius: Number(event.target.value) }); }} />
            </label>
            <label>
              <span>Rotation (degrees): <strong>{direction === null ? "Unavailable at zero" : `≈ ${radiansToDegrees(direction).toFixed(1)}°`}</strong></span>
              <input type="range" min="0" max="360" step="any" value={direction === null ? 0 : radiansToDegrees(direction)}
                disabled={direction === null}
                onChange={(event) => { cancel(); dispatch({ type: "rotate", radians: degreesToRadians(Number(event.target.value)) }); }} />
            </label>
            <div className="vector-laboratory-cardinals" role="group" aria-label="Cardinal directions">
              {[0, 90, 180, 270].map((degrees) => <button key={degrees} type="button" disabled={direction === null}
                onClick={() => { cancel(); dispatch({ type: "rotate", radians: degreesToRadians(degrees) }); }}
              >{degrees}°</button>)}
            </div>
            <button type="button" onClick={() => { cancel(); dispatch({ type: "reverse" }); }}>Reverse vector</button>
          </>}
          {!magnitudeMode && <label className="vector-laboratory-toggle">
            <input type="checkbox" checked={projectionsVisible} onChange={(event) => setProjectionsVisible(event.target.checked)} />
            Show component projections
          </label>}
          {!componentsMode && !magnitudeMode && !directionMode && <label className="vector-laboratory-toggle">
            <input type="checkbox" checked={directionVisible} onChange={(event) => setDirectionVisible(event.target.checked)} />
            Show direction angle
          </label>}
          {componentsMode && <label className="vector-laboratory-toggle">
            <input type="checkbox" checked={basisVisible} onChange={(event) => setBasisVisible(event.target.checked)} />
            Show standard basis vectors
          </label>}
          {(magnitudeMode || directionMode) && <>
            {magnitudeMode && <label className="vector-laboratory-toggle">
              <input type="checkbox" checked={squaresVisible} onChange={(event) => setSquaresVisible(event.target.checked)} />
              Show component-side squares
            </label>}
            <label className="vector-laboratory-toggle">
              <input type="checkbox" checked={circleVisible} onChange={(event) => setCircleVisible(event.target.checked)} />
              Show equal-magnitude circle
            </label>
          </>}
          <button type="button" onClick={reset}>Reset vector</button>
        </div>
      </div>

      <div className="vector-laboratory-results" aria-live={dragging ? "off" : "polite"} aria-atomic="true">
        <p className="vector-laboratory-notation"><strong>v</strong> = ({displayComponent(vector.x)}, {displayComponent(vector.y)}){directionMode && " (components rounded)"}</p>
        {componentsMode ? <>
          <p>Horizontal component vector: x e₁ = ({components.horizontal.x}, 0)</p>
          <p>Vertical component vector: y e₂ = (0, {components.vertical.y})</p>
          <div className="vector-laboratory-decomposition" dangerouslySetInnerHTML={{ __html: decomposition! }} />
        </> : geometry ? <>
          <p>Side lengths: |x| = {geometry.xLength}, |y| = {geometry.yLength}</p>
          <p>Squared components: x² = {squaredText(geometry.xSquared)}, y² = {squaredText(geometry.ySquared)}</p>
          <div className="vector-laboratory-decomposition vector-laboratory-magnitude-result" dangerouslySetInnerHTML={{ __html: magnitudeEquation! }} />
        </> : <>
          <p>Euclidean magnitude: <strong>‖v‖₂ ≈ {magnitude.toFixed(3)}</strong></p>
          <p className={directionMode ? "vector-laboratory-direction-result" : undefined}>Direction: <strong>θ {directionText}{directionMode && direction !== null && ` ≈ ${direction.toFixed(4)} rad`}</strong></p>
          {directionMode && <>
            <p>Polar reconstruction: x = r cos θ, y = r sin θ (θ in radians).</p>
            <p>{unit ? `Unit direction v / ‖v‖₂ ≈ (${unit.x.toFixed(4)}, ${unit.y.toFixed(4)})` : "Unit direction: undefined (zero vector)"}</p>
          </>}
        </>}
      </div>
      {displayLimited && <p className="vector-laboratory-note">{resolutionNote} Components: ({vector.x}, {vector.y}).</p>}
      <p className="vector-laboratory-note">{componentsMode
        ? "When component segments are shown, solid orange marks the horizontal component and dashed orange marks the vertical component, placed after the horizontal displacement. The optional dashed blue arrows show the fixed unit basis vectors e₁ and e₂."
        : magnitudeMode
          ? "Solid orange marks the horizontal leg; dashed orange marks the vertical leg. Side squares have areas x² and y²; the vertical square may overlap the triangle. The dashed teal circle shows equal magnitudes. Overlays fit the fixed, equally scaled window. Zero-area shapes are omitted; at zero, the equal-magnitude set is the origin. Decimal squares and radicals are exact for the 0.1-step model; ≈ marks magnitude rounded to three decimals."
        : directionMode
          ? "Direction runs counterclockwise from +x in [0, 2π). This mode uses continuous components without snapping, inside a radius-5 disk. Dragging beyond the disk projects onto its boundary. Each Cartesian slider keeps the other component fixed, so its available range varies. Rotation preserves length; magnitude preserves direction. At zero, direction is undefined and rotation is disabled; increasing magnitude starts along +x as a control convention. Readings are approximations: components and length to 3 decimals, degrees to 1, radians and unit components to 4. A rounded 360° or 6.2832 rad denotes an angle just below a full turn."
        : "Magnitude is √(x² + y²). Direction is measured counterclockwise from the positive x-axis. Magnitudes and angles are rounded to three decimals and one decimal respectively. The zero vector has no defined direction."}</p>
    </section>
  );
}
