import { useEffect, useId, useReducer, useRef, type Dispatch } from "react";
import LearningWorkspace from "../../learning/LearningWorkspace";
import VectorArrow from "../../visualization/VectorArrow";
import PointMarker from "../../visualization/PointMarker";
import { useCoordinateDrag } from "../../../hooks/useCoordinateDrag";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import { mathToSvg } from "../../../lib/math/coordinates";
import { addVectors, type Vector2 } from "../../../lib/math/vectors";
import { createIntroductionState, introductionReducer, introductionVariation, displacementBetween, displacementReveal, destinationReached, type IntroductionState, type IntroductionAction } from "../../../lib/math/vectorIntroduction";
import "./VectorIntroductionExperience.css";

const COORDINATES = { originX: 300, originY: 200, scale: 45 };
const MOVES = [
  { label: "Move left", delta: { x: -0.25, y: 0 } }, { label: "Move right", delta: { x: 0.25, y: 0 } },
  { label: "Move up", delta: { x: 0, y: 0.25 } }, { label: "Move down", delta: { x: 0, y: -0.25 } },
] as const;

/** Spoken geometry, equivalent to the unnumbered visual plane. No hidden solution
 * or color-only dependency: a learner can reach the destination using these distances. */
export function describeMovement(vector: Readonly<Vector2>): string {
  const parts = [vector.x ? `${Math.abs(vector.x)} ${Math.abs(vector.x) === 1 ? "step" : "steps"} ${vector.x > 0 ? "right" : "left"}` : "",
    vector.y ? `${Math.abs(vector.y)} ${Math.abs(vector.y) === 1 ? "step" : "steps"} ${vector.y > 0 ? "up" : "down"}` : ""].filter(Boolean);
  return parts.length ? parts.join(" and ") : "no movement";
}

function MovementActivity({ kind, state, dispatch }: { kind: "movement" | "translation"; state: IntroductionState; dispatch: Dispatch<IntroductionAction> }) {
  const id = `intro-${kind}-${useId().replace(/:/g, "")}`;
  const example = introductionVariation(state[kind].variation);
  const translation = kind === "translation";
  const point = translation ? state.translation.start : state.movement.point;
  const vector = displacementBetween(example.start, example.destination);
  const rootRef = useRef<HTMLDivElement>(null);
  const { handlers, dragging, cancel } = useCoordinateDrag({ coordinates: COORDINATES,
    onChange: position => {
      if (!rootRef.current?.closest("[hidden]")) dispatch({ type: translation ? "translate" : "move", point: position });
    },
  });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const stopIfHidden = () => { if (root.closest("[hidden]")) cancel(); };
    const observer = new MutationObserver(stopIfHidden);
    for (let node: HTMLElement | null = root; node; node = node.parentElement) observer.observe(node, { attributes: true, attributeFilter: ["hidden"] });
    stopIfHidden();
    return () => observer.disconnect();
  }, [cancel]);
  const remaining = displacementBetween(point, example.destination);
  const reached = !translation && destinationReached(point, example.destination);
  const offset = displacementBetween(example.start, point);
  const reading = translation
    ? `Both arrows represent ${describeMovement(vector)}. ${offset.x === 0 && offset.y === 0 ? "Their starting positions currently coincide." : `The blue arrow starts ${describeMovement(offset)} from the reference start.`}`
    : reached ? "You reached the destination." : `The destination is ${describeMovement(remaining)} from the blue point.`;
  const screen = mathToSvg(point, COORDINATES);
  function move(delta: Readonly<Vector2>) { cancel(); dispatch({ type: translation ? "translate" : "move", point: addVectors(point, delta) }); }

  return <div className="vector-introduction-activity" ref={rootRef}>
    <p className="vector-introduction-guidance" id={`${id}-instructions`}>{translation
      ? "Drag the blue handle, tap a new position, or use the movement buttons. Move the arrow without changing its length or direction."
      : "Drag the blue point, tap a position, or use the movement buttons. The outlined destination stays in place."}</p>
    <svg className="vector-introduction-plane" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label={translation ? `Dashed reference arrow and solid movable arrow. ${reading}` : `Start, blue movable point and outlined destination. ${reading}`}
      aria-describedby={`${id}-instructions`} {...handlers}>
      {translation ? <>
        <g className="vector-introduction-reference"><VectorArrow start={example.start} vector={vector} coordinates={COORDINATES} color="horizontal" /></g>
        <PointMarker position={example.start} coordinates={COORDINATES} color="horizontal" label="Reference" radius={5} outlined />
        <VectorArrow start={point} vector={vector} coordinates={COORDINATES} />
      </> : <>
        <PointMarker position={example.start} coordinates={COORDINATES} color="inherit" label="Start" radius={6} outlined />
        <g className="vector-introduction-destination"><PointMarker position={example.destination} coordinates={COORDINATES} color="result" label="Destination" radius={12} outlined /></g>
      </>}
      <circle className="vector-introduction-hit" cx={screen.u} cy={screen.v} r="22" />
      <PointMarker position={point} coordinates={COORDINATES} radius={8} outlined />
      <text className="vector-introduction-handle-label" x={screen.u} y={screen.v + 30} textAnchor="middle">{translation ? "Move" : "You"}</text>
    </svg>
    <div className="vector-introduction-movement-controls" role="group" aria-label={translation ? "Move the entire blue arrow" : "Move the blue point"}>
      {MOVES.map(item => <button key={item.label} type="button" aria-label={`${item.label} a quarter step`} onClick={() => move(item.delta)}>{item.label}</button>)}
    </div>
    <p className="vector-introduction-reading" role="status" aria-live={dragging ? "off" : "polite"} aria-atomic="true">{reading}</p>
    {translation && <p className="vector-introduction-conclusion">The arrows represent the same free vector. Changing the starting position leaves their displacement unchanged. This picture illustrates the idea; it is not a proof.</p>}
    <div className="vector-introduction-optional">
      <button type="button" onClick={() => { cancel(); dispatch({ type: "variation", activity: kind }); }}>{`Try another ${translation ? "displacement" : "destination"}`}</button>
      <span>Optional · three curated examples. Movement stays within the visible area.</span>
    </div>
  </div>;
}

function DisplacementActivity({ start, end }: { start: Readonly<Vector2>; end: Readonly<Vector2> }) {
  const playback = useAnimationPlayback({ durationMs: 1800 });
  // An explicit change to the preceding experiment defines a new reveal, paused.
  // Navigating alone does not reset or replay the animation.
  useEffect(() => { playback.reset(); }, [start.x, start.y, end.x, end.y, playback.reset]);
  const scene = displacementReveal(start, end, playback.position);
  const vector = displacementBetween(start, end), zero = vector.x === 0 && vector.y === 0;
  return <div className="vector-introduction-activity" ref={playback.containerRef}>
    <p className="vector-introduction-guidance">These are your starting and ending positions from the movement activity.</p>
    <svg className="vector-introduction-plane" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label={zero ? "The point is still at its starting position: no displacement and no arrow direction." : `An arrow from your start to your end represents ${describeMovement(vector)}. The animation reveals the straight arrow, not the path taken.`}>
      {!zero && playback.position > 0 && <VectorArrow start={scene.start} vector={scene.vector} coordinates={COORDINATES} />}
      <PointMarker position={start} coordinates={COORDINATES} color="inherit" label="Start" radius={6} outlined />
      {!zero && <PointMarker position={end} coordinates={COORDINATES} label="End" radius={8} outlined />}
    </svg>
    <div className="vector-introduction-playback" role="group" aria-label="Arrow reveal controls">
      <button type="button" disabled={zero} onClick={playback.status === "playing" ? playback.pause : playback.status === "completed" ? playback.replay : playback.play}>
        {playback.status === "playing" ? "Pause arrow" : playback.status === "completed" ? "Replay arrow" : "Play arrow"}
      </button>
      <button type="button" disabled={zero} onClick={() => playback.seek(1)}>Show whole arrow</button>
    </div>
    <p className="vector-introduction-conclusion">{zero
      ? "Your point has not moved from the start. There is no displacement, so no direction is assigned. Go back and move the point to explore a nonzero displacement."
      : "Displacement describes the change from start to end, regardless of the path taken. A geometric vector represents this displacement with an arrow: its length and direction matter."}</p>
    <p className="vector-introduction-guidance">You can reveal the whole arrow without animation. Reduced-motion preferences pause playback and keep this manual control available.</p>
  </div>;
}

/** One local React owner links movement to its arrow. No cross-island messaging,
 * routing, generated activities or replacement mathematical engine. */
export default function VectorIntroductionExperience() {
  const [state, dispatch] = useReducer(introductionReducer, undefined, createIntroductionState);
  const movement = introductionVariation(state.movement.variation);
  return <LearningWorkspace title="What Is a Vector?" activities={[
    { id: "experience-movement", instruction: "Move the blue point to the destination.", content: <MovementActivity kind="movement" state={state} dispatch={dispatch} /> },
    { id: "represent-displacement", instruction: "An arrow can represent your displacement.", content: <DisplacementActivity start={movement.start} end={state.movement.point} /> },
    { id: "equivalent-vectors", instruction: "Move the entire blue arrow to another position.", content: <MovementActivity kind="translation" state={state} dispatch={dispatch} /> },
  ]} />;
}
