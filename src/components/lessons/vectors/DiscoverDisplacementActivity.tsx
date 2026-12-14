import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useReducer, useRef } from "react";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import { mathToSvg } from "../../../lib/math/coordinates";
import { displacementBetween, displacementReveal } from "../../../lib/math/displacement";
import {
  GROUP_A_START, GROUP_A_END, GROUP_A_ORIGIN, createDisplacementPrediction,
  displacementPredictionReducer, displacementPredictionOptions, displacementPredictionFeedback,
  type PredictionCommand, type PredictionDirection,
} from "../../../lib/activities/displacementPrediction";
import type { VectorExploreActivityCallbacks } from "../../../lib/activities/vectorExploreSequence";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import ExploreArrowPreview, { type ExplorePreviewPoint } from "../../learning/ExploreArrowPreview";
import CartesianPlane from "../../visualization/CartesianPlane";
import PointMarker from "../../visualization/PointMarker";
import VectorArrow from "../../visualization/VectorArrow";
import { ExploreChoiceTile, ExploreResetButton } from "../../learning/ExploreInputs";
import { displacementLabelPlacement } from "./displacementLabelPlacement";
import { DISPLACEMENT_PLANE, RETURN_DISPLACEMENT_PLANE } from "./displacementPlane";
import "./DiscoverDisplacementActivity.css";

// Reuse the main plane's existing marker classes and tokens by journey role.
// Origin radius 6 remains small at tile scale and visible above the 4.5-unit shaft.
const PREVIEW_MARKERS = {
  initial: { className: "discover-initial", color: "inherit" },
  destination: { className: "discover-destination", color: "horizontal" },
  origin: { className: "discover-initial", color: "inherit", radius: 6 },
} as const;

/** The same submitted-answer renderer/lifecycle serves outward and return questions.
 * It owns no journey dragging or lesson progress; only the selected arrow is submitted. */
export default function DiscoverDisplacementActivity({ direction = "outward", onCompletionChange, onContinue }: Partial<VectorExploreActivityCallbacks> & { direction?: PredictionDirection } = {}) {
  const id = `displacement-prediction-${useId().replace(/:/g, "")}`;
  const [state, dispatch] = useReducer(displacementPredictionReducer, direction, createDisplacementPrediction);
  const rootRef = useRef<HTMLDivElement>(null);
  const { stage, selection, submission } = state;
  const returning = state.direction === "return";
  const plane = returning ? RETURN_DISPLACEMENT_PLANE : DISPLACEMENT_PLANE;
  const coordinates = plane.coordinates;
  const previous = useRef({ stage, run: state.run, submissionId: submission?.id });
  const revealed = useRef<string | null>(null);
  const revealToken = submission ? `${state.direction}:${state.run}:${submission.id}` : null;
  const playback = useAnimationPlayback({ durationMs: 700, maxFrameMs: 100 });
  const { containerRef, play, pause, reset, seek } = playback;
  const setRoot = useCallback((node: HTMLDivElement | null) => { rootRef.current = node; containerRef(node); }, [containerRef]);
  const complete = stage === "evaluated" && submission?.correct === true;
  useEffect(() => { onCompletionChange?.(complete); }, [complete, onCompletionChange]);
  function canInteract() {
    const root = rootRef.current, dialog = root?.closest("dialog");
    return !!root && root.isConnected && !root.closest("[hidden], [inert]") && !root.ownerDocument.hidden && (!dialog || dialog.open);
  }
  function canInteractWithCurrentStep() {
    const current = previous.current;
    return canInteract() && current.stage === stage && current.run === state.run && current.submissionId === submission?.id;
  }
  function send(command: PredictionCommand, resetTimeline = false) {
    if (!canInteractWithCurrentStep()) return;
    dispatch({ ...command, run: state.run, stage });
    if (resetTimeline) reset();
  }
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let disposed = false;
    // This automatic feedback has no playback controls: interruption settles to
    // the equivalent final scene instead of leaving an unresumable partial arrow.
    const stopIfInactive = () => {
      if (!disposed && !canInteract()) { if (stage === "animating") seek(1); }
    };
    const observer = new MutationObserver(stopIfInactive);
    for (let node: HTMLElement | null = root; node; node = node.parentElement) {
      observer.observe(node, { attributes: true, attributeFilter: ["hidden", "inert", "open"] });
    }
    stopIfInactive();
    root.ownerDocument.addEventListener("visibilitychange", stopIfInactive);
    return () => { disposed = true; observer.disconnect(); root.ownerDocument.removeEventListener("visibilitychange", stopIfInactive); };
  }, [stage, seek]);
  useEffect(() => {
    if (!revealToken) { reset(); return; }
    const seen = revealed.current === revealToken;
    revealed.current = revealToken;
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
  }, [revealToken, play, pause, reset, seek]);
  useEffect(() => {
    if (stage === "animating" && submission && playback.position === 1 && revealed.current === revealToken) {
      // Also settles hidden/reduced-motion scenes. The reducer rejects obsolete
      // challenge, run, stage and attempt identities; playback never marks mastery.
      dispatch({ type: "finish", submissionId: submission.id, run: state.run, stage });
    }
  }, [stage, submission, playback.position, revealToken, state.run]);
  useLayoutEffect(() => {
    const changed = previous.current.stage !== stage || previous.current.run !== state.run;
    previous.current = { stage, run: state.run, submissionId: submission?.id };
    if (!changed || !canInteract()) return;
    const target = rootRef.current?.querySelector<HTMLButtonElement>(stage === "predict" ? "[data-arrow-choice]" : ".explore-activity-primary:not(:disabled)");
    (target ?? rootRef.current?.closest("dialog")?.querySelector<HTMLHeadingElement>(".learning-workspace-header h2"))?.focus({ preventScroll: true });
  }, [stage, state.run, submission?.id]);
  const arrow = submission?.arrow;
  const scene = arrow ? displacementReveal(arrow.start, arrow.end, stage === "evaluated" ? 1 : playback.position) : null;
  const labels = useMemo(() => displacementLabelPlacement(GROUP_A_START, GROUP_A_END, coordinates,
    undefined, true, arrow ?? { start: GROUP_A_START, end: GROUP_A_END }, plane), [coordinates, arrow, plane]);
  const options = displacementPredictionOptions();
  const previewPoints: readonly ExplorePreviewPoint[] = [
    { id: "initial", role: "initial", position: returning ? GROUP_A_END : GROUP_A_START, ...PREVIEW_MARKERS.initial },
    { id: "destination", role: "destination", position: returning ? GROUP_A_START : GROUP_A_END, ...PREVIEW_MARKERS.destination },
    { id: "origin", role: "origin", position: GROUP_A_ORIGIN, ...PREVIEW_MARKERS.origin },
  ];
  const screens = options.flatMap(option => [option.start, option.end]).map(point => mathToSvg(point, coordinates));
  const minU = Math.min(...screens.map(p => p.u)), maxU = Math.max(...screens.map(p => p.u));
  const minV = Math.min(...screens.map(p => p.v)), maxV = Math.max(...screens.map(p => p.v));
  // One common frame for every option. Twenty SVG units per side enclose the
  // 12-unit point radii/outline and the arrowhead without the old square padding.
  const optionViewBox = `${minU - 20} ${minV - 20} ${maxU - minU + 40} ${maxV - minV + 40}`;
  const message = displacementPredictionFeedback(state);
  const action = stage === "predict" || stage === "animating" ? { label: "Check" as const, disabled: stage === "animating" || !selection, onClick: () => send({ type: "check" }, true) }
    : !complete ? { label: "Try again" as const, onClick: () => send({ type: "retry" }, true) }
    : onContinue ? { label: "Continue" as const, onClick: () => { if (canInteractWithCurrentStep()) { reset(); onContinue(); } } } : undefined;
  return <div className="discover-displacement" ref={setRoot} data-step={returning ? "3" : "2"}>
    <ExploreActivityLayout instruction={returning ? "Which arrow brings you from B back to A?" : "Which arrow represents the change from A to B?"}
      hint={<span id={`${id}-help`}>{returning ? "Dashed arrow: the outward journey A → B." : "A: initial position · B: final position"}</span>}
      controls={<ExploreResetButton onReset={() => send({ type: "reset" }, true)} />}
      primaryAction={action} feedback={message ? { status: complete ? "correct" : "incorrect", message } : null}>
      <svg className="discover-field discover-cartesian-field" viewBox={`0 0 ${plane.size} ${plane.size}`} preserveAspectRatio="xMidYMid meet" role="img"
        aria-label={returning ? "Cartesian plane. Return from B to A; dashed arrow A to B is the outward reference." : "Cartesian plane with initial position A, final position B and origin O."} aria-describedby={`${id}-help`}>
        <CartesianPlane domain={plane.domain} coordinates={coordinates} showAxisArrowheads axisExtension={plane.axisExtension} labelInterval={plane.labelInterval} />
        <g className={returning ? "discover-destination" : "discover-initial"}><PointMarker position={GROUP_A_START} coordinates={coordinates} color={returning ? "horizontal" : "inherit"} radius={returning ? 14 : 7} label="A" labelPosition={labels.A} /></g>
        <g className={returning ? "discover-initial" : "discover-destination"}><PointMarker position={GROUP_A_END} coordinates={coordinates} color={returning ? "inherit" : "horizontal"} radius={returning ? 7 : 14} label="B" labelPosition={labels.B} /></g>
        <g className="discover-initial"><PointMarker position={GROUP_A_ORIGIN} coordinates={coordinates} color="inherit" label="O" labelPosition={labels.O} /></g>
        {returning && <g className="discover-reference"><VectorArrow start={GROUP_A_START} vector={displacementBetween(GROUP_A_START, GROUP_A_END)} coordinates={coordinates} color="inherit" /></g>}
        {scene && <VectorArrow start={scene.start} vector={scene.vector} coordinates={coordinates} />}
      </svg>
      <div className="discover-arrows" role="group" aria-label="Choose a displacement arrow">
        {options.map((option, index) => <ExploreChoiceTile key={option.id} data-arrow-choice={option.id} selected={selection === option.id} disabled={stage !== "predict"}
          aria-label={`Arrow ${index + 1}: ${option.id === "forward" ? "A to B" : option.id === "reverse" ? "B to A" : "O to B"}`}
          onClick={() => send({ type: "choose", id: option.id })}>
          <span>{option.id === "forward" ? "A → B" : option.id === "reverse" ? "B → A" : "O → B"}</span>
          <ExploreArrowPreview start={option.start} end={option.end} coordinates={coordinates} viewBox={optionViewBox}
            points={previewPoints} />
        </ExploreChoiceTile>)}
      </div>
    </ExploreActivityLayout>
  </div>;
}

export function IdentifyDisplacementActivity(props: VectorExploreActivityCallbacks) { return <DiscoverDisplacementActivity {...props} direction="outward" />; }
export function ReverseMovementActivity(props: VectorExploreActivityCallbacks) { return <DiscoverDisplacementActivity {...props} direction="return" />; }
