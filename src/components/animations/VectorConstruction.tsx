import { useId } from "react";
import { vectorConstructionScene, type VectorConstructionSegment } from "../../lib/math/vectorConstruction";
import { mathToSvg } from "../../lib/math/coordinates";
import { useAnimationPlayback } from "../../hooks/useAnimationPlayback";
import CartesianPlane from "../visualization/CartesianPlane";
import VectorArrow from "../visualization/VectorArrow";
import PointMarker from "../visualization/PointMarker";
import "./VectorConstruction.css";

const VECTOR = Object.freeze({ x: 3, y: 2 });
const COORDINATES = { originX: 110, originY: 200, scale: 30 };
const STEPS = [
  { title: "Start at the origin", description: "We begin at the point (0, 0)." },
  { title: "Horizontal displacement", description: "Move three units to the right." },
  { title: "Vertical displacement", description: "Move two units upward." },
  { title: "The resulting vector", description: "The blue arrow represents the total displacement." },
];

function revealed(segment: VectorConstructionSegment) {
  return segment.progress > 0 && (segment.start.x !== segment.end.x || segment.start.y !== segment.end.y);
}

/** Composes scene mathematics, browser playback and stateless SVG primitives.
 * No local clock, timeline state or component-path calculation is retained here.
 */
export default function VectorConstruction() {
  const id = `vector-construction-${useId().replace(/:/g, "")}`;
  const playback = useAnimationPlayback({ durationMs: 4500, maxFrameMs: 100 });
  const scene = vectorConstructionScene(VECTOR, 3 * playback.position);
  const step = STEPS[scene.stage];
  const playing = playback.status === "playing";
  const complete = playback.status === "completed";
  const horizontalLabel = mathToSvg({
    x: (scene.horizontal.start.x + scene.horizontal.end.x) / 2,
    y: scene.horizontal.end.y,
  }, COORDINATES);
  const verticalLabel = mathToSvg({
    x: scene.vertical.end.x,
    y: (scene.vertical.start.y + scene.vertical.end.y) / 2,
  }, COORDINATES);

  function componentLine(segment: VectorConstructionSegment, className: string) {
    if (!revealed(segment)) return null;
    const start = mathToSvg(segment.start, COORDINATES);
    const end = mathToSvg(segment.end, COORDINATES);
    return <line className={className} x1={start.u} y1={start.v} x2={end.u} y2={end.v} />;
  }

  return <section className="vector-construction" ref={playback.containerRef} aria-labelledby={`${id}-heading`}>
    <header className="vc-header">
      <h3 id={`${id}-heading`}>Construct a Vector</h3>
      <span>Step {scene.stage + 1} of 4</span>
    </header>
    <progress className="vc-progress" value={playback.position} max="1" aria-label="Animation progress" />
    <div className="vc-explanation">
      <h4>{step.title}</h4>
      <p>{step.description}</p>
    </div>
    <div className="vc-equation" aria-label="Vector v equals (3, 2)">
      <span className="vc-vector-symbol">v =</span>
      <div className="vc-matrix"><span className="vc-horizontal">{VECTOR.x}</span><span className="vc-vertical">{VECTOR.y}</span></div>
    </div>
    <svg viewBox="0 0 340 280" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label={`Construction of a vector with horizontal component 3 and vertical component 2. ${step.title}. Moving point (${scene.point.x}, ${scene.point.y}).`}>
      <CartesianPlane domain={{ xMin: -3, xMax: 7, yMin: -2, yMax: 6 }} coordinates={COORDINATES} showTicks={false} labelInset={1} />
      {componentLine(scene.horizontal, "vc-horizontal-line")}
      {scene.horizontal.progress === 1 && <text x={horizontalLabel.u} y={horizontalLabel.v - 13} textAnchor="middle" className="vc-horizontal-label">+3</text>}
      {componentLine(scene.vertical, "vc-vertical-line")}
      {scene.vertical.progress === 1 && <text x={verticalLabel.u + 12} y={verticalLabel.v + 5} className="vc-vertical-label">+2</text>}
      <g className="vc-resultant">
        {revealed(scene.resultant) && <VectorArrow start={scene.resultant.start} vector={scene.resultant.end}
          coordinates={COORDINATES} label={scene.progress === 3 ? "(3, 2)" : undefined} />}
      </g>
      <PointMarker position={scene.point} coordinates={COORDINATES} radius={4.5} />
    </svg>
    <p className="vc-instructions" id={`${id}-instructions`}>Play the construction, or inspect it with Previous, Next step and the timeline. With reduced motion enabled, use these manual controls.</p>
    <div className="vc-playback">
      <button type="button" onClick={playing ? playback.pause : complete ? playback.replay : playback.play}>
        {playing ? "Pause" : complete ? "Replay" : "Play"}
      </button>
      <button type="button" onClick={playback.reset}>Reset</button>
    </div>
    <label className="vc-timeline" htmlFor={`${id}-timeline`}>
      Construction timeline
      <input id={`${id}-timeline`} type="range" min="0" max="1" step="any" value={playback.position}
        aria-describedby={`${id}-instructions`} aria-valuetext={`Step ${scene.stage + 1} of 4: ${step.title}`}
        onChange={(event) => playback.seek(Number(event.target.value))} />
    </label>
    <div className="vc-navigation">
      <button type="button" disabled={scene.progress === 0}
        onClick={() => playback.seek((Math.ceil(scene.progress) - 1) / 3)}>← Previous</button>
      <button type="button" disabled={scene.progress === 3}
        onClick={() => playback.seek((Math.floor(scene.progress) + 1) / 3)}>Next step →</button>
    </div>
  </section>;
}
