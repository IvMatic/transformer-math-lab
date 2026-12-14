import "./ExploreCompletion.css";

/** Prepared presentation, not mounted in the incomplete vector lesson.
 * The curriculum coordinator must explicitly supply validated completion. */
export default function ExploreCompletion({ scope, title, completed, total, onContinue, actionLabel }: {
  scope: "group" | "lesson"; title: string; completed: number; total: number; onContinue: () => void; actionLabel: string;
}) {
  if (!Number.isSafeInteger(completed) || !Number.isSafeInteger(total) || total <= 0 || completed !== total) {
    throw new RangeError("Completion presentation requires all declared experiences to be complete.");
  }
  return <section className="explore-completion" aria-label={`${scope === "lesson" ? "Lesson" : "Group"} complete`}>
    <p className="explore-completion-status">{scope === "lesson" ? "Lesson complete" : "Group complete"}</p>
    <h3>{title}</h3>
    <div className="explore-completion-stats">
      <div><p className="explore-completion-number" aria-label="Experience points are not assigned">—</p><p>XP not assigned</p></div>
      <div><p className="explore-completion-number">{completed}</p><p>experiences complete</p></div>
    </div>
    <button className="explore-completion-continue" type="button" onClick={onContinue}>{actionLabel}</button>
  </section>;
}
