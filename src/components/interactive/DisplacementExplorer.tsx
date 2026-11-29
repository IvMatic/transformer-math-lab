import { useEffect, useId, useReducer, useRef, type ReactNode } from "react";
import { addVectors } from "../../lib/math/vectors";
import {
  DISPLACEMENT, INITIAL_DISPLACEMENT_START, DISPLACEMENT_START_MIN,
  DISPLACEMENT_START_MAX, displacementReducer,
} from "../../lib/math/displacement";
import { DISPLACEMENT_PRESETS, displacementObservation, compactDisplacementObservation, type DisplacementPresetId } from "../../lib/learning/displacementGuidance";
import { mathToSvg } from "../../lib/math/coordinates";
import { useCoordinateDrag } from "../../hooks/useCoordinateDrag";
import CartesianPlane from "../visualization/CartesianPlane";
import VectorArrow from "../visualization/VectorArrow";
import PointMarker from "../visualization/PointMarker";
import DiscoverSection from "../learning/DiscoverSection";
import ExploreFurther, { type ExploreFurtherQuestionSet } from "../learning/ExploreFurther";
import "./DisplacementExplorer.css";

const COORDINATES = { originX: 200, originY: 200, scale: 30 };

export interface DisplacementExplorerProps {
  /** Optional shortcuts; they never gate interaction or lesson navigation. */
  showActions?: boolean;
  /** Authored exploration content, rendered beside the state owner without another island. */
  questionSets?: readonly ExploreFurtherQuestionSet<DisplacementPresetId>[];
  /** Phase-level section composition stays inside this existing state owner. */
  sectionIdPrefix?: string;
  investigationIntro?: string;
  children?: ReactNode;
  resetLabel?: string;
  /** Enable the Phase 1 sequential composition; defaults preserve other consumers. */
  sequential?: boolean;
  /** Compact visual-first surface; geometry and mathematical state are unchanged. */
  visual?: boolean;
}

export default function DisplacementExplorer({ showActions = false, questionSets, sectionIdPrefix, investigationIntro, children, resetLabel = "Reset position", sequential = false, visual = false }: DisplacementExplorerProps = {}) {
  if (visual && sequential) throw new Error("Choose visual or sequential displacement presentation, not both.");
  if (sequential && !sectionIdPrefix) throw new Error("Sequential displacement exploration requires a stable sectionIdPrefix.");
  const id = `displacement-${useId().replace(/:/g, "")}`;
  const [start, dispatch] = useReducer(displacementReducer, INITIAL_DISPLACEMENT_START);
  const rootRef = useRef<HTMLElement>(null);
  const end = addVectors(start, DISPLACEMENT);
  const observation = visual ? compactDisplacementObservation(start) : displacementObservation(start);
  const startSvg = mathToSvg(start, COORDINATES);
  const { dragging, handlers, cancel } = useCoordinateDrag({
    coordinates: COORDINATES,
    onChange: (point) => dispatch({ type: "set", start: point }),
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // LessonNavigation preserves mounted islands with hidden attributes. End only
    // the active gesture when hidden; preserve P so returning resumes the experiment.
    const stopIfHidden = () => { if (root.closest("[hidden]")) cancel(); };
    const observer = new MutationObserver(stopIfHidden);
    for (let element: HTMLElement | null = root; element; element = element.parentElement) {
      observer.observe(element, { attributes: true, attributeFilter: ["hidden"] });
    }
    stopIfHidden();
    return () => observer.disconnect();
  }, [cancel]);

  function applyPreset(actionId: DisplacementPresetId) {
    const action = DISPLACEMENT_PRESETS.find((preset) => preset.id === actionId);
    if (!action) return; // Unknown IDs never execute commands or alter state.
    if (visual && rootRef.current?.closest("[hidden]")) return;
    if (sequential) {
      const step = rootRef.current?.closest<HTMLElement>('[data-discover-step]');
      if (!step || step.hidden || step.getAttribute('data-step-active') !== 'true') {
        const host = rootRef.current?.closest<HTMLElement & { showDiscoverStep?: (id: string) => boolean }>('lesson-navigation');
        if (!host?.showDiscoverStep?.(`${sectionIdPrefix}-investigate`)) return;
      }
    }
    cancel();
    dispatch({ type: "set", start: action.parameters.start });
    if (visual && rootRef.current) {
      const details = rootRef.current.querySelector<HTMLDetailsElement>('[data-coordinate-details]');
      if (details) details.open = true;
      rootRef.current.focus({ preventScroll: true });
      rootRef.current.scrollIntoView({ block: 'start', behavior: 'auto' });
    }
  }

  function reset() {
    cancel();
    dispatch({ type: "reset" });
  }

  const Heading = sectionIdPrefix ? "h4" : "h3";
  const exploration = questionSets && <ExploreFurther questionSets={questionSets} onAction={applyPreset} showHeading={!sectionIdPrefix && !visual} />;
  const actions = showActions && <div className="displacement-actions" role="group" aria-label="Try a starting position">
    {DISPLACEMENT_PRESETS.map((action) => <button key={action.id} type="button" data-experiment-action={action.id} onClick={() => applyPreset(action.id)}>{action.label}</button>)}
  </div>;
  const observationText = <p className="displacement-observation" data-observation={observation.id} aria-live="off"><strong>Observation:</strong> {observation.text}</p>;
  const experiment = (
    <section className={`displacement-explorer${visual ? " displacement-visual" : ""}`} tabIndex={visual ? -1 : undefined} ref={rootRef} aria-labelledby={`${id}-heading`}>
      <Heading id={`${id}-heading`}>{visual ? "Move the arrow" : "Translate the displacement"}</Heading>
      <p id={`${id}-instructions`}>{sequential || visual ? (investigationIntro ?? "Drag or tap to move P, or use the sliders. Compare Q − P at different starting positions.") : "Drag P or tap a new starting position. The sliders provide a keyboard alternative."}</p>
      <p className="displacement-legend">Dashed: reference from the origin. Solid: translated displacement from P to Q.</p>
      <svg
        // Crop unused viewport padding without changing the Cartesian transform.
        // The [-5,5] grid stays at SVG [50,350]², with 25 units for labels.
        viewBox="25 25 350 350"
        preserveAspectRatio="xMidYMid meet"
        className={dragging ? "displacement-canvas is-dragging" : "displacement-canvas"}
        role="img"
        aria-label={`Starting point P (${start.x}, ${start.y}); ending point Q (${end.x}, ${end.y}); displacement (3, 2). Dashed reference starts at the origin; solid arrow runs from P to Q.`}
        aria-describedby={`${id}-instructions`}
        {...handlers}
      >
        <CartesianPlane
          domain={{ xMin: -5, xMax: 5, yMin: -5, yMax: 5 }}
          coordinates={COORDINATES} showTicks={false}
        />
        <g className="displacement-reference">
          <VectorArrow start={{ x: 0, y: 0 }} vector={DISPLACEMENT} coordinates={COORDINATES} />
        </g>
        <g className="displacement-translated">
          <VectorArrow start={start} vector={DISPLACEMENT} coordinates={COORDINATES} />
        </g>
        <circle className="displacement-hit-area" cx={startSvg.u} cy={startSvg.v} r="16" />
        <PointMarker position={start} coordinates={COORDINATES} radius={5} label="P" outlined />
        <PointMarker position={end} coordinates={COORDINATES} radius={3} label="Q" outlined />
      </svg>

      {!sequential && !visual && actions}
      <div className="displacement-controls">
        {(["x", "y"] as const).map((axis) => <label key={axis}>
          <span>Starting {axis === "x" ? "horizontal" : "vertical"} coordinate ({axis}): <strong>{start[axis]}</strong></span>
          <input
            type="range" min={DISPLACEMENT_START_MIN} max={DISPLACEMENT_START_MAX} step="1"
            value={start[axis]}
            onChange={(event) => {
              cancel();
              dispatch({ type: "component", axis, value: Number(event.target.value) });
            }}
          />
        </label>)}
      </div>
      <div className="displacement-result" aria-live={dragging ? "off" : "polite"} aria-atomic="true">
        {!visual && <><p>P = ({start.x}, {start.y})</p><p>Q = ({end.x}, {end.y})</p></>}
        <p><strong>Q − P = ({end.x - start.x}, {end.y - start.y})</strong></p>
      </div>
      {visual ? <>
        {observationText}
        <details className="displacement-tools" data-coordinate-details>
          <summary>Coordinates and experiment options</summary>
          <div className="displacement-coordinate-readings" aria-live={dragging ? "off" : "polite"} aria-atomic="true">
            <p>P = ({start.x}, {start.y})</p><p>Q = ({end.x}, {end.y})</p>
          </div>
          {actions}
        </details>
      </> : sequential ? <details className="displacement-tools"><summary>More experiment options</summary>{actions}{observationText}</details> : observationText}
      <button type="button" onClick={reset}>{resetLabel}</button>
      {!sectionIdPrefix && !visual && exploration}
    </section>
  );
  if (visual) return <>
    {experiment}
    {children}
    {exploration && <details className="displacement-explore-extension">
      <summary>Explore Further</summary>
      <p>Try in the experiment brings the visualization into view and opens its coordinate readings.</p>
      {exploration}
    </details>}
  </>;
  if (!sectionIdPrefix) return experiment;
  return <>
    <DiscoverSection kind="investigate" id={`${sectionIdPrefix}-investigate`} step={sequential}>
      {!sequential && investigationIntro && <p>{investigationIntro}</p>}
      {experiment}
    </DiscoverSection>
    {sequential ? <DiscoverSection kind="understand" id={`${sectionIdPrefix}-understand`} step>
      {children}
      {exploration && <details className="displacement-explore-extension"><summary>Explore Further</summary>
        <p>Try in the experiment opens Investigate before applying the selected action.</p>{exploration}
      </details>}
    </DiscoverSection> : children}
    {!sequential && exploration && <DiscoverSection kind="explore-further" id={`${sectionIdPrefix}-explore-further`}>{exploration}</DiscoverSection>}
  </>;
}
