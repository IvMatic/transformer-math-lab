import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowIcon, WorkspaceGlyph } from "../platform/PlatformIcons";
import "./LearningWorkspace.css";

export const WORKSPACES = [
  { id: "explore", title: "Explore", verb: "Discover", description: "Build intuition through interactive challenges and visual discoveries." },
  { id: "math", title: "Math", verb: "Understand", description: "Understand definitions, mathematical properties and derivations." },
  { id: "transformer", title: "Transformer", verb: "Investigate", description: "Discover how vectors are used inside Transformers." },
] as const;
type WorkspaceId = typeof WORKSPACES[number]["id"];

/** Native dialogs provide background inertness and focus containment. Hidden frames
 * stay mounted; a lesson may supply Explore content without an activity framework.
 * Before hydration, native links open readable inline sections on the same page. */
export default function LearningWorkspace({ backLink, explore, math, transformer, exploreProgress = { value: 0, max: 1 } }: {
  backLink?: { title: string; href: string };
  explore?: ReactNode;
  math?: ReactNode;
  transformer?: ReactNode;
  /** Presentation only; the lesson owns completion and the approved activity count. */
  exploreProgress?: Readonly<{ value: number; max: number }>;
} = {}) {
  const id = `learning-workspace-${useId().replace(/:/g, "")}`;
  const [active, setActive] = useState<WorkspaceId | null>(null);
  const [enhanced, setEnhanced] = useState(false);
  const dialogs = useRef<(HTMLDialogElement | null)[]>([]);
  const entries = useRef<(HTMLButtonElement | null)[]>([]);
  const headings = useRef<(HTMLHeadingElement | null)[]>([]);
  const hostRef = useRef<HTMLDivElement>(null);
  const previous = useRef<WorkspaceId | null>(null);

  useEffect(() => {
    if (dialogs.current.every(dialog => typeof dialog?.showModal === "function")) setEnhanced(true);
  }, []);
  useLayoutEffect(() => {
    if (!enhanced) return;
    for (const [index, workspace] of WORKSPACES.entries()) {
      const dialog = dialogs.current[index];
      if (!dialog) continue;
      if (workspace.id === active) {
        if (!dialog.open) dialog.showModal();
        headings.current[index]?.focus();
      } else if (dialog.open) dialog.close();
    }
    if (active === null && previous.current !== null) {
      entries.current[WORKSPACES.findIndex(item => item.id === previous.current)]?.focus();
    }
    previous.current = active;
  }, [active, enhanced]);
  useEffect(() => {
    if (!enhanced || active === null) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, [enhanced, active]);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const frames = dialogs.current;
    const stopIfHidden = () => { if (host.closest("[hidden]")) setActive(null); };
    const observer = new MutationObserver(stopIfHidden);
    for (let node: HTMLElement | null = host; node; node = node.parentElement) observer.observe(node, { attributes: true, attributeFilter: ["hidden"] });
    stopIfHidden();
    return () => { observer.disconnect(); for (const dialog of frames) if (dialog?.open) dialog.close(); };
  }, []);

  const close = () => setActive(null);
  return <div className="learning-workspace-host" ref={hostRef}>
    <ol id={`${id}-entries`} className="learning-workspace-entries" aria-label="Learning workspaces">
      {WORKSPACES.map((workspace, index) => {
        const titleId = `${id}-${workspace.id}-entry-title`;
        const descriptionId = `${id}-${workspace.id}-entry-description`;
        const content = <>
          <WorkspaceGlyph id={workspace.id} />
          <span className="workspace-entry-copy">
            <span className="workspace-entry-heading">
              <span className="workspace-entry-number" aria-hidden="true">0{index + 1}</span>
              <span className="workspace-entry-title" id={titleId}>{workspace.title}</span>
              <span className="workspace-entry-verb" aria-hidden="true">· {workspace.verb}</span>
            </span>
            <span className="workspace-entry-description" id={descriptionId}>{workspace.description}</span>
          </span>
          <span className="workspace-entry-open" aria-hidden="true"><ArrowIcon /></span>
        </>;
        return <li key={workspace.id}>{enhanced
          ? <button ref={node => { entries.current[index] = node; }} type="button"
              className="workspace-entry-tile" aria-labelledby={titleId} aria-describedby={descriptionId}
              data-open-workspace={workspace.id} aria-haspopup="dialog" aria-controls={`${id}-${workspace.id}`}
              onClick={() => setActive(workspace.id)}>{content}</button>
          : <a className="workspace-entry-tile" href={`#${id}-${workspace.id}`}
              aria-labelledby={titleId} aria-describedby={descriptionId}>{content}</a>}</li>;
      })}
    </ol>
    {backLink && <a className="learning-workspace-back" href={backLink.href}>Back to {backLink.title}</a>}
    {WORKSPACES.map((workspace, index) => {
      const activityWorkspace = workspace.id === "explore" && !!explore;
      const closeContent = activityWorkspace ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" /></svg> : "Close";
      return <dialog key={workspace.id} id={`${id}-${workspace.id}`} className="learning-workspace"
      ref={node => { dialogs.current[index] = node; }} data-workspace={workspace.id} data-enhanced={enhanced}
      open={!enhanced || undefined} hidden={enhanced && active !== workspace.id}
      aria-labelledby={`${id}-${workspace.id}-heading`} data-has-activities={activityWorkspace || undefined}
      onCancel={event => { event.preventDefault(); close(); }}
      onClose={event => { if (!event.currentTarget.open) setActive(current => current === workspace.id ? null : current); }}>
      <div className="learning-workspace-inner">
        <header className="learning-workspace-header">
          {enhanced ? <button className={activityWorkspace ? "learning-workspace-close" : undefined} type="button" aria-label={activityWorkspace ? "Close" : undefined} title={activityWorkspace ? "Close" : undefined} onClick={close}>{closeContent}</button>
            : <a className={activityWorkspace ? "learning-workspace-close" : undefined} aria-label={activityWorkspace ? "Close" : undefined} title={activityWorkspace ? "Close" : undefined} href={`#${id}-entries`}>{closeContent}</a>}
          <h2 id={`${id}-${workspace.id}-heading`} tabIndex={-1} ref={node => { headings.current[index] = node; }}>{workspace.title}</h2>
          {workspace.id === "explore" && <span className="learning-workspace-xp" aria-label="Experience points are not assigned">— XP</span>}
        </header>
        {workspace.id === "explore" && <progress className="learning-workspace-progress" value={exploreProgress.value} max={exploreProgress.max} aria-label="Activity progress" aria-describedby={explore ? undefined : `${id}-explore-empty`} />}
        <div className="learning-workspace-content">
          {workspace.id === "explore" && explore ? explore : workspace.id === "math" && math ? math : workspace.id === "transformer" && transformer ? transformer : <p id={workspace.id === "explore" ? `${id}-explore-empty` : undefined} className="learning-workspace-empty">{workspace.id === "explore" ? "No activities yet." : "No content yet."}</p>}
        </div>
        {!(workspace.id === "explore" && explore) && <footer className="learning-workspace-navigation">
          {workspace.id === "explore" ? <>
            <button type="button" disabled>Previous activity</button>
            <button type="button" disabled>Continue</button>
          </> : enhanced ? <button type="button" onClick={close}>Back</button> : <a href={`#${id}-entries`}>Back</a>}
        </footer>}
      </div>
    </dialog>; })}
  </div>;
}
