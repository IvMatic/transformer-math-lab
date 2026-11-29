import { addVectors, standardBasisComponents } from "../../../lib/math/vectors";
import { DISPLACEMENT } from "../../../lib/math/displacement";
import { mathToSvg } from "../../../lib/math/coordinates";
import CartesianPlane from "../../visualization/CartesianPlane";
import VectorArrow from "../../visualization/VectorArrow";
import PointMarker from "../../visualization/PointMarker";
import "./DisplacementIllustration.css";

export type DisplacementIllustrationKind = "position" | "displacement" | "components" | "translated";
export interface DisplacementIllustrationProps { readonly kind: DisplacementIllustrationKind }

const coordinates = { originX: 50, originY: 190, scale: 40 };
const start = Object.freeze({ x: 1, y: 1 });
const end = addVectors(start, DISPLACEMENT);
const components = standardBasisComponents(DISPLACEMENT);
const corner = addVectors(start, components.horizontal);
const captions = {
  position: "A point P marks a position: here, P = (1, 1).",
  displacement: "An arrow from P to Q shows a displacement.",
  components: "From P to Q: 3 units right, then 2 units up.",
  translated: "Different positions can represent the same displacement: three units right and two up.",
} as const;

/** Original, static teaching diagrams—not a second live experiment. All positions
 * use the shared uniform transform; endpoints use the existing vector operations.
 * Astro renders these without a client directive or additional interaction state.
 */
export default function DisplacementIllustration({ kind }: DisplacementIllustrationProps) {
  if (!Object.hasOwn(captions, kind)) throw new Error("Unknown displacement illustration kind.");
  if (kind === "translated") {
    const reference = { x: 0, y: 0 }, translated = { x: 1, y: -1 };
    const config = { originX: 65, originY: 160, scale: 40 };
    return <figure className="displacement-illustration displacement-illustration-wide" data-illustration={kind}>
      <svg viewBox="0 0 310 255" preserveAspectRatio="xMidYMid meet" role="img"
        aria-label="Equal free displacements: dashed reference from P=(0,0) to Q=(3,2), solid arrow from P′=(1,−1) to Q′=(4,1). Both arrows move 3 units right and 2 up.">
        <CartesianPlane domain={{xMin:-0.5,xMax:5,yMin:-1.5,yMax:3}} coordinates={config} showGrid={false} showTicks={false} showLabels={false} />
        <g className="displacement-story-reference"><VectorArrow start={reference} vector={DISPLACEMENT} coordinates={config} /></g>
        <VectorArrow start={translated} vector={DISPLACEMENT} coordinates={config} />
        <PointMarker position={reference} coordinates={config} label="P" radius={4} outlined />
        <PointMarker position={addVectors(reference, DISPLACEMENT)} coordinates={config} label="Q" radius={4} outlined />
        <PointMarker position={translated} coordinates={config} label="P′" radius={4} outlined />
        <PointMarker position={addVectors(translated, DISPLACEMENT)} coordinates={config} label="Q′" radius={4} outlined />
      </svg>
      <figcaption>{captions[kind]}</figcaption>
    </figure>;
  }
  const p = mathToSvg(start, coordinates), q = mathToSvg(end, coordinates), c = mathToSvg(corner, coordinates);
  const horizontalLabel = mathToSvg({x:(start.x+corner.x)/2,y:start.y-0.55},coordinates);
  const verticalLabel = mathToSvg({x:end.x+0.3,y:(start.y+end.y)/2},coordinates);
  return <figure className="displacement-illustration" data-illustration={kind}>
    <svg viewBox="0 0 300 225" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label={kind === "position" ? "A point P at (1,1) in a Cartesian plane." : kind === "components"
        ? "Displacement from P=(1,1) to Q=(4,3), with a solid horizontal leg of 3 and a dashed vertical leg of 2."
        : "An arrow from P=(1,1) to Q=(4,3) represents their displacement."}>
      <CartesianPlane domain={{xMin:-0.5,xMax:5,yMin:-0.5,yMax:4}} coordinates={coordinates} showGrid={false} showTicks={false} showLabels={false} />
      {kind === "components" && <g className="displacement-story-components">
        <line x1={p.u} y1={p.v} x2={c.u} y2={c.v} />
        <line x1={c.u} y1={c.v} x2={q.u} y2={q.v} strokeDasharray="5 4" />
        <text x={horizontalLabel.u} y={horizontalLabel.v} textAnchor="middle">3 right</text>
        <text x={verticalLabel.u} y={verticalLabel.v}>2 up</text>
      </g>}
      {kind !== "position" && <VectorArrow start={start} vector={DISPLACEMENT} coordinates={coordinates} />}
      <PointMarker position={start} coordinates={coordinates} radius={5} label="P" outlined />
      {kind !== "position" && <PointMarker position={end} coordinates={coordinates} radius={4} label="Q" outlined />}
    </svg>
    <figcaption>{captions[kind]}</figcaption>
  </figure>;
}
