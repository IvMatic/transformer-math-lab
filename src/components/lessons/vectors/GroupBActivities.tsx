import { useEffect, useLayoutEffect, useReducer, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useExploreReveal } from "../../../hooks/useExploreReveal";
import { mathematicalMovementDuration } from "../../../lib/animation/mathematicalTiming";
import { useDisplacementPreview } from "../../../hooks/useDisplacementPreview";
import { displacementBetween } from "../../../lib/math/displacement";
import { exploreExplanation } from "../../../lib/activities/exploreLessonTemplates";
import type { ExploreStep } from "../../../lib/activities/exploreLessonSpec";
import ExploreConceptText from "./ExploreConceptText";
import { equivalentDisplacementScene } from "../../../lib/math/componentConstruction";
import { COMPONENT_VALUES, DESTINATIONS, REFERENCE_VECTOR, SIGNED_VECTORS, createGroupBState, groupBFeedback, groupBReady, groupBReducer, type GroupBCommand, type GroupBKind } from "../../../lib/activities/vectorComponents";
import { displacementChoices, HORIZONTAL_DISPLACEMENT, VERTICAL_DISPLACEMENT, BOTH_COMPONENTS_DISPLACEMENT, REVERSE_DISPLACEMENT, MULTIPLE_POINTS_DISPLACEMENT, displacementDraftVector, type DisplacementActivityConfig } from "../../../lib/activities/displacementActivity";
import type { VectorExploreActivityCallbacks } from "../../../lib/activities/vectorExploreSequence";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import { ExploreChoiceTile, ExploreComponentSlots, ExploreNumberTiles, ExploreResetButton } from "../../learning/ExploreInputs";
import { ComponentPredictionFigure, ConfiguredDisplacementFigure, EquivalentDisplacementFigure, DestinationFigure, SignedVectorsFigure, VectorNotation, pair, SIGNED_CANDIDATE_CLASSES } from "./GroupBFigures";
import "./DiscoverDisplacementActivity.css";
import "./FreeVectorConceptFigure.css";
import "./GroupBActivities.css";

type Props = Partial<VectorExploreActivityCallbacks>;
const QUESTIONS = {
  components: "How much must the point move horizontally and vertically?",
  signed: "Which vectors describe movement to the left without moving up or down?",
  destination: "Apply the same vector from the new starting position. Where will you arrive?",
};

/** Configured displacement and retained v2.1 challenges share one lifecycle. Mathematical
 * drafts/reducers and shared playback remain independent of this presentation. */
export function GroupBChallenge({ kind, configuration, renderFigure, onCompletionChange, onContinue }: Props & { kind: GroupBKind; configuration?: DisplacementActivityConfig; renderFigure?: (props: ComponentProps<typeof ConfiguredDisplacementFigure>) => ReactNode }) {
  const [state, dispatch] = useReducer((current: ReturnType<typeof createGroupBState>, action: Parameters<typeof groupBReducer>[1]) => groupBReducer(current, action, configuration), kind, value => createGroupBState(value, configuration));
  const { draft, submission, stage } = state;
  const complete = stage === "evaluated" && submission?.correct === true;
  const token = submission ? `${configuration?.id ?? draft.kind}:${state.run}:${submission.id}` : null;
  const zero = !!submission && submission.kind !== "signed" && submission.vector.x === 0 && submission.vector.y === 0;
  const movementDuration = submission && submission.kind !== "signed" ? mathematicalMovementDuration(submission.vector) : 0;
  // The adapter requires a positive config even when idle/zero; zero movement is
  // settled statically by the existing reveal composition, never played for 1ms.
  const reveal = useExploreReveal(token, draft.kind === "components" ? movementDuration || 1 : 700, zero);
  const livePreview = useDisplacementPreview({
    vector: configuration && draft.kind === "components" ? displacementDraftVector(configuration, draft.values) : null,
    enabled: configuration?.animatePreview === true, suspended: stage !== "predict", run: state.run,
    active: reveal.active, baseRef: reveal.ref,
  });
  const committed = useRef(state);
  useLayoutEffect(() => { committed.current = state; }, [state]);
  useEffect(() => { onCompletionChange?.(complete); }, [complete, onCompletionChange]);
  useEffect(() => {
    if (reveal.settled && stage === "animating" && submission) dispatch({ type: "finish", id: submission.id, stage, run: state.run });
  }, [reveal.settled, stage, submission, state.run]);
  function active() { return reveal.active() && committed.current.run === state.run && committed.current.stage === stage && committed.current.submission === submission; }
  function send(command: GroupBCommand) {
    if (!active()) return;
    if (command.type === "check" || command.type === "reset" || command.type === "retry") livePreview.pause();
    if (command.type === "reset" || command.type === "retry") { reveal.pause(); reveal.reset(); }
    dispatch({ ...command, run: state.run, stage });
  }
  const previousStage = useRef(stage);
  const element = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (previousStage.current !== stage && reveal.active()) {
      const selector = stage === "predict" ? "button:not(:disabled)" : ".explore-activity-primary:not(:disabled)";
      (element.current?.querySelector<HTMLButtonElement>(selector) ?? element.current?.closest("dialog")?.querySelector<HTMLHeadingElement>(".learning-workspace-header h2"))?.focus({ preventScroll: true });
    }
    previousStage.current = stage;
  }, [stage, reveal.active]);
  const locked = stage !== "predict", position = stage === "evaluated" ? 1 : reveal.position;
  const message = groupBFeedback(state, configuration);
  const action = stage === "predict" || stage === "animating" ? { label: "Check" as const, disabled: locked || !groupBReady(draft, configuration), onClick: () => send({ type: "check" }) }
    : !complete ? { label: "Try again" as const, onClick: () => send({ type: "retry" }) }
    : onContinue ? { label: "Continue" as const, onClick: () => { if (active()) { reveal.pause(); onContinue(); } } } : undefined;
  const geometry = submission && submission.kind !== "signed" ? submission : null;
  return <div className={`discover-displacement group-b-activity${configuration ? " configured-displacement" : ""}`} ref={livePreview.ref}>
    <div className="group-b-content" ref={element}>
      <ExploreActivityLayout instruction={configuration?.question ?? QUESTIONS[draft.kind]} primaryAction={action}
        feedback={message ? { status: complete ? "correct" : "incorrect", message } : null}
        controls={<ExploreResetButton onReset={() => send({ type: "reset" })} />}
        hint={configuration ? configuration.hint ?? `Choose the ${configuration.components[0].kind === "editable" ? "horizontal" : "vertical"} change. The other component is fixed at zero. Preview your arrow, then Check to move the point.` : draft.kind === "components" ? "Enter horizontal, then vertical change. Orange dashed arrow: reference. Teal/violet guides show coordinate differences, not a travelled path."
          : draft.kind === "signed" ? "In (x, y), x is horizontal change and y is vertical change. Select all that apply; distance is unrestricted."
          : "Start at A = (−3, 3). Orange dashed arrow: required reference. Blue arrow after Check: your submitted change."}>
        {draft.kind === "components" && <>
          {configuration && renderFigure ? renderFigure({ submission: geometry, position, configuration, values: draft.values, preview: livePreview.preview })
            : <ComponentPredictionFigure submission={geometry} position={position} configuration={configuration} values={draft.values} preview={livePreview.preview} />}
          <div className="group-b-components">
            <div className="group-b-slots"><span>Change =</span><ExploreComponentSlots values={draft.values} activeIndex={draft.active} onActivate={index => send({ type: "slot", index })} disabled={locked}
              format={configuration?.notation ?? (configuration ? "pair" : "column")} fixed={configuration ? [configuration.components[0].kind === "fixed", configuration.components[1].kind === "fixed"] : undefined}
              label={configuration ? configuration.notation === "column" ? "Displacement column: horizontal change above vertical change" : "Displacement: horizontal change, then vertical change" : "Horizontal change above vertical change"} /></div>
            <ExploreNumberTiles values={configuration ? displacementChoices(configuration.components[draft.active]) : COMPONENT_VALUES} value={draft.values[draft.active]} onChange={value => send({ type: "component", value })} disabled={locked} label={`Choose ${draft.active === 0 ? "horizontal" : "vertical"} change`} />
          </div>
        </>}
        {draft.kind === "signed" && <>
          <SignedVectorsFigure selected={submission?.kind === "signed" ? submission.selected : draft.selected} locked={locked} onSelect={id => send({ type: "toggle", id })} position={position} submitted={submission !== null} />
          <div className="group-b-options" role="group" aria-label="Select every vector pointing left without vertical change">
            {SIGNED_VECTORS.map((option, i) => <ExploreChoiceTile key={option.id} className={`group-b-candidate-tile ${SIGNED_CANDIDATE_CLASSES[i]}`} data-group-b-choice={option.id} selected={draft.selected.includes(option.id)} disabled={locked} onClick={() => send({ type: "toggle", id: option.id })} aria-label={`Vector ${i + 1}: ${pair(option.vector)}`}><span className="group-b-candidate-label">{i + 1}. {pair(option.vector)}</span></ExploreChoiceTile>)}
          </div>
        </>}
        {draft.kind === "destination" && <>
          <div className="group-b-reference-notation"><VectorNotation vector={REFERENCE_VECTOR} /></div>
          <DestinationFigure selected={draft.selected} locked={locked} onSelect={id => send({ type: "destination", id })} submission={geometry} position={position} evaluated={stage === "evaluated"} />
          <div className="group-b-options" role="group" aria-label="Choose a destination">
            {DESTINATIONS.map((option, i) => <ExploreChoiceTile key={option.id} data-group-b-choice={option.id} selected={draft.selected === option.id} disabled={locked} onClick={() => send({ type: "destination", id: option.id })} aria-label={`Destination ${i + 1}: ${pair(option.point)}`}>{i + 1}. {pair(option.point)}</ExploreChoiceTile>)}
          </div>
        </>}
        {stage === "evaluated" && geometry && <div className="group-b-result">{!configuration && <VectorNotation vector={geometry.vector} colored={draft.kind === "components"} />}
          {geometry.positions && geometry.positions.length > 1 ? <ol className="group-b-endpoints" aria-label="Submitted endpoints">{geometry.positions.map((p, i) => <li key={p.id}>Point {i + 1}: {pair(p.end)}</li>)}</ol> : <p>Submitted endpoint: {pair(geometry.end)}</p>}
        </div>}
      </ExploreActivityLayout>
    </div>
  </div>;
}
export function ComponentsActivity(props: Props) { return <GroupBChallenge {...props} kind="components" />; }
export function HorizontalDisplacementActivity(props: Props) { return <GroupBChallenge {...props} kind="components" configuration={HORIZONTAL_DISPLACEMENT} />; }
export function VerticalDisplacementActivity(props: Props) { return <GroupBChallenge {...props} kind="components" configuration={VERTICAL_DISPLACEMENT} />; }
export function BothComponentsDisplacementActivity(props: Props) { return <GroupBChallenge {...props} kind="components" configuration={BOTH_COMPONENTS_DISPLACEMENT} />; }
export function ReverseDisplacementActivity(props: Props) { return <GroupBChallenge {...props} kind="components" configuration={REVERSE_DISPLACEMENT} />; }
export function MultiplePointsDisplacementActivity(props: Props) { return <GroupBChallenge {...props} kind="components" configuration={MULTIPLE_POINTS_DISPLACEMENT} />; }
export function SignedComponentsActivity(props: Props) { return <GroupBChallenge {...props} kind="signed" />; }
export function PredictDestinationActivity(props: Props) { return <GroupBChallenge {...props} kind="destination" />; }

export const COMPONENTS_DISCOVERY_DURATION_MS = mathematicalMovementDuration(equivalentDisplacementScene(1).vector);

/** One presentation timeline, independent of educational completion. */
export function ComponentsConceptExplanation({ onCompletionChange, onContinue, configuration }: Props & { configuration?: Extract<ExploreStep, { type: "equivalent-discovery" }> }) {
  const defaultScene = equivalentDisplacementScene(1);
  const pairs = configuration?.pairs ?? defaultScene.representatives;
  const vector = displacementBetween(pairs[0].start, pairs[0].target);
  const options = { vector, starts: [pairs[0].start, pairs[1].start, pairs[2].start] as const };
  const explanation = exploreExplanation({ type: "equivalent-discovery", pairs });
  const [replay, setReplay] = useState(0);
  const reveal = useExploreReveal(`components-discovery-${replay}`, mathematicalMovementDuration(vector) || 1, vector.x === 0 && vector.y === 0);
  useEffect(() => { onCompletionChange?.(true); }, [onCompletionChange]);
  const scene = equivalentDisplacementScene(reveal.status === "playing" ? reveal.position : 1, options);
  return <div className="free-vector-concept group-b-activity" ref={reveal.ref}>
    <ExploreActivityLayout instruction={configuration?.question ?? "Two numbers. One vector."}
      primaryAction={onContinue ? { label: "Continue", onClick: () => { if (reveal.active()) { reveal.pause(); onContinue(); } } } : undefined}>
      <div className="free-vector-concept-content">
        <p><ExploreConceptText text={explanation.introduction!} vector={vector} family="equivalent" /></p>
        <EquivalentDisplacementFigure scene={scene} />
        <div className="group-b-concept-notation"><VectorNotation vector={scene.vector} /></div>
        <p><ExploreConceptText text={explanation.conclusion!} vector={vector} family="equivalent" /></p>
        <button type="button" className="concept-replay" onClick={() => { if (reveal.active()) setReplay(n => n + 1); }}>Replay</button>
      </div>
    </ExploreActivityLayout>
  </div>;
}
