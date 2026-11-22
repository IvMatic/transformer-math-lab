
import { useEffect, useId, useState } from "react";
import "./VectorConstruction.css";

const ORIGIN_X = 110;
const ORIGIN_Y = 200;
const SCALE = 30;

const STEPS = [
  {
    title: "Start at the origin",
    description:
      "We begin at the point (0, 0).",
  },
  {
    title: "Horizontal displacement",
    description:
      "Move three units to the right.",
  },
  {
    title: "Vertical displacement",
    description:
      "Move two units upward.",
  },
  {
    title: "The resulting vector",
    description:
      "The blue arrow represents the total displacement.",
  },
];

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

export default function VectorConstruction() {
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);

  const markerId = useId().replace(/:/g, "");

  const stage = Math.min(3, Math.ceil(progress));

  // Progress of each individual movement.
  const horizontal = clamp(progress);
  const vertical = clamp(progress - 1);
  const diagonal = clamp(progress - 2);

  const pointX =
    ORIGIN_X + 3 * SCALE * horizontal;

  const pointY =
    ORIGIN_Y - 2 * SCALE * vertical;

  const gridX = Array.from(
    { length: 11 },
    (_, i) => 20 + i * SCALE
  );

  const gridY = Array.from(
    { length: 9 },
    (_, i) => 20 + i * SCALE
  );

  useEffect(() => {
    if (!playing) return;

    let frame: number;
    let previousTime: number | null = null;

    function animate(time: number) {
      if (previousTime !== null) {
        const elapsed = Math.min(
          (time - previousTime) / 1000,
          0.1
        );

        setProgress((current) =>
          Math.min(3, current + elapsed / 1.5)
        );
      }

      previousTime = time;
      frame = requestAnimationFrame(animate);
    }

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [playing]);

  useEffect(() => {
    if (progress >= 3) {
      setPlaying(false);
    }
  }, [progress]);

  function play() {
    if (progress >= 3) {
      setProgress(0);
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      setProgress(3);
      setPlaying(false);
      return;
    }

    setPlaying(true);
  }

  function goToStep(step: number) {
    setPlaying(false);
    setProgress(Math.max(0, Math.min(3, step)));
  }

  function reset() {
    setPlaying(false);
    setProgress(0);
  }

  return (
    <section
      className="vector-construction"
      aria-label="Animated vector construction"
    >
      <header className="vc-header">
        <h3>Construct a Vector</h3>
        <span>Step {stage + 1} of 4</span>
      </header>

      <progress
        className="vc-progress"
        value={progress + 1}
        max={4}
        aria-label="Animation progress"
      />

      <div className="vc-explanation">
        <h4>{STEPS[stage].title}</h4>
        <p>{STEPS[stage].description}</p>
      </div>

      <div className="vc-equation">
        <span className="vc-vector-symbol">v =</span>

        <div className="vc-matrix">
          <span className="vc-horizontal">3</span>
          <span className="vc-vertical">2</span>
        </div>
      </div>

      <svg
        viewBox="0 0 340 280"
        role="img"
        aria-label="Construction of a vector with horizontal component 3 and vertical component 2"
      >
        <defs>
          <marker
            id={markerId}
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path
              d="M0 0 L6 3 L0 6 Z"
              fill="var(--math-vector, #2563eb)"
            />
          </marker>
        </defs>

        {/* Coordinate grid */}

        {gridX.map((x) => (
          <line
            key={`x-${x}`}
            x1={x}
            y1="20"
            x2={x}
            y2="260"
            className="vc-grid"
          />
        ))}

        {gridY.map((y) => (
          <line
            key={`y-${y}`}
            x1="20"
            y1={y}
            x2="320"
            y2={y}
            className="vc-grid"
          />
        ))}

        {/* Axes */}

        <line
          x1="20"
          y1={ORIGIN_Y}
          x2="325"
          y2={ORIGIN_Y}
          className="vc-axis"
        />

        <line
          x1={ORIGIN_X}
          y1="15"
          x2={ORIGIN_X}
          y2="260"
          className="vc-axis"
        />

        {/* Axis labels */}

        {[-2, -1, 1, 2, 3, 4, 5, 6].map((n) => (
          <text
            key={`xlabel-${n}`}
            x={ORIGIN_X + n * SCALE}
            y={ORIGIN_Y + 17}
            textAnchor="middle"
            className="vc-axis-label"
          >
            {n}
          </text>
        ))}

        {[-1, 1, 2, 3, 4, 5].map((n) => (
          <text
            key={`ylabel-${n}`}
            x={ORIGIN_X - 10}
            y={ORIGIN_Y - n * SCALE + 4}
            textAnchor="end"
            className="vc-axis-label"
          >
            {n}
          </text>
        ))}

        <text x="327" y="194" className="vc-axis-label">
          x
        </text>

        <text x="120" y="15" className="vc-axis-label">
          y
        </text>

        {/* Horizontal movement */}

        {horizontal > 0 && (
          <line
            x1={ORIGIN_X}
            y1={ORIGIN_Y}
            x2={pointX}
            y2={ORIGIN_Y}
            className="vc-horizontal-line"
          />
        )}

        {horizontal === 1 && (
          <text
            x="155"
            y="187"
            textAnchor="middle"
            className="vc-horizontal-label"
          >
            +3
          </text>
        )}

        {/* Vertical movement */}

        {vertical > 0 && (
          <line
            x1="200"
            y1={ORIGIN_Y}
            x2="200"
            y2={pointY}
            className="vc-vertical-line"
          />
        )}

        {vertical === 1 && (
          <text
            x="212"
            y="175"
            className="vc-vertical-label"
          >
            +2
          </text>
        )}

        {/* Resulting displacement vector */}

        {diagonal > 0 && (
          <line
            x1={ORIGIN_X}
            y1={ORIGIN_Y}
            x2={ORIGIN_X + 90 * diagonal}
            y2={ORIGIN_Y - 60 * diagonal}
            className="vc-vector-line"
            markerEnd={`url(#${markerId})`}
          />
        )}

        <circle
          cx={pointX}
          cy={pointY}
          r="4.5"
          className="vc-moving-point"
        />

        {progress === 3 && (
          <text x="214" y="128" className="vc-vector-label">
            (3, 2)
          </text>
        )}
      </svg>

      <div className="vc-playback">
        <button
          type="button"
          onClick={() =>
            playing ? setPlaying(false) : play()
          }
        >
          {playing ? "Pause" : progress === 3 ? "Replay" : "Play"}
        </button>

        <button type="button" onClick={reset}>
          Reset
        </button>
      </div>

      <div className="vc-navigation">
        <button
          type="button"
          disabled={progress === 0}
          onClick={() => goToStep(Math.ceil(progress) - 1)}
        >
          ← Previous
        </button>

        <button
          type="button"
          disabled={progress === 3}
          onClick={() => goToStep(Math.floor(progress) + 1)}
        >
          Next step →
        </button>
      </div>
    </section>
  );
}
