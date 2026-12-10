import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useReducer, useRef } from "react";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import { useCoordinateDrag } from "../../../hooks/useCoordinateDrag";
import { useDirectionalKeyboard } from "../../../hooks/useDirectionalKeyboard";
import { mathToSvg } from "../../../lib/math/coordinates";
import { displacementBetween, displacementReveal } from "../../../lib/math/displacement";
import {
  DISCOVER_CHALLENGES, DISCOVER_DOMAIN, DISCOVER_STEP, DISCOVER_FEEDBACK, DISCOVER_REVEAL_DURATION_MS,
  createDiscoverDisplacementState, discoverDisplacementReducer, discoverArrowOptions, isDiscoverDisplacementComplete,
  type DiscoverCommand,
} from "../../../lib/activities/discoverDisplacement";
import type { VectorExploreActivityCallbacks } from "../../../lib/activities/vectorExploreSequence";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import CartesianPlane from "../../visualization/CartesianPlane";
import PointMarker from "../../visualization/PointMarker";
import VectorArrow from "../../visualization/VectorArrow";
import DisplacementConceptExplanation from "./DisplacementConceptExplanation";
import { displacementLabelPlacement } from "./displacementLabelPlacement";
import "./DiscoverDisplacementActivity.css";

const COORDINATES = { originX: 97.5, originY: 270, scale: 45 };
const ORIGIN = { x: 0, y: 0 };

/** EDU016-A1. One mathematical position and a separate educational state branch.
 * Answer validity is independent of the shared playback's presentation timeline. */
export default function DiscoverDisplacementActivity({ onCompletionChange, onContinue }: Partial<VectorExploreActivityCallbacks> = {}) {
  const id = `discover-displacement-${useId().replace(/:/g, "")}`;
  const [state, dispatch] = useReducer(discoverDisplacementReducer, undefined, createDiscoverDisplacementState);
  const rootRef = useRef<HTMLDivElement>(null);
  const pointRef = useRef<SVGGElement>(null);
  const { challengeIndex, stage, feedback, selectedArrow } = state.education;
  const challenge = DISCOVER_CHALLENGES[challengeIndex];
  const moving = stage === "move";
  const complete = isDiscoverDisplacementComplete(state);
  const previous = useRef({ challengeIndex, stage, run: state.run });
  const revealed = useRef<string | null>(null);
  const playback = useAnimationPlayback({ durationMs: DISCOVER_REVEAL_DURATION_MS, maxFrameMs: 100 });
  const { containerRef, play, pause, reset, seek } = playback;
  const setRoot = useCallback((node: HTMLDivElement | null) => {
    rootRef.current = node;
    containerRef(node);
  }, [containerRef]);
  useEffect(() => { onCompletionChange?.(complete); }, [complete, onCompletionChange]);

  function canInteract() {
    const root = rootRef.current, dialog = root?.closest("dialog");
    return !!root && root.isConnected && !root.closest("[hidden], [inert]") && !root.ownerDocument.hidden && (!dialog || dialog.open);
  }
  function canInteractWithCurrentStep() {
    const current = previous.current;
    return canInteract() && current.challengeIndex === challengeIndex && current.stage === stage && current.run === state.run;
  }
  function send(command: DiscoverCommand) {
    if (!canInteractWithCurrentStep()) return false;
    dispatch({ ...command, challengeId: challenge.id, run: state.run, stage });
    return true;
  }
  function submit(command: DiscoverCommand, resetTimeline = false) {
    if (send(command)) { cancel(); if (resetTimeline) reset(); }
  }
  const { svgRef, dragging, handlers, cancel } = useCoordinateDrag({
    coordinates: COORDINATES,
    onChange: point => { if (moving) send({ type: "move", point }); },
  });
  useDirectionalKeyboard({ activityRef: rootRef, keyboardTargetRef: pointRef, step: DISCOVER_STEP, enabled: stage !== "concept",
    onMove: displacement => { if (moving && canInteract()) { cancel(); send({ type: "translate", displacement }); } } });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let disposed = false;
    // This automatic feedback has no playback controls: interruption settles to
    // the equivalent final scene instead of leaving an unresumable partial arrow.
    const stopIfInactive = () => {
      if (!disposed && !canInteract()) { cancel(); if (stage === "explain") seek(1); }
    };
    const observer = new MutationObserver(stopIfInactive);
    for (let node: HTMLElement | null = root; node; node = node.parentElement) {
      observer.observe(node, { attributes: true, attributeFilter: ["hidden", "inert", "open"] });
    }
    stopIfInactive();
    root.ownerDocument.addEventListener("visibilitychange", stopIfInactive);
    return () => { disposed = true; observer.disconnect(); root.ownerDocument.removeEventListener("visibilitychange", stopIfInactive); };
  }, [cancel, stage, seek]);
  useEffect(() => {
    if (stage !== "explain") { reset(); return; }
    const token = `${state.run}:${challenge.id}`;
    const seen = revealed.current === token;
    revealed.current = token;
    const motion = typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let disposed = false;
    const finishIfReduced = () => { if (!disposed && motion?.matches) seek(1); };
    // Effect reconnection (including Strict Mode) never replays this answer.
    if (seen || !canInteract() || !motion || motion.matches ||
        typeof window.requestAnimationFrame !== "function" || typeof window.cancelAnimationFrame !== "function") seek(1);
    else play();
    motion?.addEventListener("change", finishIfReduced);
    return () => { disposed = true; motion?.removeEventListener("change", finishIfReduced); pause(); };
  }, [stage, challenge.id, state.run, play, pause, reset, seek]);
  useLayoutEffect(() => {
    const changed = previous.current.challengeIndex !== challengeIndex || previous.current.stage !== stage || previous.current.run !== state.run;
    previous.current = { challengeIndex, stage, run: state.run };
    if (!changed || !canInteract()) return;
    if (moving) pointRef.current?.focus({ preventScroll: true });
    else {
      const target = rootRef.current?.querySelector<HTMLButtonElement>(stage === "identify" ? "[data-arrow-choice]" : ".explore-activity-primary");
      (target ?? rootRef.current?.closest("dialog")?.querySelector<HTMLHeadingElement>(".learning-workspace-header h2"))?.focus({ preventScroll: true });
    }
  }, [challengeIndex, stage, state.run]);

  const point = mathToSvg(state.position, COORDINATES);
  const remaining = displacementBetween(state.position, challenge.end);
  const scene = displacementReveal(challenge.start, challenge.end, playback.position);
  const labels = useMemo(() => displacementLabelPlacement(challenge.start, challenge.end, COORDINATES,
    moving ? state.position : undefined, true), [challenge, moving, state.position]);
  const arrows = discoverArrowOptions(challengeIndex);
  // A common cropped viewBox preserves the same geometry for all answer diagrams.
  const screens = arrows.flatMap(arrow => [arrow.start, arrow.end]).map(position => mathToSvg(position, COORDINATES));
  const minU = Math.min(...screens.map(p => p.u)), maxU = Math.max(...screens.map(p => p.u));
  const minV = Math.min(...screens.map(p => p.v)), maxV = Math.max(...screens.map(p => p.v));
  const side = Math.max(maxU - minU, maxV - minV) + 48;
  const optionViewBox = `${(minU + maxU - side) / 2} ${(minV + maxV - side) / 2} ${side} ${side}`;
  const action = moving || stage === "identify" ? { label: "Check" as const, onClick: () => submit({ type: "check" }) }
    : stage === "arrived" || stage === "explain" ? { label: "Continue" as const, onClick: () => submit({ type: "continue" }, true) } : undefined;

  return <div className="discover-displacement" ref={setRoot} data-activity-id="EDU016-A1" data-challenge-id={stage === "concept" ? undefined : challenge.id}>
    {stage === "concept" ? <DisplacementConceptExplanation coordinates={COORDINATES} canInteract={canInteractWithCurrentStep}
      onReset={() => submit({ type: "reset" }, true)} onContinue={onContinue} /> : <ExploreActivityLayout instruction={moving ? challengeIndex === 0 ? "Now move the blue point from the marked start A to B." : "Move the blue point from the new start A to B."
      : stage === "identify" || stage === "explain" ? "Which arrow joins the actual start A to the actual finish B?" : "From the initial position to the final position"}
      primaryAction={action} controls={<button type="button" onClick={() => submit({ type: "reset" }, true)}>Start over</button>}
      feedback={feedback ? { status: feedback === "correct" || feedback === "arrived" ? "correct" : "incorrect", message: DISCOVER_FEEDBACK[feedback] } : null}>
      <p className="discover-caption" id={`${id}-help`}>{moving ? "Drag the point or use the arrow keys." : "A: initial position · B: final position"}</p>
      <p className="discover-sr-only" id={`${id}-relative`}>B is {remaining.x === 0 ? "horizontally aligned" : `to the ${remaining.x > 0 ? "right" : "left"}`} and {remaining.y === 0 ? "vertically aligned" : remaining.y > 0 ? "above" : "below"} the blue point.</p>
      <svg ref={svgRef} className={`discover-field${dragging ? " is-dragging" : ""}`} viewBox="0 0 420 360" preserveAspectRatio="xMidYMid meet"
        role="group" aria-label="Starting position A, destination B and the blue point" aria-describedby={`${id}-help`} {...handlers}
        onPointerDown={event => { if (moving && canInteract() && (event.target as Element).closest?.("[data-discover-handle]")) handlers.onPointerDown(event); }}>
        <CartesianPlane domain={DISCOVER_DOMAIN} coordinates={COORDINATES} showAxes={false} showTicks={false} showLabels={false} />
        <g className="discover-initial"><PointMarker position={challenge.start} coordinates={COORDINATES} color="inherit" radius={7} label="A" labelPosition={labels.A} /></g>
        <g className="discover-destination"><PointMarker position={challenge.end} coordinates={COORDINATES} color="horizontal" radius={14} label="B" labelPosition={labels.B} /></g>
        {(stage === "identify" || stage === "explain") && <g className="discover-initial"><PointMarker position={ORIGIN} coordinates={COORDINATES} color="inherit" label="O" labelPosition={labels.O} /></g>}
        <g ref={pointRef} data-discover-handle={moving || undefined} tabIndex={moving ? 0 : undefined} role="group" aria-label="Blue point" aria-describedby={`${id}-help ${id}-relative`}>
          {moving && <circle className="discover-hit" cx={point.u} cy={point.v} r="46" />}
          <PointMarker position={state.position} coordinates={COORDINATES} radius={moving ? 12 : 5} outlined />
        </g>
        {stage === "explain" && <VectorArrow start={scene.start} vector={scene.vector} coordinates={COORDINATES} />}
      </svg>
      {(stage === "identify" || stage === "explain") && <div className="discover-arrows" role="group" aria-label="Choose an arrow connecting the actual initial and final positions">
        {arrows.map((arrow, index) => <button key={arrow.id} type="button" data-arrow-choice={arrow.id} aria-pressed={selectedArrow === arrow.id} disabled={stage === "explain"}
          aria-label={`Arrow ${index + 1}: ${arrow.id === "forward" ? "from A to B" : arrow.id === "reverse" ? "from B to A" : "from the origin O, translated away from A and B"}`}
          onClick={() => { cancel(); send({ type: "choose", arrowId: arrow.id }); }}>
          <span>Arrow {index + 1}</span>
          <svg viewBox={optionViewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
            <g className="discover-initial"><PointMarker position={challenge.start} coordinates={COORDINATES} color="inherit" radius={7} /></g>
            <g className="discover-destination"><PointMarker position={challenge.end} coordinates={COORDINATES} color="horizontal" radius={14} /></g>
            <VectorArrow start={arrow.start} vector={displacementBetween(arrow.start, arrow.end)} coordinates={COORDINATES} />
          </svg>
        </button>)}
      </div>}
    </ExploreActivityLayout>}
  </div>;
}
