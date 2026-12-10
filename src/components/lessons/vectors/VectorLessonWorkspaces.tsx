import type { ComponentProps } from "react";
import LearningWorkspace from "../../learning/LearningWorkspace";
import MovementActivity from "./MovementActivity";
import DiscoverDisplacementActivity from "./DiscoverDisplacementActivity";
import VectorExploreSequence, { type VectorExploreActivities } from "./VectorExploreSequence";

// Register interfaces only when usable. The full five-activity order lives in the
// lesson-local coordinator; later displacement interfaces remain unregistered.
const activities: VectorExploreActivities = { movement: MovementActivity, A1: DiscoverDisplacementActivity };

/** Lesson composition only; the shared workspace owns entry, exit and focus. */
export default function VectorLessonWorkspaces(props: Pick<ComponentProps<typeof LearningWorkspace>, "backLink">) {
  return <VectorExploreSequence {...props} activities={activities} />;
}
