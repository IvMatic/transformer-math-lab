import katex from "katex";
import type { ReactNode, SVGProps } from "react";
import type { positionDisplacementScene } from "../../../lib/math/positionDisplacementScene";
import CartesianPlane from "../../visualization/CartesianPlane";
import PointMarker from "../../visualization/PointMarker";
import VectorArrow from "../../visualization/VectorArrow";
import { ComponentGuides } from "./GroupBFigures";
import { displacementLabelPlacement } from "./displacementLabelPlacement";
import { DISPLACEMENT_PLANE } from "./displacementPlane";
import "./DiscoverDisplacementActivity.css";
import "./FreeVectorConceptFigure.css";

/** Rendering only: no clock, activity state, completion, or Explore controls.
 * Callers supply finite mathematical scenes inside the equal-scale plane. */
export default function PositionDisplacementFigure({ scene, svgProps, children }: { scene: ReturnType<typeof positionDisplacementScene>; svgProps?: SVGProps<SVGSVGElement>; children?: ReactNode }) {
  const plane = DISPLACEMENT_PLANE, coordinates = plane.coordinates;
  const labels = displacementLabelPlacement(scene.start, scene.end, coordinates, undefined, true, { start: scene.start, end: scene.end }, plane);
  const notation = katex.renderToString(String.raw`\overrightarrow{AB}${scene.showPair ? `=(${scene.vector.x},${scene.vector.y})` : ""}`, { output: "htmlAndMathml", throwOnError: true });
  return <>
    <svg className="free-vector-concept-figure discover-cartesian-field" viewBox={`0 0 ${plane.size} ${plane.size}`} preserveAspectRatio="xMidYMid meet" role="img"
      aria-label={`A (${scene.start.x}, ${scene.start.y}) to B (${scene.end.x}, ${scene.end.y}): displacement (${scene.vector.x}, ${scene.vector.y}). Teal horizontal and violet vertical guides show coordinate differences, not a travelled path.`} {...svgProps}>
      <CartesianPlane domain={plane.domain} coordinates={coordinates} showAxisArrowheads axisExtension={plane.axisExtension} labelInterval={plane.labelInterval} />
      {scene.showGuides && <ComponentGuides scene={scene.construction} coordinates={coordinates} colored annotated />}
      <g className="discover-initial"><PointMarker position={scene.start} coordinates={coordinates} color="inherit" radius={7} label="A" labelPosition={labels.A} /></g>
      <g className="discover-destination"><PointMarker position={scene.end} coordinates={coordinates} color="horizontal" radius={14} label="B" labelPosition={labels.B} /></g>
      <g className="discover-initial"><PointMarker position={{ x: 0, y: 0 }} coordinates={coordinates} color="inherit" label="O" labelPosition={labels.O} /></g>
      {scene.showArrow && <VectorArrow start={scene.arrow.start} vector={scene.arrow.vector} coordinates={coordinates} />}
      <PointMarker position={scene.point} coordinates={coordinates} radius={5} outlined />
      {children}
    </svg>
    <div className="position-displacement-notation position-forward-notation" aria-hidden={!scene.showNotation || undefined}>
      {scene.showNotation && <span dangerouslySetInnerHTML={{ __html: notation }} />}
    </div>
  </>;
}
