import type { freeVectorConceptScene } from "../../../lib/activities/displacementConcept";
import CartesianPlane from "../../visualization/CartesianPlane";
import VectorArrow from "../../visualization/VectorArrow";
import { DISPLACEMENT_PLANE } from "./displacementPlane";
import "./FreeVectorConceptFigure.css";

/** Stateless central illustration: mathematical geometry is supplied by the
 * deterministic scene function, so Math can later reuse the same figure. */
export default function FreeVectorConceptFigure({ scene }: { scene: ReturnType<typeof freeVectorConceptScene> }) {
  return <svg className="free-vector-concept-figure" viewBox="0 0 456 456" preserveAspectRatio="xMidYMid meet" role="img"
    aria-label="Three blue arrows at different starting positions, each representing five units right and three units up. They represent the same free vector.">
    <CartesianPlane domain={DISPLACEMENT_PLANE.domain} coordinates={DISPLACEMENT_PLANE.coordinates}
      labelInterval={2} showTicks={false} axisLabels={{ x: "", y: "" }} />
    {scene.map((arrow, index) => arrow.visible && <VectorArrow key={index} start={arrow.start} vector={arrow.vector} coordinates={DISPLACEMENT_PLANE.coordinates} />)}
  </svg>;
}
