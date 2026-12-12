import { useEffect, useMemo, useState, type ReactNode } from "react";
import katex from "katex";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import { displacementBetween } from "../../../lib/math/displacement";
import { DISPLACEMENT_CONCEPT_DURATION_MS, DISPLACEMENT_CONCEPT_EXAMPLES, displacementConceptScene } from "../../../lib/activities/displacementConcept";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import CartesianPlane from "../../visualization/CartesianPlane";
import PointMarker from "../../visualization/PointMarker";
import VectorArrow from "../../visualization/VectorArrow";
import { displacementLabelPlacement } from "./displacementLabelPlacement";
import { DISPLACEMENT_PLANE, RETURN_DISPLACEMENT_PLANE } from "./displacementPlane";
import "./DiscoverDisplacementActivity.css";

const notation = (returning: boolean) => katex.renderToString(returning ? String.raw`\vec d=\overrightarrow{BA}.` : String.raw`\vec d=\overrightarrow{AB}.`, {
  displayMode: true, throwOnError: true, output: "htmlAndMathml",
});
const NOTATION = [notation(false), notation(true)];

/** One central scene. Mathematics and timeline-to-scene calculation can also be
 * reused in Math; this wrapper supplies only Explore prose and manual controls. */
export default function DisplacementConceptExplanation({ canInteract, onContinue, resetControl }: {
  canInteract: () => boolean;
  onContinue?: () => void;
  resetControl?: ReactNode;
}) {
  const playback = useAnimationPlayback({ durationMs: DISPLACEMENT_CONCEPT_DURATION_MS, maxFrameMs: 100 });
  const [reducedMotion, setReducedMotion] = useState(false);
  // Initial/manual Reset shows a complete first example, including before hydration.
  const position = playback.position === 0 && playback.status === "paused" ? 0.25 : playback.position;
  const scene = displacementConceptScene(position);
  const { challenge, journey, index } = scene;
  const returning = !!challenge.reverseJourney;
  const plane = returning ? RETURN_DISPLACEMENT_PLANE : DISPLACEMENT_PLANE;
  const coordinates = plane.coordinates;
  const placements = useMemo(() => displacementLabelPlacement(challenge.start, challenge.end, coordinates,
    undefined, true, journey, plane), [challenge, coordinates, plane]);
  const { seek } = playback;
  useEffect(() => {
    const motion = typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let disposed = false;
    const sync = () => {
      if (disposed) return;
      setReducedMotion(!motion || motion.matches);
      if (!motion || motion.matches) seek((index + 1) / 4);
    };
    sync(); motion?.addEventListener("change", sync);
    return () => { disposed = true; motion?.removeEventListener("change", sync); };
  }, [index, seek]);
  return <div className="displacement-concept" ref={playback.containerRef}>
    <ExploreActivityLayout instruction="Understanding displacement" controls={resetControl}
      primaryAction={onContinue ? { label: "Continue", onClick: () => { if (canInteract()) onContinue(); } } : undefined}>
      <p className="displacement-prose">Movement takes an object from an initial position to a final position. A <strong>displacement vector</strong> describes that directed change.</p>
      <svg className="discover-field discover-cartesian-field" viewBox="0 0 440 440" preserveAspectRatio="xMidYMid meet" role="img"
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
      <div className="displacement-concept-options" role="group" aria-label="Explore the journeys">
        {DISPLACEMENT_CONCEPT_EXAMPLES.map((example, i) => <button key={example.title} type="button" aria-pressed={i === index}
          onClick={() => { if (canInteract()) seek((i + 1) / 4); }}>{example.title}</button>)}
      </div>
      {!reducedMotion && <div className="displacement-concept-playback" role="group" aria-label="Explanation playback">
        <button type="button" onClick={() => { if (canInteract()) { if (playback.status === "playing") playback.pause(); else if (playback.position === 1) playback.replay(); else playback.play(); } }}>{playback.status === "playing" ? "Pause" : "Play"}</button>
        <button type="button" onClick={() => { if (canInteract()) playback.replay(); }}>Replay all</button>
      </div>}
      <p className="displacement-prose" aria-live="polite" aria-atomic="true">{DISPLACEMENT_CONCEPT_EXAMPLES[index].description}</p>
      <p className="displacement-prose">The arrow starts at the initial position and points toward the final position. Its direction shows the direction of the change, and its length shows how far apart the positions are.</p>
      <div className="discover-notation" aria-hidden={!scene.showNotation || undefined}>
        {scene.showNotation && <><p className="displacement-prose">We write this displacement as</p><div dangerouslySetInnerHTML={{ __html: NOTATION[returning ? 1 : 0] }} /></>}
      </div>
    </ExploreActivityLayout>
  </div>;
}
