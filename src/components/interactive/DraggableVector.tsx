
import { useRef, useState } from "react";

import type { PointerEvent } from "react";
import type { Vector2 } from "../../lib/math/vectors";
import { mathToSvg, svgToMath } from "../../lib/math/coordinates";

import {
  vectorMagnitude,
  snapToGrid,
  clampCoordinate,
  hasTargetMagnitude,
} from "../../lib/math/vectors";

import CartesianPlane from "../visualization/CartesianPlane";
import VectorArrow from "../visualization/VectorArrow";
import PointMarker from "../visualization/PointMarker";
import "./DraggableVector.css";

interface Props {
  targetMagnitude?: number;
}

const SIZE = 340;
const ORIGIN = SIZE / 2;
const SCALE = 25;
const LIMIT = 5;
const COORDINATES = { originX: ORIGIN, originY: ORIGIN, scale: SCALE };

const INITIAL_VECTOR: Vector2 = {
  x: 2,
  y: 1,
};

export default function DraggableVector({
  targetMagnitude = 5,
}: Props) {
  const [vector, setVector] = useState<Vector2>(
    INITIAL_VECTOR
  );

  const [dragging, setDragging] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const pointerRef = useRef<number | null>(null);

  const magnitude = vectorMagnitude(vector);

  const correct = hasTargetMagnitude(
    vector,
    targetMagnitude
  );

  const { u: endX, v: endY } = mathToSvg(vector, COORDINATES);
  const zeroVector = vector.x === 0 && vector.y === 0;

  function updateVector(x: number, y: number) {
    setVector({
      x: clampCoordinate(
        snapToGrid(x),
        -LIMIT,
        LIMIT
      ),
      y: clampCoordinate(
        snapToGrid(y),
        -LIMIT,
        LIMIT
      ),
    });
  }

  function updateFromPointer(
    event: PointerEvent<SVGSVGElement>
  ) {
    const svg = svgRef.current;

    if (!svg) return;

    const matrix = svg.getScreenCTM();

    if (!matrix) return;

    const point = svg.createSVGPoint();

    point.x = event.clientX;
    point.y = event.clientY;

    const localPoint = point.matrixTransform(
      matrix.inverse()
    );

    // The inverse screen matrix above converts browser client pixels to SVG
    // user coordinates; the shared transform then converts to mathematical units.
    const { x, y } = svgToMath({ u: localPoint.x, v: localPoint.y }, COORDINATES);

    updateVector(x, y);
  }

  function handlePointerDown(
    event: PointerEvent<SVGSVGElement>
  ) {
    if (pointerRef.current !== null) return;

    if (
      event.pointerType === "mouse" &&
      event.button !== 0
    ) {
      return;
    }

    pointerRef.current = event.pointerId;

    event.currentTarget.setPointerCapture(
      event.pointerId
    );

    setDragging(true);
    updateFromPointer(event);
  }

  function handlePointerMove(
    event: PointerEvent<SVGSVGElement>
  ) {
    if (pointerRef.current !== event.pointerId) {
      return;
    }

    updateFromPointer(event);
  }

  function stopDragging(
    event: PointerEvent<SVGSVGElement>
  ) {
    if (pointerRef.current !== event.pointerId) {
      return;
    }

    pointerRef.current = null;
    setDragging(false);

    if (
      event.currentTarget.hasPointerCapture(
        event.pointerId
      )
    ) {
      event.currentTarget.releasePointerCapture(
        event.pointerId
      );
    }
  }

  function reset() {
    setVector(INITIAL_VECTOR);
  }

  return (
    <section className="draggable-vector">
      <p className="dv-label">
        Geometric Challenge
      </p>

      <h3>
        Construct a vector of length {targetMagnitude}
      </h3>

      <p>
        Drag the endpoint or tap the coordinate grid.
        You can also use the sliders below.
      </p>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className={[
          "dv-canvas",
          dragging ? "dv-dragging" : "",
          correct ? "dv-solved" : "",
        ].join(" ")}
        role="img"
        aria-label={
          `Coordinate grid. Vector components ` +
          `${vector.x}, ${vector.y}.`
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        onLostPointerCapture={stopDragging}
      >
        <CartesianPlane
          domain={{ xMin: -6, xMax: 6, yMin: -6, yMax: 6 }}
          coordinates={COORDINATES}
          showTicks={false}
          axisExtension={5}
          labelInset={1}
        />

        {/* Target magnitude circle */}

        <circle
          cx={ORIGIN}
          cy={ORIGIN}
          r={targetMagnitude * SCALE}
          className="dv-target"
        />

        {/* Horizontal component */}

        <line
          x1={ORIGIN}
          y1={ORIGIN}
          x2={endX}
          y2={ORIGIN}
          className="dv-horizontal"
        />

        {/* Vertical component */}

        <line
          x1={endX}
          y1={ORIGIN}
          x2={endX}
          y2={endY}
          className="dv-vertical"
        />

        {/* Resulting vector */}

        {!zeroVector && <VectorArrow
          start={{ x: 0, y: 0 }}
          vector={vector}
          coordinates={COORDINATES}
          color="inherit"
          label={`(${vector.x}, ${vector.y})`}
        />}

        {/* Draggable endpoint */}

        <circle
          cx={endX}
          cy={endY}
          r="12"
          className="dv-handle-ring"
        />

        <PointMarker
          position={vector}
          coordinates={COORDINATES}
          color="inherit"
          radius={6}
          outlined
          label={zeroVector ? `(${vector.x}, ${vector.y})` : undefined}
        />

      </svg>

      <div className="dv-controls">
        <label>
          <span>
            Horizontal component: {vector.x}
          </span>

          <input
            type="range"
            min={-LIMIT}
            max={LIMIT}
            step="1"
            value={vector.x}
            onChange={(event) =>
              updateVector(
                Number(event.target.value),
                vector.y
              )
            }
          />
        </label>

        <label>
          <span>
            Vertical component: {vector.y}
          </span>

          <input
            type="range"
            min={-LIMIT}
            max={LIMIT}
            step="1"
            value={vector.y}
            onChange={(event) =>
              updateVector(
                vector.x,
                Number(event.target.value)
              )
            }
          />
        </label>
      </div>

      <div className="dv-calculation">
        <span>
          ‖v‖₂ = √({vector.x}² + {vector.y}²)
        </span>

        <strong>
          = {magnitude.toFixed(3)}
        </strong>
      </div>

      <div
        className={
          correct
            ? "dv-feedback dv-success"
            : "dv-feedback"
        }
        role="status"
      >
        {correct ? (
          <>
            <strong>Correct!</strong>
            <p>
              Your vector has the target magnitude.
              Can you find another solution?
            </p>
          </>
        ) : (
          <p>
            {magnitude < targetMagnitude
              ? "Your vector is too short."
              : "Your vector is too long."}
            {" "}Move its endpoint toward the circle.
          </p>
        )}
      </div>

      <button
        type="button"
        className="dv-reset"
        onClick={reset}
      >
        Reset Vector
      </button>
    </section>
  );
}
