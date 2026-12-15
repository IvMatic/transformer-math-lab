import type { ComponentProps } from "react";
import LearningWorkspace from "../../learning/LearningWorkspace";
import MovementActivity from "./MovementActivity";
import { IdentifyDisplacementActivity, ReverseMovementActivity } from "./DiscoverDisplacementActivity";
import DisplacementConceptExplanation from "./DisplacementConceptExplanation";
import { ComponentsActivity, SignedComponentsActivity, PredictDestinationActivity, ComponentsConceptExplanation } from "./GroupBActivities";
import VectorExploreSequence, { type VectorExploreActivities } from "./VectorExploreSequence";

// Eight approved interfaces; Math and Transformer remain empty.
const activities: VectorExploreActivities = {
  movement: MovementActivity,
  "identify-displacement": IdentifyDisplacementActivity,
  "reverse-movement": ReverseMovementActivity,
  "displacement-discovery": DisplacementConceptExplanation,
  components: ComponentsActivity,
  "signed-components": SignedComponentsActivity,
  "predict-destination": PredictDestinationActivity,
  "component-discovery": ComponentsConceptExplanation,
};

/** Lesson composition only; the shared workspace owns entry, exit and focus. */
export default function VectorLessonWorkspaces(props: Pick<ComponentProps<typeof LearningWorkspace>, "backLink">) {
  return <VectorExploreSequence {...props} activities={activities} />;
}
