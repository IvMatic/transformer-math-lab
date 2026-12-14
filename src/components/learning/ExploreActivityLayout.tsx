import { useId, type ReactNode } from "react";
import type { ActivityFeedbackValue } from "./ActivityFeedback";
import ExploreActionBar from "./ExploreActionBar";
import "./ExploreActivityLayout.css";

export interface ExploreActivityLayoutProps {
  instruction: string;
  hint?: ReactNode;
  children: ReactNode;
  controls?: ReactNode;
  feedback?: ActivityFeedbackValue | null;
  primaryAction?: Readonly<{ label: "Check" | "Continue" | "Try again"; onClick: () => void; disabled?: boolean }>;
  onPrevious?: () => void;
}

/** Shared presentation, not an activity controller. The owner supplies actions,
 * content and feedback; the lesson coordinator owns surrounding progress. A missing
 * primary action omits navigation rather than exposing an unavailable Continue. */
export default function ExploreActivityLayout({ instruction, hint, children, controls, feedback = null, primaryAction, onPrevious }: ExploreActivityLayoutProps) {
  const instructionId = `explore-instruction-${useId().replace(/:/g, "")}`;
  return <section className="explore-activity-layout" aria-labelledby={instructionId}>
    <div className="explore-activity-main">
      <h3 id={instructionId}>{instruction}</h3>
      {hint && <p className="explore-activity-hint">{hint}</p>}
      <div className="explore-activity-visual">{children}</div>
      {controls && <div className="explore-activity-controls">{controls}</div>}
    </div>
    {(primaryAction || onPrevious || feedback) && <ExploreActionBar feedback={feedback} primaryAction={primaryAction} onPrevious={onPrevious} />}
  </section>;
}
