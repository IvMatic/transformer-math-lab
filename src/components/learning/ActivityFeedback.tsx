import "./ActivityFeedback.css";

export type ActivityFeedbackValue = Readonly<{
  status: "correct" | "incorrect";
  message: string;
}>;

/** Presentation only: the activity owns validation and the contextual message.
 * Keep the status region mounted so submitted feedback can be announced politely. */
export default function ActivityFeedback({ feedback }: { feedback: ActivityFeedbackValue | null }) {
  return <div className="activity-feedback" data-status={feedback?.status ?? "none"}
    role="status" aria-live="polite" aria-atomic="true">
    {feedback && <p><strong>{feedback.status === "correct" ? "Correct." : "Incorrect."}</strong>{" "}{feedback.message}</p>}
  </div>;
}
