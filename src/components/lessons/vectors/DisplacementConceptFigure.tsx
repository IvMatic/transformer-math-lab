import type { SvgCoordinates } from "../../../lib/math/coordinates";
import { displacementBetween } from "../../../lib/math/displacement";
import { DISPLACEMENT_CONCEPT_EXAMPLES, type displacementConceptScene } from "../../../lib/activities/displacementConcept";
import CartesianPlane from "../../visualization/CartesianPlane";
import PointMarker from "../../visualization/PointMarker";
import VectorArrow from "../../visualization/VectorArrow";
import { displacementLabelPlacement } from "./displacementLabelPlacement";
import { DISPLACEMENT_PLANE, RETURN_DISPLACEMENT_PLANE } from "./displacementPlane";
import "./DiscoverDisplacementActivity.css";

/** Stateless scene rendering, reusable in the future Math workspace without
 * Explore controls, a playback clock, validation or a second mathematical state. */
export default function DisplacementConceptFigure({ scene, labels }: {
  scene: ReturnType<typeof displacementConceptScene>; labels?: Record<string, SvgCoordinates>;
}) {
  const { challenge, journey, index } = scene;
  const returning = !!challenge.reverseJourney;
  const plane = returning ? RETURN_DISPLACEMENT_PLANE : DISPLACEMENT_PLANE;
  const coordinates = plane.coordinates;
  const placements = labels ?? displacementLabelPlacement(challenge.start, challenge.end, coordinates, undefined, true, journey, plane);
  return (
      <svg className="discover-field discover-cartesian-field" viewBox={`0 0 ${plane.size} ${plane.size}`} preserveAspectRatio="xMidYMid meet" role="img"
        aria-label={`${DISPLACEMENT_CONCEPT_EXAMPLES[index].title}. ${returning ? "B is the initial position; A is the final position." : "A is the initial position; B is the final position."} The blue arrow shows displacement; the blue point follows the straight journey.`}>
        <CartesianPlane domain={plane.domain} coordinates={coordinates} showAxisArrowheads axisExtension={plane.axisExtension} labelInterval={plane.labelInterval} />
        <g className={returning ? "discover-destination" : "discover-initial"}><PointMarker position={challenge.start} coordinates={coordinates}
          color={returning ? "horizontal" : "inherit"} radius={returning ? 14 : 7} label={!returning || scene.showDestinationLabel ? "A" : undefined} labelPosition={placements.A} /></g>
        <g className={returning ? "discover-initial" : "discover-destination"}><PointMarker position={challenge.end} coordinates={coordinates}
          color={returning ? "inherit" : "horizontal"} radius={returning ? 7 : 14} label={returning || scene.showDestinationLabel ? "B" : undefined} labelPosition={placements.B} /></g>
        <g className="discover-initial"><PointMarker position={{ x: 0, y: 0 }} coordinates={coordinates} color="inherit" label="O" labelPosition={placements.O} /></g>
        {returning && <g className="discover-reference"><VectorArrow start={challenge.start} vector={displacementBetween(challenge.start, challenge.end)} coordinates={coordinates} color="inherit" /></g>}
        <VectorArrow start={scene.arrow.start} vector={scene.arrow.vector} coordinates={coordinates} />
        <PointMarker position={scene.arrow.end} coordinates={coordinates} radius={5} outlined />
      </svg>
  );
}
