import { afterEach, describe, expect, it, vi } from "vitest";
import { useCallback, useLayoutEffect, useReducer, useRef, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LearningWorkspace from "../../learning/LearningWorkspace";
import MovementActivity from "./MovementActivity";
import { IdentifyDisplacementActivity, ReverseMovementActivity } from "./DiscoverDisplacementActivity";
import DisplacementConceptExplanation from "./DisplacementConceptExplanation";
import VectorLessonWorkspaces from "./VectorLessonWorkspaces";
import VectorExploreSequence, { type VectorExploreActivities } from "./VectorExploreSequence";
import {
  createVectorExploreState, vectorExploreReducer, type VectorExploreAction, type VectorExploreActivityCallbacks,
} from "../../../lib/activities/vectorExploreSequence";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useCallback: vi.fn(actual.useCallback), useLayoutEffect: vi.fn(actual.useLayoutEffect),
    useReducer: vi.fn(actual.useReducer), useRef: vi.fn(actual.useRef) };
});
afterEach(() => { for (const hook of [useCallback, useLayoutEffect, useReducer, useRef]) vi.mocked(hook).mockReset(); });

// Test-only activity interfaces. No fixture is registered in the published lesson.
function Fixture(_props: VectorExploreActivityCallbacks) { return <p>Test activity</p>; }
const allActivities: VectorExploreActivities = { movement: Fixture, "identify-displacement": Fixture, "reverse-movement": Fixture, "displacement-discovery": Fixture };

// Executes the real coordinator/reducer with retained hook slots and controlled
// layout commits. It does not mount React DOM or establish native focus/capture.
function sequence(activities: VectorExploreActivities = allActivities) {
  let state = createVectorExploreState(), hidden = false, open = true;
  const heading = { focus: vi.fn() };
  const closeDialog = vi.fn(() => { open = false; hidden = true; });
  const root = { ownerDocument: { hidden: false }, focus: vi.fn(),
    closest: (selector: string) => selector === "dialog" ? { open, close: closeDialog, querySelector: () => heading } : hidden ? {} : null };
  const refs: any[] = [];
  function tree() {
    let index = 0;
    const effects: (() => unknown)[] = [];
    vi.mocked(useReducer).mockImplementation((() => [state, (action: VectorExploreAction) => { state = vectorExploreReducer(state, action); }]) as typeof useReducer);
    vi.mocked(useRef).mockImplementation(((initial: unknown) => refs[index++] ??= { current: initial }) as typeof useRef);
    vi.mocked(useCallback).mockImplementation(((callback: unknown) => callback) as typeof useCallback);
    vi.mocked(useLayoutEffect).mockImplementation(effect => { effects.push(effect); });
    const workspace = VectorExploreSequence({ activities });
    refs[0].current = root;
    for (const effect of effects) effect();
    return workspace;
  }
  function body() { return tree().props.explore as ReactElement<any>; }
  function activity() { return body().props.children as ReactElement<VectorExploreActivityCallbacks>; }
  tree();
  return { tree, body, activity, root, heading, closeDialog, state: () => state,
    report(completed: boolean) { activity().props.onCompletionChange(completed); },
    advance() { activity().props.onContinue?.(); },
    close() { hidden = true; open = false; },
    reopen() { hidden = false; open = true; },
  };
}

describe("Group A sequence integration", () => {
  it("registers exactly the four approved interfaces and never mounts placeholders", () => {
    const composition = VectorLessonWorkspaces({}), s = sequence(composition.props.activities);
    expect(Object.keys(composition.props.activities)).toEqual(["movement", "identify-displacement", "reverse-movement", "displacement-discovery"]);
    for (const [index, type] of [MovementActivity, IdentifyDisplacementActivity, ReverseMovementActivity, DisplacementConceptExplanation].entries()) {
      expect(s.activity().type).toBe(type); expect(s.state().activeIndex).toBe(index);
      expect(s.activity().props.onContinue).toBeUndefined();
      s.report(true); expect(s.tree().props.exploreProgress).toEqual({ value: index + 1, max: 8 });
      s.advance();
    }
    expect(s.closeDialog).toHaveBeenCalledOnce(); expect(s.state().activeIndex).toBe(3);
  });
  it("server-renders only Movement, real 0/8 progress and empty reference workspaces", () => {
    const html = renderToStaticMarkup(<VectorLessonWorkspaces />);
    expect(html).toContain("Move the blue point to the destination."); expect(html).toContain('value="0" max="8"');
    expect(html.match(/No content yet\./g)).toHaveLength(2);
    for (const absent of ["data-arrow-choice", "Explore complete", "Lesson complete", "Restart lesson", "data-directional-controls"]) expect(html).not.toContain(absent);
  });
  it("does not expose unavailable next activities or manufacture completion", () => {
    const s = sequence({ movement: MovementActivity }); s.report(true);
    expect(s.tree().type).toBe(LearningWorkspace); expect(s.activity().props.onContinue).toBeUndefined();
    s.advance(); expect(s.state().activeIndex).toBe(0); expect(s.closeDialog).not.toHaveBeenCalled();
  });
  it("keeps broad containers out of Tab order and focuses the workspace heading only on transitions", () => {
    const s = sequence(); expect(s.body().props.tabIndex).toBeUndefined(); expect(s.heading.focus).not.toHaveBeenCalled();
    s.report(true); s.advance(); s.tree(); expect(s.heading.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    expect(s.root.focus).not.toHaveBeenCalled();
  });
  it("rejects obsolete completion/Continue callbacks and invalidated readiness", () => {
    const s = sequence(); s.report(true); const old = s.activity().props;
    s.report(false); s.tree(); old.onContinue!(); expect(s.state()).toEqual(createVectorExploreState());
    s.report(true); s.advance(); old.onCompletionChange(true); old.onContinue!();
    expect(s.state().activeIndex).toBe(1); expect(s.tree().props.exploreProgress).toEqual({ value: 1, max: 8 });
  });
  it("preserves mounted identity and readiness across close/reopen and blocks background navigation", () => {
    const s = sequence(); s.report(true); const state = s.state(), key = s.body().key;
    s.close(); s.advance(); expect(s.state()).toBe(state);
    s.reopen(); expect(s.body().key).toBe(key); expect(s.state()).toBe(state);
    s.root.ownerDocument.hidden = true; s.advance(); expect(s.state()).toBe(state);
    s.root.ownerDocument.hidden = false; s.advance(); expect(s.state().activeIndex).toBe(1);
  });
  it("returns from discovery at 4/8 via native close, retains the scene, and never starts step 5", () => {
    const s = sequence(); for (let i = 0; i < 3; i++) { s.report(true); s.advance(); }
    s.report(true); const state = s.state(), key = s.body().key;
    s.advance(); expect(s.closeDialog).toHaveBeenCalledOnce(); expect(s.state()).toBe(state);
    s.advance(); expect(s.closeDialog).toHaveBeenCalledOnce();
    s.reopen(); expect(s.body().key).toBe(key); expect(s.tree().props.exploreProgress).toEqual({ value: 4, max: 8 });
    expect(s.state().activeIndex).toBe(3);
  });
});
