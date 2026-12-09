import type { ComponentProps } from "react";
import LearningWorkspace from "../../learning/LearningWorkspace";
import MovementActivity from "./MovementActivity";
import VectorExploreSequence, { type VectorExploreActivities } from "./VectorExploreSequence";

// Register interfaces only when usable. The full five-activity order lives in the
// lesson-local coordinator; Stage 2 deliberately cannot advance beyond Movement.
const activities: VectorExploreActivities = { movement: MovementActivity };

/** Lesson composition only; the shared workspace owns entry, exit and focus. */
export default function VectorLessonWorkspaces(props: Pick<ComponentProps<typeof LearningWorkspace>, "backLink">) {
  return <VectorExploreSequence {...props} activities={activities} />;
}
