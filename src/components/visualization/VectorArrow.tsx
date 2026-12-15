import { useId } from "react";
import { addVectors } from "../../lib/math/vectors";
import type { Vector2 } from "../../lib/math/vectors";
import { mathToSvg } from "../../lib/math/coordinates";
import type { CartesianConfig, MathCoordinates } from "../../lib/math/coordinates";
import "./VectorArrow.css";

export type VectorColor = "vector" | "horizontal" | "vertical" | "result" | "transform" | "teal" | "violet" | "magenta" | "slate" | "inherit";

export interface VectorArrowProps {
  start: MathCoordinates;
  vector: Readonly<Vector2>;
  coordinates: CartesianConfig;
  /** Semantic color token, or the enclosing experiment's current color. */
  color?: VectorColor;
  /** A mathematical label supplied by the caller; no numerical rounding here. */
  label?: string;
}

/**
 * A translated free vector Q = P + v in the caller's SVG user coordinate space.
 * Uniform scale and y-axis orientation come from the shared coordinate module.
 * Zero vectors are points, with no arrowhead or direction. No interaction state.
 * Invalid/nonfinite geometry throws RangeError. Finite nonzero components can
 * disappear in floating-point addition/scaling: retain any resolved segment and
 * describe the limitation. Coincident screen endpoints get a nonzero notice,
 * not a zero-vector point or an invented arrow direction. Mathematical inputs
 * are never changed. The enclosing SVG owns its viewBox,
 * accessible description, clipping and label margins. Label offset: (0, -18) SVG units.
 */
export default function VectorArrow({
  start, vector, coordinates, color = "vector", label,
}: VectorArrowProps) {
  const markerId = `vector-arrow-${useId().replace(/:/g, "")}`;
  if (!Number.isFinite(vector.x) || !Number.isFinite(vector.y)) {
    throw new RangeError("Vector components must be finite.");
  }
  const from = mathToSvg(start, coordinates);
  const to = mathToSvg(addVectors(start, vector), coordinates);
  const zero = vector.x === 0 && vector.y === 0;
  const limited = !zero && ((vector.x !== 0 && from.u === to.u) || (vector.y !== 0 && from.v === to.v));
  const unresolved = !zero && from.u === to.u && from.v === to.v;
  const displayedLabel = unresolved ? `${label ?? "Vector"} (nonzero; unresolved)` : label;
  const labelY = to.v - 18;
  if (displayedLabel !== undefined && !Number.isFinite(labelY)) {
    throw new RangeError("Vector label coordinates must remain finite.");
  }

  return (
    <g className="vector-arrow" data-resolution={zero ? "zero" : unresolved ? "unresolved" : limited ? "partial" : "resolved"} style={{ color: color === "inherit" ? "inherit" : `var(--math-${color})` }}>
      {limited && <title>{unresolved
        ? "Nonzero vector: its endpoints coincide at the current SVG coordinate precision. No arrow direction is drawn."
        : "Nonzero vector: one component is below the current SVG coordinate precision. The displayed segment is an approximation."}</title>}
      {zero ? <circle className="vector-arrow-point" cx={to.u} cy={to.v} r="3" /> : !unresolved && <>
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 5 5"
            markerUnits="strokeWidth"
            markerWidth="5"
            markerHeight="5"
            refX="5"
            refY="2.5"
            orient="auto"
          >
            <path d="M0 0 L5 2.5 L0 5 Z" className="vector-arrow-head" />
          </marker>
        </defs>
        <line
          className="vector-arrow-line"
          x1={from.u} y1={from.v} x2={to.u} y2={to.v}
          markerEnd={`url(#${markerId})`}
        />
      </>}
      {displayedLabel !== undefined && <text
        className="vector-arrow-label"
        x={to.u} y={labelY} textAnchor="middle"
      >{displayedLabel}</text>}
    </g>
  );
}
