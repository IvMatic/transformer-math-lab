import type { ComponentProps } from "react";
import LearningWorkspace from "../../learning/LearningWorkspace";
import MovementActivity from "./MovementActivity";
import { IdentifyDisplacementActivity, ReverseMovementActivity } from "./DiscoverDisplacementActivity";
import DisplacementConceptExplanation from "./DisplacementConceptExplanation";
import VectorExploreSequence, { type VectorExploreActivities } from "./VectorExploreSequence";

// Four approved Group A interfaces. Remaining metadata has no mounted placeholders.
const activities: VectorExploreActivities = {
  movement: MovementActivity,
  "identify-displacement": IdentifyDisplacementActivity,
  "reverse-movement": ReverseMovementActivity,
  "displacement-discovery": DisplacementConceptExplanation,
};

/** Lesson composition only; the shared workspace owns entry, exit and focus. */
export default function VectorLessonWorkspaces(props: Pick<ComponentProps<typeof LearningWorkspace>, "backLink">) {
  return <VectorExploreSequence {...props} activities={activities} />;
}
