import { afterEach, describe, expect, it, vi } from "vitest";
import { useCallback, useLayoutEffect, useReducer, useRef, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LearningWorkspace from "../../learning/LearningWorkspace";
import MovementActivity from "./MovementActivity";
import DisplacementConceptExplanation from "./DisplacementConceptExplanation";
import { HorizontalDisplacementActivity, VerticalDisplacementActivity, BothComponentsDisplacementActivity, ReverseDisplacementActivity, MultiplePointsDisplacementActivity, ComponentsConceptExplanation } from "./GroupBActivities";
import ExploreCompletion from "../../learning/ExploreCompletion";
import VectorLessonWorkspaces, { LegacyVectorLessonWorkspaces } from "./VectorLessonWorkspaces";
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
const allActivities: VectorExploreActivities = { movement: Fixture, "horizontal-displacement": Fixture, "vertical-displacement": Fixture, "displacement-discovery": Fixture,
  "both-components": Fixture, "reverse-displacement": Fixture, "multiple-point-displacement": Fixture, "component-discovery": Fixture };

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
  function activity() { const children = body().props.children; return (Array.isArray(children) ? children.at(-1) : children) as ReactElement<VectorExploreActivityCallbacks>; }
  tree();
  return { tree, body, activity, root, heading, closeDialog, state: () => state,
    report(completed: boolean) { activity().props.onCompletionChange(completed); },
    advance() { activity().props.onContinue?.(); },
    close() { hidden = true; open = false; },
    reopen() { hidden = false; open = true; },
  };
}

describe("Eight-step Explore sequence integration", () => {
  it("registers exactly the eight approved interfaces and never mounts placeholders", () => {
    const composition = LegacyVectorLessonWorkspaces({}), s = sequence(composition.props.activities);
    expect(Object.keys(composition.props.activities)).toEqual(["movement", "horizontal-displacement", "vertical-displacement", "displacement-discovery", "both-components", "reverse-displacement", "multiple-point-displacement", "component-discovery"]);
    for (const [index, type] of [MovementActivity, HorizontalDisplacementActivity, VerticalDisplacementActivity, DisplacementConceptExplanation, BothComponentsDisplacementActivity, ReverseDisplacementActivity, MultiplePointsDisplacementActivity, ComponentsConceptExplanation].entries()) {
      expect(s.activity().type).toBe(type); expect(s.state().activeIndex).toBe(index);
      expect(s.activity().props.onContinue).toBeUndefined();
      s.report(true); expect(s.tree().props.exploreProgress).toEqual({ value: index + 1, max: 8 });
      s.advance();
    }
    expect(s.closeDialog).not.toHaveBeenCalled(); expect(s.state().activeIndex).toBe(7);
    expect(s.activity().type).toBe(ExploreCompletion); expect(s.activity().props).toMatchObject({ scope: "explore", completed: 8, total: 8 });
    s.advance(); expect(s.closeDialog).toHaveBeenCalledOnce();
  });
  it("server-renders Movement, real 0/8 progress, Math and the scientific Transformer reference", () => {
    const html = renderToStaticMarkup(<VectorLessonWorkspaces />);
    expect(html).toContain("Move the blue point to the destination."); expect(html).toContain('value="0" max="8"');
    expect(html).not.toContain("No content yet.");
    expect(html).toContain('What Is a Vector? Mathematical reference');
    expect(html).toContain('What Is a Vector? Transformer reference');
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
  it("continues from discovery 1 to step 5 without closing or claiming completion", () => {
    const s = sequence(); for (let i = 0; i < 3; i++) { s.report(true); s.advance(); }
    s.report(true); s.advance(); expect(s.closeDialog).not.toHaveBeenCalled();
    expect(s.state().activeIndex).toBe(4); expect(s.state().finished).toBe(false);
    const state = s.state(), key = s.body().key;
    s.close(); s.reopen(); expect(s.body().key).toBe(key); expect(s.state()).toBe(state);
    expect(s.tree().props.exploreProgress).toEqual({ value: 4, max: 8 });
  });
  it("requires explicit final Continue, retains Explore completion on reopen and rejects background close", () => {
    const s = sequence(); for (let i = 0; i < 7; i++) { s.report(true); s.advance(); }
    s.report(true); expect(s.state().finished).toBe(false); s.advance();
    expect(s.state().finished).toBe(true); expect(s.activity().type).toBe(ExploreCompletion);
    expect(s.activity().props.title).toBe("What Is a Vector?");
    expect(renderToStaticMarkup(s.body())).not.toContain("revised discoveries pending");
    const state = s.state(); s.close(); s.advance(); expect(s.closeDialog).not.toHaveBeenCalled();
    s.reopen(); expect(s.state()).toBe(state); expect(s.tree().props.exploreProgress).toEqual({ value: 8, max: 8 });
    s.advance(); expect(s.closeDialog).toHaveBeenCalledOnce();
  });
});


it('presents all eight v2.2 steps without a superseded curriculum warning',()=>{
  const s=sequence();
  for(let i=0;i<8;i++){
    const html=renderToStaticMarkup(s.body());
    expect(html).not.toContain('vector-explore-curriculum-note');
    s.report(true);s.advance();
  }
});
