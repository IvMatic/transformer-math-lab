import type { CartesianConfig, MathCoordinates } from "../../lib/math/coordinates";
import { displacementBetween } from "../../lib/math/displacement";
import PointMarker, { type PointMarkerProps } from "../visualization/PointMarker";
import VectorArrow from "../visualization/VectorArrow";
import "./ExploreArrowPreview.css";

export interface ExploreArrowPreviewProps {
  start: MathCoordinates;
  end: MathCoordinates;
  coordinates: CartesianConfig;
  /** All choices in a question must share this frame and coordinate transform.
   * Never fit each arrow separately: their relative lengths are mathematical. */
  viewBox: string;
  /** Shared scene points, with roles from the current journey rather than the
   * candidate arrow. Include the origin even when it is not an arrow endpoint. */
  points: readonly ExplorePreviewPoint[];
}

export type ExplorePreviewPoint = Readonly<Pick<PointMarkerProps, "color" | "radius" | "outlined"> & {
  id: string;
  position: MathCoordinates;
  role: "initial" | "destination" | "origin";
  className?: string;
}>;

/** Presentation only; the enclosing choice supplies its visible/accessibility label.
 * Journey markers precede the arrow so neither can paint over its arrowhead.
 * Draw the small neutral origin above the shaft: otherwise the blue stroke can
 * conceal it. The caller keeps this origin marker clear of candidate arrowheads.
 * Marker centers and the arrow tip retain the exact mathematical positions. */
export default function ExploreArrowPreview({ start, end, coordinates, viewBox, points }: ExploreArrowPreviewProps) {
  const marker = (point: ExplorePreviewPoint) => <g key={point.id} className={point.className} data-preview-point={point.id} data-point-role={point.role}>
    <PointMarker position={point.position} coordinates={coordinates} color={point.color} radius={point.radius ?? 12} outlined={point.outlined} />
  </g>;
  return <svg className="explore-arrow-preview" viewBox={viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    {points.filter(point => point.role !== "origin").map(marker)}
    <VectorArrow start={start} vector={displacementBetween(start, end)} coordinates={coordinates} />
    {points.filter(point => point.role === "origin").map(marker)}
  </svg>;
}
