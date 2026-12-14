import ActivityFeedback, { type ActivityFeedbackValue } from "./ActivityFeedback";

/** Activities supply input completeness, never correctness, as Check readiness.
 * Continue also serves unassessed discoveries and needs no answer state. */
export type ExplorePrimaryAction = Readonly<{ onClick: () => void } & (
  | { label: "Check"; disabled: boolean }
  | { label: "Continue" | "Try again"; disabled?: boolean }
)>;

export interface ExploreActionBarProps {
  feedback?: ActivityFeedbackValue | null;
  primaryAction?: ExplorePrimaryAction;
  onPrevious?: () => void;
}

/** React 19 callback-ref cleanup. Measure presentation only, never mathematical state.
 * Expanded feedback stays clear of the fixed bar, including zoom and small screens. */
function observeActionBar(node: HTMLElement | null) {
  if (!node) return;
  const root = node.closest<HTMLElement>(".explore-activity-layout");
  const win = node.ownerDocument.defaultView;
  if (!root || !win) return;
  let disposed = false;
  const measure = () => {
    if (disposed) return;
    const height = node.getBoundingClientRect().height;
    if (Number.isFinite(height) && height > 0) root.style.setProperty("--explore-action-height", `${height}px`);
  };
  const observer = typeof win.ResizeObserver === "function" ? new win.ResizeObserver(measure) : null;
  observer?.observe(node);
  win.addEventListener("resize", measure);
  node.addEventListener("toggle", measure, true);
  measure();
  return () => {
    disposed = true; observer?.disconnect();
    win.removeEventListener("resize", measure); node.removeEventListener("toggle", measure, true);
    root.style.removeProperty("--explore-action-height");
  };
}

/** Native disclosure state stays mounted across workspace closing/reopening.
 * A changed result resets Why; the authored contextual message has one source. */
export default function ExploreActionBar({ feedback = null, primaryAction, onPrevious }: ExploreActionBarProps) {
  return <footer className="explore-action-bar explore-activity-navigation" data-status={feedback?.status ?? "none"} ref={observeActionBar}>
    <div className="explore-action-bar-inner">
      <div className="explore-result-row">
        <ActivityFeedback feedback={feedback} compact />
        {feedback && <details className="explore-why" key={`${feedback.status}:${feedback.message}`}>
          <summary>Why?</summary><p>{feedback.message}</p>
        </details>}
      </div>
      {onPrevious && <button className="explore-activity-previous" type="button" onClick={onPrevious}>Previous activity</button>}
      {primaryAction && <button className="explore-activity-primary" type="button" disabled={primaryAction.disabled} onClick={primaryAction.onClick}>{primaryAction.label}</button>}
    </div>
  </footer>;
}
