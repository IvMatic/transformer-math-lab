import type { ComponentProps } from "react";
import LearningWorkspace from "../../learning/LearningWorkspace";
import MovementActivity from "./MovementActivity";
import DiscoverDisplacementActivity from "./DiscoverDisplacementActivity";
import VectorExploreSequence, { type VectorExploreActivities } from "./VectorExploreSequence";

// Movement and the four displacement journeys form Group 1. Later groups remain
// unimplemented; no placeholder or old curriculum activity is registered.
const activities: VectorExploreActivities = { movement: MovementActivity, A1: DiscoverDisplacementActivity };

/** Lesson composition only; the shared workspace owns entry, exit and focus. */
export default function VectorLessonWorkspaces(props: Pick<ComponentProps<typeof LearningWorkspace>, "backLink">) {
  return <VectorExploreSequence {...props} activities={activities} />;
}
