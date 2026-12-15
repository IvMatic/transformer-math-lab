import katex from "katex";
import { displacementBetween } from "../../../lib/math/displacement";
import type { positionDisplacementScene } from "../../../lib/math/positionDisplacementScene";
import CartesianPlane from "../../visualization/CartesianPlane";
import PointMarker from "../../visualization/PointMarker";
import VectorArrow from "../../visualization/VectorArrow";
import { displacementLabelPlacement } from "./displacementLabelPlacement";
import { DISPLACEMENT_PLANE, RETURN_DISPLACEMENT_PLANE } from "./displacementPlane";
import "./DiscoverDisplacementActivity.css";
import "./FreeVectorConceptFigure.css";

const notation = ["AB", "BA"].map(ends => katex.renderToString(String.raw`${ends[0]}\to ${ends[1]}:\quad\overrightarrow{${ends}}`, { output: "htmlAndMathml", throwOnError: true }));
/** Rendering only: no clock, activity state, completion, or Explore controls.
 * Callers supply mathematical scenes and keep their endpoints inside the plane. */
export default function PositionDisplacementFigure({ scene }: { scene: ReturnType<typeof positionDisplacementScene> }) {
  const plane = scene.returning ? RETURN_DISPLACEMENT_PLANE : DISPLACEMENT_PLANE;
  const coordinates = plane.coordinates;
  const fullArrow = scene.returning ? { start: scene.end, end: scene.start } : { start: scene.start, end: scene.end };
  const labels = displacementLabelPlacement(scene.start, scene.end, coordinates, undefined, true, fullArrow, plane);
  return <>
    <svg className="free-vector-concept-figure discover-cartesian-field" viewBox={`0 0 ${plane.size} ${plane.size}`} preserveAspectRatio="xMidYMid meet" role="img"
      aria-label="Movement from the initial position A to final position B, represented by a directed displacement arrow. Reversing the journey gives the arrow from B to A.">
      <CartesianPlane domain={plane.domain} coordinates={coordinates} showAxisArrowheads axisExtension={plane.axisExtension} labelInterval={plane.labelInterval} />
      <g className={scene.returning ? "discover-destination" : "discover-initial"}><PointMarker position={scene.start} coordinates={coordinates} color={scene.returning ? "horizontal" : "inherit"} radius={scene.returning ? 14 : 7} label="A" labelPosition={labels.A} /></g>
      <g className={scene.returning ? "discover-initial" : "discover-destination"}><PointMarker position={scene.end} coordinates={coordinates} color={scene.returning ? "inherit" : "horizontal"} radius={scene.returning ? 7 : 14} label="B" labelPosition={labels.B} /></g>
      <g className="discover-initial"><PointMarker position={{ x: 0, y: 0 }} coordinates={coordinates} color="inherit" label="O" labelPosition={labels.O} /></g>
      {scene.returning && <g className="position-forward-reference"><VectorArrow start={scene.start} vector={displacementBetween(scene.start, scene.end)} coordinates={coordinates} /></g>}
      {scene.showArrow && <g className={scene.returning ? "position-reverse-arrow" : "position-forward-arrow"}><VectorArrow start={scene.arrow.start} vector={scene.arrow.vector} coordinates={coordinates} color={scene.returning ? "violet" : "vector"} /></g>}
      <PointMarker position={scene.point} coordinates={coordinates} radius={5} outlined />
    </svg>
    <div className={`position-displacement-notation ${scene.returning ? "position-reverse-notation" : "position-forward-notation"}`} aria-hidden={!scene.showNotation || undefined}>
      {scene.showNotation && <span dangerouslySetInnerHTML={{ __html: notation[scene.returning ? 1 : 0] }} />}
    </div>
  </>;
}
