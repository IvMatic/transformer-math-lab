import { useMemo, type ComponentProps } from "react";
import LearningWorkspace from "../../learning/LearningWorkspace";
import { validateExploreLesson } from "../../../lib/activities/validateExploreLesson";
import { exploreExplanation } from "../../../lib/activities/exploreLessonTemplates";
import type { ExploreLessonSpec, ExploreStep, DisplacementStep } from "../../../lib/activities/exploreLessonSpec";
import type { DisplacementActivityConfig } from "../../../lib/activities/displacementActivity";
import type { VectorExploreActivityCallbacks } from "../../../lib/activities/vectorExploreSequence";
import MovementActivity from "./MovementActivity";
import DisplacementConceptExplanation from "./DisplacementConceptExplanation";
import { GroupBChallenge, ComponentsConceptExplanation } from "./GroupBActivities";
import VectorExploreSequence from "./VectorExploreSequence";
import { VectorAdditionPrediction, VectorAdditionDiscovery } from "./VectorAdditionActivities";

/** Stable component types, never generated closures used as component identities. */
export function StructuredExploreActivity({ step, lesson, ...callbacks }: VectorExploreActivityCallbacks & { step: ExploreStep; lesson: ExploreLessonSpec }) {
  const configuration = useMemo((): DisplacementActivityConfig | undefined => {
    if (step.type !== "displacement-prediction") return;
    const explanation = step.explanation;
    const reference = explanation.template === "return-displacement-v1"
      ? lesson.steps.find((item): item is DisplacementStep => item.type === "displacement-prediction" && item.id === explanation.referenceStepId) : undefined;
    return { id: step.id, question: step.question, pairs: step.pairs, components: step.answer.components,
      notation: step.answer.notation, hint: step.hint, animatePreview: true,
      correctMessage: exploreExplanation(step, reference).success! };
  }, [step, lesson]);
  switch (step.type) {
    case "movement": return <MovementActivity {...callbacks} configuration={step} />;
    case "displacement-prediction": return <GroupBChallenge {...callbacks} kind="components" configuration={configuration!} />;
    case "position-discovery": return <DisplacementConceptExplanation {...callbacks} configuration={step} />;
    case "equivalent-discovery": return <ComponentsConceptExplanation {...callbacks} configuration={step} />;
    case "vector-addition-prediction": return <VectorAdditionPrediction {...callbacks} step={step} />;
    case "vector-addition-discovery": return <VectorAdditionDiscovery {...callbacks} step={step} previousSteps={lesson.steps.slice(0, lesson.steps.indexOf(step))} />;
  }
}

type WorkspaceProps = Pick<ComponentProps<typeof LearningWorkspace>, "backLink" | "math" | "transformer">;

/** Only this boundary accepts unknown data. Unsupported data mounts no activities. */
export default function StructuredExploreLesson({ specification, developmentPreview = false, ...workspace }: WorkspaceProps & { specification: unknown; developmentPreview?: boolean }) {
  const validation = useMemo(() => validateExploreLesson(specification), [specification]);
  if (!validation.valid) return <LearningWorkspace {...workspace} explore={<p role="alert">This Explore lesson is unavailable because its specification is invalid.</p>} />;
  if (validation.warnings.length && !(import.meta.env.DEV && developmentPreview)) return <LearningWorkspace {...workspace} explore={<p role="alert">This Explore lesson requires documented visual-readiness clearance before publication.</p>} />;
  const lesson = validation.lesson;
  // Equal documents preserve identity; changed content starts a fresh sequence.
  return <VectorExploreSequence key={JSON.stringify(lesson)} {...workspace} lesson={lesson}
    renderActivity={(step, callbacks) => <StructuredExploreActivity step={step} lesson={lesson} {...callbacks} />} />;
}
