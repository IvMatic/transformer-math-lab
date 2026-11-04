
import { useState } from "react";
import { euclideanNorm } from "../../lib/math/vectors";
import "./EmbeddingExplorer.css";

const INITIAL_VECTOR = [0.2, -0.5, 0.8, 0.1];

export default function EmbeddingExplorer() {
  const [components, setComponents] = useState<number[]>(
    [...INITIAL_VECTOR]
  );

  const magnitude = euclideanNorm(components);

  function updateComponent(index: number, value: number) {
    setComponents((previous) =>
      previous.map((component, i) =>
        i === index ? value : component
      )
    );
  }

  function reset() {
    setComponents([...INITIAL_VECTOR]);
  }

  return (
    <section
      className="embedding-explorer"
      aria-label="Four-dimensional vector explorer"
    >
      <div className="embedding-header">
        <h3>Explore a Four-Dimensional Vector</h3>
        <span className="embedding-badge">4D</span>
      </div>

      <p>
        Each slider controls one coordinate.
        Change the values and observe the Euclidean norm.
      </p>

      <div className="embedding-controls">
        {components.map((value, index) => (
          <label key={index}>
            <span className="embedding-slider-label">
              <span>Coordinate {index + 1}</span>
              <strong>{value.toFixed(1)}</strong>
            </span>

            <input
              type="range"
              min="-1"
              max="1"
              step="0.1"
              value={value}
              onChange={(event) =>
                updateComponent(
                  index,
                  Math.round(
                    Number(event.target.value) * 10
                  ) / 10
                )
              }
            />
          </label>
        ))}
      </div>

      <div className="embedding-result">
        <h4>Current Vector</h4>

        
        <div className="embedding-vector">
        <div className="embedding-matrix" aria-label={`Vector coordinates: ${components.join(", ")}`}>
            {components.map((value, index) => (
            <span key={index} className="embedding-value">
                {value.toFixed(1)}
            </span>
            ))}
        </div>
        </div>


        <div className="embedding-magnitude" aria-live="polite">
         <span>Euclidean norm</span>
         <strong>{magnitude.toFixed(3)}</strong>
        </div>

       
        <div className="embedding-calculation">
        <span className="embedding-formula">
            ‖e‖₂ = √(
            {components
            .map((value) => `(${value.toFixed(1)})²`)
            .join(" + ")}
            )
        </span>

        <span className="embedding-formula-result">
            = {magnitude.toFixed(3)}
        </span>
        </div>

      </div>

      <button type="button" onClick={reset}>
        Reset Vector
      </button>
    </section>
  );
}
