
import { useState } from "react";
import "./VectorExplorer.css";
import { vectorMagnitude } from "../../lib/math/vectors";


const ORIGIN = 200;
const SCALE = 30;

export default function VectorExplorer() {
  const [x, setX] = useState(3);
  const [y, setY] = useState(2);

  // Mathematical coordinates → SVG coordinates
  const screenX = ORIGIN + x * SCALE;
  const screenY = ORIGIN - y * SCALE;

  const magnitude = vectorMagnitude({ x, y });

  const gridValues = Array.from(
    { length: 11 },
    (_, i) => i - 5
  );

  function resetVector() {
    setX(3);
    setY(2);
  }

  return (
    <section className="vector-explorer">
      <h3>Interactive Vector Explorer</h3>

      <svg
        viewBox="0 0 400 400"
        role="img"
        aria-label={`Vector with components ${x}, ${y}`}
      >
        {/* Coordinate grid */}
        {gridValues.map((value) => {
          const position = ORIGIN + value * SCALE;

          return (
            <g key={value}>
              <line
                x1={position}
                y1={0}
                x2={position}
                y2={400}
                className="grid-line"
              />

              <line
                x1={0}
                y1={position}
                x2={400}
                y2={position}
                className="grid-line"
              />
            </g>
          );
        })}

        {/* Coordinate axes */}
        <line
          x1="0"
          y1={ORIGIN}
          x2="400"
          y2={ORIGIN}
          className="axis"
        />

        <line
          x1={ORIGIN}
          y1="0"
          x2={ORIGIN}
          y2="400"
          className="axis"
        />

        {/* Horizontal vector component */}
        <line
          x1={ORIGIN}
          y1={ORIGIN}
          x2={screenX}
          y2={ORIGIN}
          className="component-x"
        />

        {/* Vertical vector component */}
        <line
          x1={screenX}
          y1={ORIGIN}
          x2={screenX}
          y2={screenY}
          className="component-y"
        />

        {/* Vector */}
        <line
          x1={ORIGIN}
          y1={ORIGIN}
          x2={screenX}
          y2={screenY}
          className="vector-line"
        />

        {/* Vector endpoint */}
        <circle
          cx={screenX}
          cy={screenY}
          r="5"
          className="vector-point"
        />

        {/* Coordinates near endpoint */}
        <text
          x={Math.min(345, Math.max(8, screenX + 10))}
          y={Math.min(390, Math.max(15, screenY - 10))}
          className="vector-label"
        >
          ({x}, {y})
        </text>

        {/* Origin */}
        <circle
          cx={ORIGIN}
          cy={ORIGIN}
          r="3"
          fill="var(--color-text)"
        />
      </svg>

      <div className="vector-controls">
        <label>
          X component: {x}
          <input
            type="range"
            min="-5"
            max="5"
            value={x}
            onChange={(event) =>
              setX(Number(event.target.value))
            }
          />
        </label>

        <label>
          Y component: {y}
          <input
            type="range"
            min="-5"
            max="5"
            value={y}
            onChange={(event) =>
              setY(Number(event.target.value))
            }
          />
        </label>
      </div>

      <div className="vector-information">
        <p>Vector: ({x}, {y})</p>
        <p>Magnitude: {magnitude.toFixed(2)}</p>
      </div>

      <button onClick={resetVector}>
        Reset Vector
      </button>
    </section>
  );
}
