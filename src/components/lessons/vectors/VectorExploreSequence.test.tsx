import { afterEach, describe, expect, it, vi } from "vitest";
import { useCallback, useLayoutEffect, useReducer, useRef, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LearningWorkspace from "../../learning/LearningWorkspace";
import MovementActivity from "./MovementActivity";
import DiscoverDisplacementActivity from "./DiscoverDisplacementActivity";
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
const allActivities: VectorExploreActivities = { movement: Fixture, A1: Fixture };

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
    report(completed: boolean, count?: number) { activity().props.onCompletionChange(completed, count); },
    advance() { activity().props.onContinue?.(); },
    close() { hidden = true; open = false; },
    reopen() { hidden = false; open = true; },
  };
}

describe("Vector Explore sequence integration", () => {
  it("connects only the two implemented activities and gates real A1 entry behind Movement success/Continue", () => {
    const composition = VectorLessonWorkspaces({});
    expect(Object.keys(composition.props.activities)).toEqual(["movement", "A1"]);
    const s = sequence(composition.props.activities);
    expect(s.activity().type).toBe(MovementActivity);
    expect(s.activity().props.onContinue).toBeUndefined();
    s.report(false); s.advance(); expect(s.state().activeIndex).toBe(0);
    s.report(true); expect(s.state().activeIndex).toBe(0);
    expect(s.activity().props.onContinue).toBeTypeOf("function");
    s.advance(); expect(s.activity().type).toBe(DiscoverDisplacementActivity);
    expect(s.tree().props.exploreProgress).toEqual({ value: 1, max: 13 });
    s.report(true); expect(s.tree().props.exploreProgress).toEqual({ value: 5, max: 13 });
    expect(s.activity().props.onContinue).toBeTypeOf("function");
    expect(s.state().activeIndex).toBe(1);
    s.report(false); expect(s.tree().props.exploreProgress).toEqual({ value: 1, max: 13 });
  });
  it("publishes only Movement and keeps the reference workspaces empty", () => {
    const html = renderToStaticMarkup(<VectorLessonWorkspaces />);
    expect(html).toContain("Move the blue point to the orange point.");
    expect(html).toContain('value="0" max="13"');
    expect((html.match(/No content yet\./g) ?? [])).toHaveLength(2);
    for (const absent of ["Discover displacement", "Describe displacement", "Different paths", "Back to the beginning", "Continue", "Restart lesson", "Explore complete", "Test activity"]) expect(html).not.toContain(absent);
  });
  it("keeps the broad activity group out of focus navigation and preserves initial workspace focus", () => {
    const s = sequence();
    expect(s.body().props.tabIndex).toBeUndefined();
    expect(s.root.focus).not.toHaveBeenCalled();
    expect(s.heading.focus).not.toHaveBeenCalled();
  });
  it("reports one of thirteen experiences but exposes no unavailable next screen", () => {
    const s = sequence({ movement: MovementActivity });
    expect(s.tree().type).toBe(LearningWorkspace);
    expect(s.activity().type).toBe(MovementActivity);
    s.report(true);
    expect(s.tree().props.exploreProgress).toEqual({ value: 1, max: 13 });
    expect(s.activity().props.onContinue).toBeUndefined();
    s.advance(); expect(s.state().activeIndex).toBe(0);
    s.report(false); expect(s.tree().props.exploreProgress).toEqual({ value: 0, max: 13 });
  });
  it("connects explicit forward advancement only to an available, successfully completed activity", () => {
    const s = sequence();
    expect(s.activity().props.onContinue).toBeUndefined();
    s.report(false); expect(s.activity().props.onContinue).toBeUndefined();
    s.report(true); const old = s.activity().props;
    expect(s.state().activeIndex).toBe(0); // No automatic advancement.
    s.advance(); expect(s.state().activeIndex).toBe(1);
    expect(s.body().props["aria-label"]).toBe("From movement to displacement");
    expect(s.activity().props.onContinue).toBeUndefined();
    old.onCompletionChange(true); old.onContinue!();
    expect(s.state().activeIndex).toBe(1);
    expect(s.tree().props.exploreProgress).toEqual({ value: 1, max: 13 });
    expect(s.root.focus).not.toHaveBeenCalled();
    expect(s.heading.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
  });
  it("reports each completed journey and exposes no Group 2 activity", () => {
    const s = sequence(); s.report(true); s.advance();
    for (let count = 0; count <= 4; count++) {
      s.report(count === 4, count);
      expect(s.tree().props.exploreProgress).toEqual({ value: 1 + count, max: 13 });
      expect(s.state().activeIndex).toBe(1);
    }
    expect(Object.keys(allActivities)).toEqual(["movement", "A1"]);
  });
  it("invalidates advancement on reset and rejects a previously supplied Continue callback", () => {
    const s = sequence(); s.report(true); const old = s.activity().props;
    s.report(false); old.onContinue!();
    expect(s.state()).toEqual(createVectorExploreState());
  });
  it("retains readiness/identity across workspace hiding and blocks hidden or background advancement", () => {
    const s = sequence(); s.report(true); const saved = s.state(), key = s.body().key;
    s.close(); s.advance(); expect(s.state()).toBe(saved);
    s.reopen(); expect(s.body().key).toBe(key); expect(s.state()).toBe(saved);
    s.root.ownerDocument.hidden = true; s.advance(); expect(s.state()).toBe(saved);
    s.root.ownerDocument.hidden = false; s.advance(); expect(s.state().activeIndex).toBe(1);
  });
  it("returns from the Group 1 concept through native close while preserving progress and mounted identity", () => {
    const s = sequence(); s.report(true); s.advance(); s.report(true, 4);
    const key = s.body().key, state = s.state(), stale = s.activity().props.onContinue!;
    s.advance(); expect(s.closeDialog).toHaveBeenCalledOnce(); expect(s.state()).toBe(state);
    expect(s.tree().props.exploreProgress).toEqual({ value: 5, max: 13 });
    s.advance(); expect(s.closeDialog).toHaveBeenCalledOnce();
    s.reopen(); expect(s.body().key).toBe(key);
    s.report(false, 0); s.tree(); stale(); expect(s.closeDialog).toHaveBeenCalledOnce();
    expect(s.state().activeIndex).toBe(1);
  });
});
