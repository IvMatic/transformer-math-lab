
import { useId, useState } from "react";
import "./DisplacementExplorer.css";

const ORIGIN = 200;
const SCALE = 30;

// The displacement remains constant.
const DISPLACEMENT = { x: 3, y: 2 };

function toScreen(x: number, y: number) {
  return {
    x: ORIGIN + x * SCALE,
    y: ORIGIN - y * SCALE,
  };
}

export default function DisplacementExplorer() {
  const [startX, setStartX] = useState(-2);
  const [startY, setStartY] = useState(0);

  // Unique SVG marker IDs for this component.
  const id = useId().replace(/:/g, "");
  const blueMarker = `${id}-blue`;
  const orangeMarker = `${id}-orange`;

  // Calculate the endpoint from the starting point.
  const endX = startX + DISPLACEMENT.x;
  const endY = startY + DISPLACEMENT.y;

  const start = toScreen(startX, startY);
  const end = toScreen(endX, endY);

  const origin = toScreen(0, 0);
  const referenceEnd = toScreen(3, 2);

  const grid = Array.from(
    { length: 11 },
    (_, i) => i - 5
  );

  function reset() {
    setStartX(-2);
    setStartY(0);
  }

  return (
    <section className="displacement-explorer">
      <h3>Move the Vector</h3>

      <p>
        Move the orange vector to different positions.
        Compare it with the blue reference vector.
      </p>

      <svg
        viewBox="0 0 400 400"
        role="img"
        aria-label={`An orange vector from
          (${startX}, ${startY}) to (${endX}, ${endY}),
          with displacement (3, 2).`}
      >
        <defs>
          <marker
            id={blueMarker}
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0 0 L6 3 L0 6 Z" fill="var(--math-vector)" />
          </marker>

          <marker
            id={orangeMarker}
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0 0 L6 3 L0 6 Z" fill="var(--math-horizontal)" />
          </marker>
        </defs>

        {/* Grid */}
        {grid.map((value) => {
          const position = ORIGIN + value * SCALE;

          return (
            <g key={value}>
              <line
                x1={position}
                y1="0"
                x2={position}
                y2="400"
                stroke="var(--math-grid)"
              />

              <line
                x1="0"
                y1={position}
                x2="400"
                y2={position}
                stroke="var(--math-grid)"
              />
            </g>
          );
        })}

        {/* Axes */}
        <line
          x1="0"
          y1={ORIGIN}
          x2="400"
          y2={ORIGIN}
          stroke="var(--math-axis)"
        />

        <line
          x1={ORIGIN}
          y1="0"
          x2={ORIGIN}
          y2="400"
          stroke="var(--math-axis)"
        />

        {/* Blue reference vector */}
        <line
          x1={origin.x}
          y1={origin.y}
          x2={referenceEnd.x}
          y2={referenceEnd.y}
          stroke="var(--math-vector)"
          strokeWidth="3"
          markerEnd={`url(#${blueMarker})`}
        />

        {/* Orange translated vector */}
        <line
          x1={start.x}
          y1={start.y}
          x2={end.x}
          y2={end.y}
          stroke="var(--math-horizontal)"
          strokeWidth="3"
          markerEnd={`url(#${orangeMarker})`}
        />

        {/* Starting point */}
        <circle
          cx={start.x}
          cy={start.y}
          r="5"
          fill="var(--math-horizontal)"
        />

        <text
          x={start.x + 8}
          y={start.y + 18}
          fill="var(--math-component-text)"
          fontSize="13"
        >
          P
        </text>

        <text
          x={end.x + 8}
          y={end.y - 8}
          fill="var(--math-component-text)"
          fontSize="13"
        >
          Q
        </text>
      </svg>

      <div className="displacement-controls">
        <label>
          Starting X: {startX}
          <input
            type="range"
            min="-4"
            max="2"
            value={startX}
            onChange={(event) =>
              setStartX(Number(event.target.value))
            }
          />
        </label>

        <label>
          Starting Y: {startY}
          <input
            type="range"
            min="-4"
            max="2"
            value={startY}
            onChange={(event) =>
              setStartY(Number(event.target.value))
            }
          />
        </label>
      </div>

      <div className="displacement-result">
        <p>Start: ({startX}, {startY})</p>
        <p>End: ({endX}, {endY})</p>

        <strong>
          Displacement: ({endX - startX},
          {" "}{endY - startY})
        </strong>
      </div>

      <button type="button" onClick={reset}>
        Reset
      </button>
    </section>
  );
}
