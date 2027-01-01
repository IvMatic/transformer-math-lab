import { useEffect, useMemo, useState } from "react";
import type { AdditionPredictionStep, AdditionDiscoveryStep, ExploreStep } from "../../../lib/activities/exploreLessonSpec";
import type { VectorExploreActivityCallbacks } from "../../../lib/activities/vectorExploreSequence";
import { additionActivityConfiguration } from "../../../lib/activities/vectorAdditionActivity";
import { additionDiscoveryReferences } from "../../../lib/activities/validateVectorAddition";
import { additionDiscoveryExplanation } from "../../../lib/activities/exploreLessonTemplates";
import { displacementDraftVector } from "../../../lib/activities/displacementActivity";
import { vectorAdditionScene } from "../../../lib/math/vectorAdditionScene";
import { additionDiscoveryTimeline, additionDiscoveryFrame } from "../../../lib/animation/vectorAdditionPlayback";
import { useExploreReveal } from "../../../hooks/useExploreReveal";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import { GroupBChallenge } from "./GroupBActivities";
import VectorAdditionFigure, { AdditionEquation } from "./VectorAdditionFigure";
import { pair } from "./GroupBFigures";

export function VectorAdditionPrediction({ step, ...callbacks }: VectorExploreActivityCallbacks & { step: AdditionPredictionStep }) {
  const configuration = useMemo(() => additionActivityConfiguration(step), [step]);
  const scene = useMemo(() => vectorAdditionScene(step), [step]);
  return <GroupBChallenge {...callbacks} kind="components" configuration={configuration} renderFigure={props => <>
    <p className="addition-reference"><span className="addition-u-value">u = {pair(scene.u)}</span><span className="addition-v-value">v = {pair(scene.v)}</span></p>
    <VectorAdditionFigure scene={scene} prediction={props.submission?.vector ?? displacementDraftVector(configuration, props.values) ?? undefined}
      submitted={!!props.submission} position={props.position} preview={props.preview} />
  </>} />;
}

export function VectorAdditionDiscovery({ step, previousSteps, onCompletionChange, onContinue }: VectorExploreActivityCallbacks & { step: AdditionDiscoveryStep; previousSteps: readonly ExploreStep[] }) {
  const composition = useMemo(() => {
    const refs = additionDiscoveryReferences(step, previousSteps);
    const scene = vectorAdditionScene(refs.ordinary), cancellation = refs.cancellation ? vectorAdditionScene(refs.cancellation) : undefined;
    return { scene, cancellation, timeline: additionDiscoveryTimeline(scene, cancellation), explanation: additionDiscoveryExplanation(step, scene) };
  }, [step, previousSteps]);
  const [replay, setReplay] = useState(0);
  const reveal = useExploreReveal(`${step.id}:${replay}`, composition.timeline.durationMs, composition.timeline.phases.every(phase => phase.kind === "hold"));
  useEffect(() => { onCompletionChange(true); }, [onCompletionChange]);
  const frame = additionDiscoveryFrame(composition.timeline, reveal.status === "playing" ? reveal.position : 1);
  return <div className="free-vector-concept group-b-activity" ref={reveal.ref}>
    <ExploreActivityLayout instruction={step.question} primaryAction={onContinue ? { label: "Continue", onClick: () => { if (reveal.active()) { reveal.pause(); onContinue(); } } } : undefined}>
      <div className="free-vector-concept-content">
        <p>{composition.explanation.introduction}</p>
        <VectorAdditionFigure scene={frame.scene} frame={frame} />
        <AdditionEquation scene={composition.scene} cancellation={composition.cancellation} />
        <p>{composition.explanation.conclusion}</p>
        <button type="button" className="concept-replay" onClick={() => { if (reveal.active()) setReplay(n => n + 1); }}>Replay</button>
      </div>
    </ExploreActivityLayout>
  </div>;
}
