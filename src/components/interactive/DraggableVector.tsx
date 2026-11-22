
import { useId, useRef, useState } from "react";

import type { PointerEvent } from "react";
import type { Vector2 } from "../../lib/math/vectors";

import {
  vectorMagnitude,
  snapToGrid,
  clampCoordinate,
  hasTargetMagnitude,
} from "../../lib/math/vectors";

import "./DraggableVector.css";

interface Props {
  targetMagnitude?: number;
}

const SIZE = 340;
const ORIGIN = SIZE / 2;
const SCALE = 25;
const LIMIT = 5;

const INITIAL_VECTOR: Vector2 = {
  x: 2,
  y: 1,
};

const GRID = Array.from(
  { length: 13 },
  (_, index) => index - 6
);

export default function DraggableVector({
  targetMagnitude = 5,
}: Props) {
  const [vector, setVector] = useState<Vector2>(
    INITIAL_VECTOR
  );

  const [dragging, setDragging] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const pointerRef = useRef<number | null>(null);

  const markerId = useId().replace(/:/g, "");

  const magnitude = vectorMagnitude(vector);

  const correct = hasTargetMagnitude(
    vector,
    targetMagnitude
  );

  const endX = ORIGIN + vector.x * SCALE;
  const endY = ORIGIN - vector.y * SCALE;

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

    const x = (localPoint.x - ORIGIN) / SCALE;
    const y = (ORIGIN - localPoint.y) / SCALE;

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
        <defs>
          <marker
            id={markerId}
            markerWidth="5"
            markerHeight="5"
            refX="4"
            refY="2.5"
            orient="auto"
          >
            <path
              d="M0 0 L5 2.5 L0 5 Z"
              className="dv-arrowhead"
            />
          </marker>
        </defs>

        {/* Coordinate grid */}

        {GRID.map((n) => (
          <g key={n}>
            <line
              x1={ORIGIN + n * SCALE}
              y1="20"
              x2={ORIGIN + n * SCALE}
              y2="320"
              className="dv-grid"
            />

            <line
              x1="20"
              y1={ORIGIN + n * SCALE}
              x2="320"
              y2={ORIGIN + n * SCALE}
              className="dv-grid"
            />
          </g>
        ))}

        {/* Coordinate axes */}

        <line
          x1="15"
          y1={ORIGIN}
          x2="325"
          y2={ORIGIN}
          className="dv-axis"
        />

        <line
          x1={ORIGIN}
          y1="15"
          x2={ORIGIN}
          y2="325"
          className="dv-axis"
        />

        {/* Axis numbers */}

        {GRID.filter(
          (n) => n !== 0 && Math.abs(n) <= LIMIT
        ).map((n) => (
          <g key={`label-${n}`}>
            <text
              x={ORIGIN + n * SCALE}
              y={ORIGIN + 15}
              textAnchor="middle"
              className="dv-axis-label"
            >
              {n}
            </text>

            <text
              x={ORIGIN - 10}
              y={ORIGIN - n * SCALE + 4}
              textAnchor="end"
              className="dv-axis-label"
            >
              {n}
            </text>
          </g>
        ))}

        <text
          x="327"
          y="161"
          className="dv-axis-label"
        >
          x
        </text>

        <text
          x="180"
          y="15"
          className="dv-axis-label"
        >
          y
        </text>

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

        {(vector.x !== 0 || vector.y !== 0) && (
          <line
            x1={ORIGIN}
            y1={ORIGIN}
            x2={endX}
            y2={endY}
            className="dv-vector"
            markerEnd={`url(#${markerId})`}
          />
        )}

        {/* Draggable endpoint */}

        <circle
          cx={endX}
          cy={endY}
          r="12"
          className="dv-handle-ring"
        />

        <circle
          cx={endX}
          cy={endY}
          r="6"
          className="dv-handle"
        />

        <text
          x={endX}
          y={endY - 18}
          textAnchor="middle"
          className="dv-vector-label"
        >
          ({vector.x}, {vector.y})
        </text>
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
