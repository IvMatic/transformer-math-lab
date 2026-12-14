import "./ActivityFeedback.css";
import { StatusIcon } from "../platform/PlatformIcons";

export type ActivityFeedbackValue = Readonly<{
  status: "correct" | "incorrect";
  message: string;
}>;

/** Presentation only: the activity owns validation and the contextual message.
 * Keep the status region mounted so submitted feedback can be announced politely. */
export default function ActivityFeedback({ feedback, compact = false }: { feedback: ActivityFeedbackValue | null; compact?: boolean }) {
  return <div className={compact ? "activity-feedback activity-feedback--compact" : "activity-feedback"} data-status={feedback?.status ?? "none"}
    role="status" aria-live="polite" aria-atomic="true">
    {feedback && (compact ? <p><StatusIcon status={feedback.status} /><strong>{feedback.status === "correct" ? "Correct" : "Not quite — try again."}</strong></p>
      : <p><strong>{feedback.status === "correct" ? "Correct." : "Incorrect."}</strong>{" "}{feedback.message}</p>)}
  </div>;
}
