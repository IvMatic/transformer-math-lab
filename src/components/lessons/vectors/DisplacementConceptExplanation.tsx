import { useMemo, useState } from "react";
import katex from "katex";
import type { CartesianConfig } from "../../../lib/math/coordinates";
import { displacementBetween } from "../../../lib/math/displacement";
import { DISCOVER_CHALLENGES, DISCOVER_DOMAIN } from "../../../lib/activities/discoverDisplacement";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import CartesianPlane from "../../visualization/CartesianPlane";
import PointMarker from "../../visualization/PointMarker";
import VectorArrow from "../../visualization/VectorArrow";
import { displacementLabelPlacement } from "./displacementLabelPlacement";
import "./DiscoverDisplacementActivity.css";

const ILLUSTRATIONS = [
  { label: "Horizontal", name: "Horizontal displacement", description: "In this example, the displacement points to the right." },
  { label: "Vertical", name: "Vertical displacement", description: "In this example, the displacement points upward." },
  { label: "Horizontal and vertical", name: "Combined horizontal and vertical displacement", description: "In this example, the displacement points to the right and upward." },
] as const;
const NOTATION = katex.renderToString(String.raw`\vec d=\overrightarrow{AB}.`, {
  displayMode: true, throwOnError: true, output: "htmlAndMathml",
});

interface Props {
  coordinates: CartesianConfig;
  canInteract: () => boolean;
  onReset: () => void;
  onContinue?: () => void;
}

/** Lesson-local conceptual illustration, not another assessed challenge. Only the
 * example index is state; mathematical geometry comes from the approved A1 data. */
export default function DisplacementConceptExplanation({ coordinates, canInteract, onReset, onContinue }: Props) {
  const [selected, setSelected] = useState(0);
  const challenge = DISCOVER_CHALLENGES[selected];
  const illustration = ILLUSTRATIONS[selected];
  const placements = useMemo(() => displacementLabelPlacement(challenge.start, challenge.end, coordinates), [challenge, coordinates]);
  function geometry(example: typeof challenge, labels = false) {
    return <>
      <g className="discover-initial"><PointMarker position={example.start} coordinates={coordinates} color="inherit" radius={7} label={labels ? "A" : undefined} labelPosition={labels ? placements.A : undefined} /></g>
      <g className="discover-destination"><PointMarker position={example.end} coordinates={coordinates} color="horizontal" radius={14} label={labels ? "B" : undefined} labelPosition={labels ? placements.B : undefined} /></g>
      <VectorArrow start={example.start} vector={displacementBetween(example.start, example.end)} coordinates={coordinates} />
    </>;
  }
  return <div className="displacement-concept"><ExploreActivityLayout instruction="What is displacement?"
    controls={<button type="button" onClick={() => { if (canInteract()) onReset(); }}>Start over</button>}
    primaryAction={onContinue ? { label: "Continue", onClick: () => { if (canInteract()) onContinue(); } } : undefined}>
    <p className="displacement-prose">When an object moves from an initial position (A) to a final position (B), we describe its overall change in position using a <strong>displacement vector</strong>.</p>
    <svg className="discover-field" viewBox="0 0 420 360" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label={`${illustration.name}. A is the initial position; B is the final position. The arrow points from A to B.`}>
      <CartesianPlane domain={DISCOVER_DOMAIN} coordinates={coordinates} showAxes={false} showTicks={false} showLabels={false} />
      {geometry(challenge, true)}
    </svg>
    <div className="discover-arrows" role="group" aria-label="Illustrate displacement">
      {ILLUSTRATIONS.map((item, index) => <button key={DISCOVER_CHALLENGES[index].id} type="button"
        aria-label={item.name} aria-pressed={selected === index} onClick={() => { if (canInteract()) setSelected(index); }}>
        <span>{item.label}</span>
        <svg viewBox="0 0 420 360" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">{geometry(DISCOVER_CHALLENGES[index])}</svg>
      </button>)}
    </div>
    <p className="displacement-prose" aria-live="polite" aria-atomic="true">{illustration.description}</p>
    <p className="displacement-prose">The arrow starts at (A) and points toward (B). Its direction tells us the direction of the change, and its length tells us how far apart the two positions are.</p>
    <p className="displacement-prose">We write this displacement as</p>
    <div className="discover-notation" dangerouslySetInnerHTML={{ __html: NOTATION }} />
  </ExploreActivityLayout></div>;
}
