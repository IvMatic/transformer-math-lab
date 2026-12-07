import { useId, type ReactNode } from "react";
import ActivityFeedback, { type ActivityFeedbackValue } from "./ActivityFeedback";
import "./ExploreActivityLayout.css";

export interface ExploreActivityLayoutProps {
  instruction: string;
  children: ReactNode;
  controls?: ReactNode;
  feedback?: ActivityFeedbackValue | null;
  primaryAction: Readonly<{ label: "Check" | "Continue"; onClick: () => void }>;
  onPrevious?: () => void;
}

/** Shared presentation, not an activity controller. The owner supplies actions,
 * content and feedback; LearningWorkspace owns the surrounding lesson progress. */
export default function ExploreActivityLayout({ instruction, children, controls, feedback = null, primaryAction, onPrevious }: ExploreActivityLayoutProps) {
  const instructionId = `explore-instruction-${useId().replace(/:/g, "")}`;
  return <section className="explore-activity-layout" aria-labelledby={instructionId}>
    <div className="explore-activity-main">
      <h3 id={instructionId}>{instruction}</h3>
      <div className="explore-activity-visual">{children}</div>
      {controls && <div className="explore-activity-controls">{controls}</div>}
      <ActivityFeedback feedback={feedback} />
    </div>
    <footer className="explore-activity-navigation">
      {onPrevious && <button className="explore-activity-previous" type="button" onClick={onPrevious}>Previous activity</button>}
      <button className="explore-activity-primary" type="button" onClick={primaryAction.onClick}>{primaryAction.label}</button>
    </footer>
  </section>;
}
