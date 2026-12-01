import { useEffect, useId, useLayoutEffect, useReducer, useRef, useState, type ReactNode } from "react";
import "./LearningWorkspace.css";

export interface LearningActivity {
  readonly id: string;
  readonly instruction: string;
  readonly content: ReactNode;
}
export interface WorkspaceState { readonly open: boolean; readonly activity: number }
export type WorkspaceAction = { readonly type: "enter" | "exit" | "previous" | "continue" };
/** Local navigation only. No completion requirements or mathematical state. */
export function workspaceTransition(state: WorkspaceState, action: WorkspaceAction, count: number): WorkspaceState {
  if (!Number.isInteger(count) || count < 1) throw new RangeError("A workspace needs at least one activity.");
  switch (action.type) {
    case "enter": return { ...state, open: true };
    case "exit": return { ...state, open: false };
    case "previous": return { ...state, activity: Math.max(0, state.activity - 1) };
    case "continue": return state.activity === count - 1 ? { ...state, open: false } : { ...state, activity: state.activity + 1 };
  }
}

/** Native modal supplies background inertness, focus containment and Escape support.
 * Activities are hidden, never removed. Before hydration the same content is an
 * open, inline, nonmodal dialog: all activities remain readable without JavaScript.
 */
export default function LearningWorkspace({ title, activities }: { readonly title: string; readonly activities: readonly LearningActivity[] }) {
  if (!activities.length || new Set(activities.map(item => item.id)).size !== activities.length) throw new RangeError("Workspace activity IDs must be unique and nonempty.");
  if (activities.some(item => !item.id)) throw new RangeError("Workspace activity IDs must be nonempty.");
  const id = `learning-workspace-${useId().replace(/:/g, "")}`;
  const [state, dispatch] = useReducer((before: WorkspaceState, action: WorkspaceAction) => workspaceTransition(before, action, activities.length), { open: false, activity: 0 });
  const [enhanced, setEnhanced] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const entryRef = useRef<HTMLButtonElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const headings = useRef<(HTMLHeadingElement | null)[]>([]);
  const wasOpen = useRef(false);

  useEffect(() => {
    // Unsupported browsers retain the inline, readable experience.
    if (typeof dialogRef.current?.showModal === "function") setEnhanced(true);
  }, []);
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!enhanced || !dialog) return;
    if (state.open) {
      if (!dialog.open) dialog.showModal();
      headings.current[state.activity]?.focus();
    } else {
      if (dialog.open) dialog.close();
      if (wasOpen.current) entryRef.current?.focus();
    }
    wasOpen.current = state.open;
  }, [enhanced, state.open, state.activity]);
  useEffect(() => {
    if (!enhanced || !state.open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [enhanced, state.open]);
  useEffect(() => {
    const host = hostRef.current, dialog = dialogRef.current;
    if (!host) return;
    const stopIfHidden = () => { if (host.closest("[hidden]")) dispatch({ type: "exit" }); };
    const observer = new MutationObserver(stopIfHidden);
    for (let node: HTMLElement | null = host; node; node = node.parentElement) observer.observe(node, { attributes: true, attributeFilter: ["hidden"] });
    stopIfHidden();
    return () => { observer.disconnect(); if (dialog?.open) dialog.close(); };
  }, []);

  return <div className="learning-workspace-entry" ref={hostRef}>
    <p hidden={!enhanced}>Begin with movement. Explore one idea at a time, at your own pace.</p>
    <button className="learning-workspace-enter" ref={entryRef} type="button" hidden={!enhanced}
      aria-haspopup="dialog" aria-controls={id} onClick={() => dispatch({ type: "enter" })}>Enter Interactive Experience</button>
    <dialog id={id} ref={dialogRef} className="learning-workspace" data-enhanced={enhanced}
      open={!enhanced || undefined} hidden={enhanced && !state.open} aria-labelledby={`${id}-title`}
      onCancel={event => { event.preventDefault(); dispatch({ type: "exit" }); }} onClose={event => { if (!event.currentTarget.open) dispatch({ type: "exit" }); }}>
      <div className="learning-workspace-inner">
        <header className="learning-workspace-header">
          <p id={`${id}-title`}>{title}</p>
          <button type="button" hidden={!enhanced} onClick={() => dispatch({ type: "exit" })}>Exit to lesson</button>
        </header>
        <div className="learning-workspace-progress" hidden={!enhanced}>
          <p role="status" aria-live="polite" aria-atomic="true">Activity {state.activity + 1} of {activities.length}</p>
          <progress aria-label="Activity progress" value={state.activity + 1} max={activities.length} />
        </div>
        <p hidden={enhanced}>Explore these three illustrations in order. Interactive movement and playback require JavaScript and a browser with dialog support; the scene descriptions below provide a reading alternative.</p>
        <div className="learning-workspace-main">
          {activities.map((activity, index) => <section key={activity.id} id={`${id}-${activity.id}`} data-learning-activity={activity.id}
            aria-labelledby={`${id}-${activity.id}-title`} hidden={enhanced && index !== state.activity}>
            <h2 id={`${id}-${activity.id}-title`} tabIndex={-1} ref={node => { headings.current[index] = node; }}>{activity.instruction}</h2>
            {activity.content}
          </section>)}
        </div>
        <footer className="learning-workspace-navigation" hidden={!enhanced}>
          <button type="button" disabled={state.activity === 0} onClick={() => dispatch({ type: "previous" })}>Previous</button>
          <button type="button" className="learning-workspace-continue" onClick={() => dispatch({ type: "continue" })}>{state.activity === activities.length - 1 ? "Return to lesson" : "Continue"}</button>
        </footer>
      </div>
    </dialog>
  </div>;
}
