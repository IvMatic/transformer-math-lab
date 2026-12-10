import { mathToSvg } from "../../lib/math/coordinates";
import type { CartesianConfig, MathCoordinates, SvgCoordinates } from "../../lib/math/coordinates";
import type { VectorColor } from "./VectorArrow";
import "./PointMarker.css";

export interface PointMarkerProps {
  /** Mathematical position: x rightward and y upward. */
  position: MathCoordinates;
  coordinates: CartesianConfig;
  /** Same semantic tokens as VectorArrow, or the parent experiment's color. */
  color?: VectorColor;
  label?: string;
  /** Optional middle-anchor text baseline in SVG user units (not math/client coordinates). */
  labelPosition?: SvgCoordinates;
  /** Visible radius in SVG user units, independent of the mathematical scale. */
  radius?: number;
  /** Existing contrast outline: 2 SVG user units using --math-handle-outline. */
  outlined?: boolean;
}

/**
 * A stateless point in the caller's SVG; no viewport, hit area or controls.
 * Position is mathematical. Radius, outline and label spacing are SVG presentation
 * dimensions; resizing the enclosing SVG scales them along with the diagram.
 * Labels are centered above the point, with their baseline 12 SVG units above
 * its top edge unless the parent supplies a presentation-only labelPosition.
 * The parent owns accessible naming, interaction, scene layout and clipping.
 * Throws RangeError for invalid/nonfinite positions, transforms or presentation
 * geometry; radius must be finite and strictly positive. No snapping or rounding.
 */
export default function PointMarker({
  position, coordinates, color = "vector", label, labelPosition, radius = 3, outlined = false,
}: PointMarkerProps) {
  if (!Number.isFinite(radius) || radius <= 0) {
    throw new RangeError("Point radius must be finite and strictly positive.");
  }
  const { u, v } = mathToSvg(position, coordinates);
  if (![u - radius, u + radius, v - radius, v + radius].every(Number.isFinite)) {
    throw new RangeError("Point presentation geometry must remain finite.");
  }
  const labelAt = labelPosition ?? { u, v: v - radius - 12 };
  if ((label !== undefined || labelPosition !== undefined) && ![labelAt.u, labelAt.v].every(Number.isFinite)) {
    throw new RangeError("Point label coordinates must remain finite.");
  }

  return (
    <g
      className={outlined ? "point-marker point-marker-outlined" : "point-marker"}
      style={{ color: color === "inherit" ? "inherit" : `var(--math-${color})` }}
    >
      <circle className="point-marker-dot" cx={u} cy={v} r={radius} />
      {label !== undefined && <text
        className="point-marker-label"
        x={labelAt.u} y={labelAt.v} textAnchor="middle"
      >{label}</text>}
    </g>
  );
}
