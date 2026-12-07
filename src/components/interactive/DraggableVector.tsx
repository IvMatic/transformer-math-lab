
import { useEffect, useRef, useState } from "react";

import type { Vector2 } from "../../lib/math/vectors";
import { mathToSvg } from "../../lib/math/coordinates";

import {
  vectorMagnitude,
  snapToGrid,
  clampCoordinate,
  hasTargetMagnitude,
} from "../../lib/math/vectors";

import { useCoordinateDrag } from "../../hooks/useCoordinateDrag";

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
  const rootRef = useRef<HTMLElement>(null);
  const [vector, setVector] = useState<Vector2>(
    INITIAL_VECTOR
  );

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

  const { svgRef, dragging, handlers, cancel } = useCoordinateDrag({
    coordinates: COORDINATES,
    onChange: ({ x, y }) => updateVector(x, y),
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

  function reset() {
    cancel();
    setVector(INITIAL_VECTOR);
  }

  return (
    <section className="draggable-vector" ref={rootRef}>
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
        {...handlers}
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
