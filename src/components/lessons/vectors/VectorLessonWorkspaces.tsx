import type { ComponentProps } from "react";
import LearningWorkspace from "../../learning/LearningWorkspace";
import MovementActivity from "./MovementActivity";
import DisplacementConceptExplanation from "./DisplacementConceptExplanation";
import { HorizontalDisplacementActivity, VerticalDisplacementActivity, BothComponentsDisplacementActivity, ReverseDisplacementActivity, MultiplePointsDisplacementActivity, ComponentsConceptExplanation } from "./GroupBActivities";
import VectorExploreSequence, { type VectorExploreActivities } from "./VectorExploreSequence";
import VectorMathWorkspace from "./VectorMathWorkspace";
import VectorTransformerWorkspace from "./VectorTransformerWorkspace";

// All eight steps follow the current owner-approved v2.2 presentation.
// Superseded activities and valid mathematical regression coverage remain retained.
const activities: VectorExploreActivities = {
  movement: MovementActivity,
  "horizontal-displacement": HorizontalDisplacementActivity,
  "vertical-displacement": VerticalDisplacementActivity,
  "displacement-discovery": DisplacementConceptExplanation,
  "both-components": BothComponentsDisplacementActivity,
  "reverse-displacement": ReverseDisplacementActivity,
  "multiple-point-displacement": MultiplePointsDisplacementActivity,
  "component-discovery": ComponentsConceptExplanation,
};

/** Lesson composition only; the shared workspace owns entry, exit and focus. */
export default function VectorLessonWorkspaces(props: Pick<ComponentProps<typeof LearningWorkspace>, "backLink">) {
  return <VectorExploreSequence {...props} activities={activities} math={<VectorMathWorkspace />} transformer={<VectorTransformerWorkspace />} />;
}
