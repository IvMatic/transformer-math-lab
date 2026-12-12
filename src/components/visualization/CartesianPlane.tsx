import { mathToSvg } from "../../lib/math/coordinates";
import type { CartesianConfig } from "../../lib/math/coordinates";
import { generateTicks } from "../../lib/math/ticks";
import "./CartesianPlane.css";

export interface CartesianDomain {
  readonly xMin: number;
  readonly xMax: number;
  readonly yMin: number;
  readonly yMax: number;
}

export interface CartesianPlaneProps {
  domain: CartesianDomain;
  coordinates: CartesianConfig;
  gridInterval?: number;
  /** Numerical labels may be sparser than the grid/ticks for small viewports. */
  labelInterval?: number;
  showGrid?: boolean;
  showAxes?: boolean;
  /** Conventional positive-x/positive-y arrowheads, opt-in for existing consumers. */
  showAxisArrowheads?: boolean;
  showTicks?: boolean;
  showLabels?: boolean;
  axisLabels?: { x: string; y: string };
  /** SVG units beyond the grid bounds; does not change the mathematical domain. */
  axisExtension?: number;
  /** Mathematical units to omit at each boundary when displaying numbers. */
  labelInset?: number;
}

/**
 * Renders a group inside the caller's SVG, using its viewBox and aspect ratio.
 * An axis is visible only if its zero coordinate belongs to the domain.
 * Ticks/numbers/axis names belong to visible axes; zero numbers are omitted.
 * The caller supplies the enclosing SVG's accessible name and enough label margin.
 */
export default function CartesianPlane({
  domain, coordinates, gridInterval = 1, labelInterval = gridInterval,
  showGrid = true, showAxes = true, showAxisArrowheads = false, showTicks = true, showLabels = true,
  axisLabels = { x: "x", y: "y" }, axisExtension = 0, labelInset = 0,
}: CartesianPlaneProps) {
  const { xMin, xMax, yMin, yMax } = domain;
  const xTicks = generateTicks(xMin, xMax, gridInterval);
  const yTicks = generateTicks(yMin, yMax, gridInterval);
  const xLabels = new Set(labelInterval === gridInterval ? xTicks : generateTicks(xMin, xMax, labelInterval));
  const yLabels = new Set(labelInterval === gridInterval ? yTicks : generateTicks(yMin, yMax, labelInterval));
  if (!Number.isFinite(axisExtension) || axisExtension < 0 ||
      !Number.isFinite(labelInset) || labelInset < 0) {
    throw new RangeError("Axis extension and label inset must be finite and nonnegative.");
  }
  const topLeft = mathToSvg({ x: xMin, y: yMax }, coordinates);
  const bottomRight = mathToSvg({ x: xMax, y: yMin }, coordinates);
  const origin = mathToSvg({ x: 0, y: 0 }, coordinates);
  const left = topLeft.u - axisExtension;
  const right = bottomRight.u + axisExtension;
  const top = topLeft.v - axisExtension;
  const bottom = bottomRight.v + axisExtension;
  if (![left, right, top, bottom, right + 2, top - 3, origin.u + 10, origin.v + 15].every(Number.isFinite)) {
    throw new RangeError("Plane presentation coordinates must remain finite.");
  }
  const xAxis = showAxes && yMin <= 0 && yMax >= 0;
  const yAxis = showAxes && xMin <= 0 && xMax >= 0;

  return (
    <g className="cartesian-plane">
      {showGrid && <g className="cartesian-plane-grid">
        {xTicks.map((x) => {
          const { u } = mathToSvg({ x, y: 0 }, coordinates);
          return <line key={x} x1={u} y1={topLeft.v} x2={u} y2={bottomRight.v} />;
        })}
        {yTicks.map((y) => {
          const { v } = mathToSvg({ x: 0, y }, coordinates);
          return <line key={y} x1={topLeft.u} y1={v} x2={bottomRight.u} y2={v} />;
        })}
      </g>}
      {xAxis && <line className="cartesian-plane-axis" x1={left} y1={origin.v} x2={right} y2={origin.v} />}
      {yAxis && <line className="cartesian-plane-axis" x1={origin.u} y1={top} x2={origin.u} y2={bottom} />}
      {xAxis && showAxisArrowheads && <path className="cartesian-plane-axis cartesian-plane-axis-arrowhead"
        d={`M ${right - 8} ${origin.v - 4} L ${right} ${origin.v} L ${right - 8} ${origin.v + 4}`} />}
      {yAxis && showAxisArrowheads && <path className="cartesian-plane-axis cartesian-plane-axis-arrowhead"
        d={`M ${origin.u - 4} ${top + 8} L ${origin.u} ${top} L ${origin.u + 4} ${top + 8}`} />}
      {xAxis && xTicks.filter((x) => x !== 0).map((x) => {
        const { u } = mathToSvg({ x, y: 0 }, coordinates);
        return <g key={x}>
          {showTicks && <line className="cartesian-plane-axis" x1={u} y1={origin.v - 3} x2={u} y2={origin.v + 3} />}
          {showLabels && xLabels.has(x) && x >= xMin + labelInset && x <= xMax - labelInset &&
            <text className="cartesian-plane-label" x={u} y={origin.v + 15} textAnchor="middle">{x}</text>}
        </g>;
      })}
      {yAxis && yTicks.filter((y) => y !== 0).map((y) => {
        const { v } = mathToSvg({ x: 0, y }, coordinates);
        return <g key={y}>
          {showTicks && <line className="cartesian-plane-axis" x1={origin.u - 3} y1={v} x2={origin.u + 3} y2={v} />}
          {showLabels && yLabels.has(y) && y >= yMin + labelInset && y <= yMax - labelInset &&
            <text className="cartesian-plane-label" x={origin.u - 10} y={v + 4} textAnchor="end">{y}</text>}
        </g>;
      })}
      {xAxis && <text className="cartesian-plane-label" x={right + 2} y={origin.v - 9}>{axisLabels.x}</text>}
      {yAxis && <text className="cartesian-plane-label" x={origin.u + 10} y={top}>{axisLabels.y}</text>}
    </g>
  );
}
