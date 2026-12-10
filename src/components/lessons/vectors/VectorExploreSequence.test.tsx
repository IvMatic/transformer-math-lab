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
const allActivities: VectorExploreActivities = { movement: Fixture, A1: Fixture, A2: Fixture, A3: Fixture, A4: Fixture };

// Executes the real coordinator/reducer with retained hook slots and controlled
// layout commits. It does not mount React DOM or establish native focus/capture.
function sequence(activities: VectorExploreActivities = allActivities) {
  let state = createVectorExploreState(), hidden = false, open = true;
  const heading = { focus: vi.fn() };
  const root = { ownerDocument: { hidden: false }, focus: vi.fn(),
    closest: (selector: string) => selector === "dialog" ? { open, querySelector: () => heading } : hidden ? {} : null };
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
  return { tree, body, activity, root, heading, state: () => state,
    report(completed: boolean) { activity().props.onCompletionChange(completed); },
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
    expect(s.tree().props.exploreProgress).toEqual({ value: 1, max: 5 });
    s.report(true); expect(s.tree().props.exploreProgress).toEqual({ value: 2, max: 5 });
    expect(s.activity().props.onContinue).toBeUndefined();
    expect(s.state().activeIndex).toBe(1);
    s.report(false); expect(s.tree().props.exploreProgress).toEqual({ value: 1, max: 5 });
  });
  it("publishes only Movement and keeps the reference workspaces empty", () => {
    const html = renderToStaticMarkup(<VectorLessonWorkspaces />);
    expect(html).toContain("Move the blue point to the orange point.");
    expect(html).toContain('value="0" max="5"');
    expect((html.match(/No content yet\./g) ?? [])).toHaveLength(2);
    for (const absent of ["Discover displacement", "Describe displacement", "Different paths", "Back to the beginning", "Continue", "Restart lesson", "Explore complete", "Test activity"]) expect(html).not.toContain(absent);
  });
  it("keeps the broad activity group out of focus navigation and preserves initial workspace focus", () => {
    const s = sequence();
    expect(s.body().props.tabIndex).toBeUndefined();
    expect(s.root.focus).not.toHaveBeenCalled();
    expect(s.heading.focus).not.toHaveBeenCalled();
  });
  it("reports one of five completed activities but exposes no unavailable next screen", () => {
    const s = sequence({ movement: MovementActivity });
    expect(s.tree().type).toBe(LearningWorkspace);
    expect(s.activity().type).toBe(MovementActivity);
    s.report(true);
    expect(s.tree().props.exploreProgress).toEqual({ value: 1, max: 5 });
    expect(s.activity().props.onContinue).toBeUndefined();
    s.advance(); expect(s.state().activeIndex).toBe(0);
    s.report(false); expect(s.tree().props.exploreProgress).toEqual({ value: 0, max: 5 });
  });
  it("connects explicit forward advancement only to an available, successfully completed activity", () => {
    const s = sequence();
    expect(s.activity().props.onContinue).toBeUndefined();
    s.report(false); expect(s.activity().props.onContinue).toBeUndefined();
    s.report(true); const old = s.activity().props;
    expect(s.state().activeIndex).toBe(0); // No automatic advancement.
    s.advance(); expect(s.state().activeIndex).toBe(1);
    expect(s.body().props["aria-label"]).toBe("Discover displacement");
    expect(s.activity().props.onContinue).toBeUndefined();
    old.onCompletionChange(true); old.onContinue!();
    expect(s.state().activeIndex).toBe(1);
    expect(s.tree().props.exploreProgress).toEqual({ value: 1, max: 5 });
    expect(s.root.focus).not.toHaveBeenCalled();
    expect(s.heading.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
  });
  it("blocks a later gap in registered interfaces rather than rendering a placeholder", () => {
    const s = sequence({ movement: Fixture, A1: Fixture });
    s.report(true); s.advance(); s.report(true);
    expect(s.activity().props.onContinue).toBeUndefined();
    expect(s.state().activeIndex).toBe(1);
    expect(s.tree().props.exploreProgress).toEqual({ value: 2, max: 5 });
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
  it("finishes only after all five fixture activities and restarts with a fresh activity identity", () => {
    const s = sequence(), firstKey = s.body().key, old = s.activity().props;
    for (let i = 0; i < 5; i++) { s.report(true); s.advance(); }
    expect(s.state().activeIndex).toBe(5);
    expect(s.tree().props.exploreProgress).toEqual({ value: 5, max: 5 });
    const children = s.body().props.children.props.children;
    expect(children[0].props.children).toBe("Explore complete.");
    expect(children[1].props.children).toBe("Restart lesson");
    children[1].props.onClick();
    expect(s.state()).toEqual({ ...createVectorExploreState(), run: 1 });
    expect(s.body().key).not.toBe(firstKey);
    old.onCompletionChange(true); expect(s.state().readyToAdvance).toBe(false);
  });
});
