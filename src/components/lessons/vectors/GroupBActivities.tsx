import { useEffect, useLayoutEffect, useReducer, useRef } from "react";
import { useExploreReveal } from "../../../hooks/useExploreReveal";
import { componentsConceptScene } from "../../../lib/math/componentConstruction";
import { COMPONENT_VALUES, DESTINATIONS, REFERENCE_VECTOR, SIGNED_VECTORS, createGroupBState, groupBFeedback, groupBReady, groupBReducer, type GroupBCommand, type GroupBKind } from "../../../lib/activities/vectorComponents";
import type { VectorExploreActivityCallbacks } from "../../../lib/activities/vectorExploreSequence";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import { ExploreChoiceTile, ExploreComponentSlots, ExploreNumberTiles, ExploreResetButton } from "../../learning/ExploreInputs";
import { ComponentPredictionFigure, ComponentsConceptFigure, DestinationFigure, SignedVectorsFigure, VectorNotation, pair, SIGNED_CANDIDATE_CLASSES } from "./GroupBFigures";
import "./DiscoverDisplacementActivity.css";
import "./FreeVectorConceptFigure.css";
import "./GroupBActivities.css";

type Props = Partial<VectorExploreActivityCallbacks>;
const QUESTIONS = {
  components: "How much must the point move horizontally and vertically?",
  signed: "Which vectors describe movement to the left without moving up or down?",
  destination: "Apply the same vector from the new starting position. Where will you arrive?",
};

/** Three authored challenges, one local submitted-answer lifecycle. Mathematical
 * drafts/reducers and shared playback remain independent of this presentation. */
export function GroupBChallenge({ kind, onCompletionChange, onContinue }: Props & { kind: GroupBKind }) {
  const [state, dispatch] = useReducer(groupBReducer, kind, createGroupBState);
  const { draft, submission, stage } = state;
  const complete = stage === "evaluated" && submission?.correct === true;
  const token = submission ? `${draft.kind}:${state.run}:${submission.id}` : null;
  const zero = !!submission && submission.kind !== "signed" && submission.vector.x === 0 && submission.vector.y === 0;
  const reveal = useExploreReveal(token, draft.kind === "components" ? 1200 : 700, zero);
  const committed = useRef(state);
  useLayoutEffect(() => { committed.current = state; }, [state]);
  useEffect(() => { onCompletionChange?.(complete); }, [complete, onCompletionChange]);
  useEffect(() => {
    if (reveal.settled && stage === "animating" && submission) dispatch({ type: "finish", id: submission.id, stage, run: state.run });
  }, [reveal.settled, stage, submission, state.run]);
  function active() { return reveal.active() && committed.current.run === state.run && committed.current.stage === stage && committed.current.submission === submission; }
  function send(command: GroupBCommand) {
    if (!active()) return;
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
  const message = groupBFeedback(state);
  const action = stage === "predict" || stage === "animating" ? { label: "Check" as const, disabled: locked || !groupBReady(draft), onClick: () => send({ type: "check" }) }
    : !complete ? { label: "Try again" as const, onClick: () => send({ type: "retry" }) }
    : onContinue ? { label: "Continue" as const, onClick: () => { if (active()) { reveal.pause(); onContinue(); } } } : undefined;
  const geometry = submission && submission.kind !== "signed" ? submission : null;
  return <div className="discover-displacement group-b-activity" ref={reveal.ref}>
    <div className="group-b-content" ref={element}>
      <ExploreActivityLayout instruction={QUESTIONS[draft.kind]} primaryAction={action}
        feedback={message ? { status: complete ? "correct" : "incorrect", message } : null}
        controls={<ExploreResetButton onReset={() => send({ type: "reset" })} />}
        hint={draft.kind === "components" ? "Enter horizontal, then vertical change. Orange dashed arrow: reference. Teal/violet guides show coordinate differences, not a travelled path."
          : draft.kind === "signed" ? "In (x, y), x is horizontal change and y is vertical change. Select all that apply; distance is unrestricted."
          : "Start at A = (−3, 3). Orange dashed arrow: required reference. Blue arrow after Check: your submitted change."}>
        {draft.kind === "components" && <>
          <ComponentPredictionFigure submission={geometry} position={position} />
          <div className="group-b-components">
            <div className="group-b-slots"><span>Change =</span><ExploreComponentSlots values={draft.values} activeIndex={draft.active} onActivate={index => send({ type: "slot", index })} disabled={locked} label="Horizontal change above vertical change" /></div>
            <ExploreNumberTiles values={COMPONENT_VALUES} value={draft.values[draft.active]} onChange={value => send({ type: "component", value })} disabled={locked} label={`Choose ${draft.active === 0 ? "horizontal" : "vertical"} change`} />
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
        {stage === "evaluated" && geometry && <div className="group-b-result"><VectorNotation vector={geometry.vector} colored={draft.kind === "components"} /><p>Submitted endpoint: {pair(geometry.end)}</p></div>}
      </ExploreActivityLayout>
    </div>
  </div>;
}
export function ComponentsActivity(props: Props) { return <GroupBChallenge {...props} kind="components" />; }
export function SignedComponentsActivity(props: Props) { return <GroupBChallenge {...props} kind="signed" />; }
export function PredictDestinationActivity(props: Props) { return <GroupBChallenge {...props} kind="destination" />; }

export function ComponentsConceptExplanation({ onCompletionChange, onContinue }: Props) {
  const reveal = useExploreReveal("components-discovery", 8000);
  useEffect(() => { onCompletionChange?.(true); }, [onCompletionChange]);
  const scene = componentsConceptScene(reveal.status === "playing" ? reveal.position : 1);
  const caption = scene.phase === "translation" || scene.phase === "summary" ? "Blue principal vector and slate translated copy: the same displacement (3, −2), from different starting positions."
    : scene.phase === "zero-component" ? "A zero vertical component means no up or down change: (−2, 0)."
    : scene.phase === "zero-vector" ? "The zero vector (0, 0) means no displacement; it has no direction."
    : "Teal horizontal change: +3. Violet vertical change: −2.";
  return <div className="free-vector-concept group-b-activity" ref={reveal.ref}>
    <ExploreActivityLayout instruction="Two numbers. One vector." hint="Watch how two signed changes describe a displacement."
      primaryAction={onContinue ? { label: "Continue", onClick: () => { if (reveal.active()) { reveal.pause(); onContinue(); } } } : undefined}>
      <div className="free-vector-concept-content">
        <ComponentsConceptFigure scene={scene} />
        <p>{caption}</p>
        <h4>Horizontal first, vertical second</h4>
        <p>For (3, −2), <strong>+3 means three units right</strong> and <strong>−2 means two units down</strong>. The ordered pair and column vector record horizontal change first, vertical change second.</p>
        <h4>Same change, different positions</h4>
        <p>The blue arrow and slate copy have components (3, −2), so they represent the <strong>same free vector</strong>. Their starting positions differ; the change between their endpoints is identical.</p>
        <h4>When a component is zero</h4>
        <p>A zero component means no change along that axis: (−2, 0) goes left without moving vertically. For (0, 0), the position stays fixed; there is no directional arrow.</p>
      </div>
    </ExploreActivityLayout>
  </div>;
}
