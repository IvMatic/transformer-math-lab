import { afterEach, describe, expect, it, vi } from "vitest";
import { useMemo, useCallback, useLayoutEffect, useReducer, useRef, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import reference from "../../../content/explore/linear-algebra/vectors.json";
import { validateExploreLesson } from "../../../lib/activities/validateExploreLesson";
import { exploreExplanation } from "../../../lib/activities/exploreLessonTemplates";
import { createVectorExploreState, vectorExploreReducer, type VectorExploreAction } from "../../../lib/activities/vectorExploreSequence";
import type { ExploreLessonSpec, DisplacementStep } from "../../../lib/activities/exploreLessonSpec";
import StructuredExploreLesson, { StructuredExploreActivity } from "./StructuredExploreLesson";
import VectorExploreSequence from "./VectorExploreSequence";
import VectorLessonWorkspaces, { LegacyVectorLessonWorkspaces } from "./VectorLessonWorkspaces";
import MovementActivity from "./MovementActivity";
import DisplacementConceptExplanation from "./DisplacementConceptExplanation";
import { GroupBChallenge, ComponentsConceptExplanation } from "./GroupBActivities";
import ExploreCompletion from "../../learning/ExploreCompletion";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useMemo: vi.fn(actual.useMemo), useCallback: vi.fn(actual.useCallback),
    useLayoutEffect: vi.fn(actual.useLayoutEffect), useReducer: vi.fn(actual.useReducer), useRef: vi.fn(actual.useRef) };
});
afterEach(() => { for (const hook of [useMemo, useCallback, useLayoutEffect, useReducer, useRef]) vi.mocked(hook).mockReset(); });
function validated(input: unknown = reference) {
  const result = validateExploreLesson(input);
  if (!result.valid) throw Error(JSON.stringify(result.issues));
  return result.lesson;
}
const lesson = validated();
function mapped(index: number, current = lesson) {
  vi.mocked(useMemo).mockImplementation(factory => factory());
  return StructuredExploreActivity({ step: current.steps[index], lesson: current, onCompletionChange: vi.fn(), onContinue: vi.fn() });
}

// Runs the actual coordinator/reducer with controlled hook commits and visibility.
// This is not a native browser mount; leaf interaction/playback tests cover their contracts.
function sequence(current: ExploreLessonSpec) {
  let state = createVectorExploreState(), open = true, hidden = false;
  const heading = { focus: vi.fn() }, close = vi.fn(() => { open = false; hidden = true; });
  const root = { ownerDocument: { hidden: false }, closest: (selector: string) => selector === "dialog" ? { open, close, querySelector: () => heading } : hidden ? {} : null };
  const refs: any[] = [];
  function tree() {
    let index = 0;
    const effects: (() => unknown)[] = [];
    vi.mocked(useReducer).mockImplementation((() => [state, (action: VectorExploreAction) => { state = vectorExploreReducer(state, action, current.steps); }]) as typeof useReducer);
    vi.mocked(useRef).mockImplementation(((initial: unknown) => refs[index++] ??= { current: initial }) as typeof useRef);
    vi.mocked(useCallback).mockImplementation(((callback: unknown) => callback) as typeof useCallback);
    vi.mocked(useLayoutEffect).mockImplementation(effect => { effects.push(effect); });
    const workspace = VectorExploreSequence({ lesson: current, renderActivity: (step, callbacks) => <StructuredExploreActivity step={step} lesson={current} {...callbacks} /> });
    refs[0].current = root;
    effects.forEach(effect => effect());
    return workspace;
  }
  const body = () => tree().props.explore as ReactElement<any>;
  const activity = () => body().props.children as ReactElement<any>;
  tree();
  return { tree, body, activity, state: () => state, heading, close,
    report(value: boolean) { activity().props.onCompletionChange(value); },
    advance() { activity().props.onContinue?.(); },
    hide() { open = false; hidden = true; }, show() { open = true; hidden = false; }, root };
}

describe("Structured Explore rendering boundary", () => {
  it("uses the committed document at the existing entry and keeps the old composition local", () => {
    expect(VectorLessonWorkspaces({}).type).toBe(StructuredExploreLesson);
    expect(VectorLessonWorkspaces({}).props.specification).toBe(reference);
    expect(LegacyVectorLessonWorkspaces({}).type).toBe(VectorExploreSequence);
    const html = renderToStaticMarkup(<VectorLessonWorkspaces />);
    expect(html).toContain('value="0" max="8"');
    expect(html).toContain("Move the blue point to the destination.");
    expect(html).not.toContain("specification is invalid");
  });
  it.each([undefined, null, {}, { ...reference, schemaVersion: 999 }, { ...reference, steps: [] }])("fails safely for invalid specification %j", input => {
    const html = renderToStaticMarkup(<StructuredExploreLesson specification={input} />);
    expect(html).toContain('role="alert"');
    expect(html).not.toContain('movement-field'); expect(html).not.toContain('group-b-field');
    expect(html).not.toContain('concept-replay');
  });
  it("rejects an unsolvable mathematical document before any activity mounts", () => {
    const input = structuredClone(reference); (input.steps[1] as any).pairs[0].target.x = 7;
    const html = renderToStaticMarkup(<StructuredExploreLesson specification={input} />);
    expect(html).toContain("specification is invalid"); expect(html).not.toContain("movement-field");
  });
  it.each([3, 7])("renders a validated zero-displacement discovery at step %i without a directional arrowhead", index => {
    const input: any = structuredClone(reference);
    const step = input.steps[index];
    if (step.type === "position-discovery") step.target = { ...step.start };
    else for (const pair of step.pairs) pair.target = { ...pair.start };
    const current = validated(input), html = renderToStaticMarkup(mapped(index, current));
    expect(html).toContain('data-resolution="zero"');
    expect(html).not.toContain('class="vector-arrow-head"');
    expect(html).not.toContain('class="vector-arrow-line"');
    expect(html).not.toContain('NaN'); expect(html).not.toContain('Infinity');
  });
  it("retains component/key identity for equal documents and replaces the run on content changes", () => {
    vi.mocked(useMemo).mockImplementation(factory => factory());
    const first = StructuredExploreLesson({ specification: reference });
    const second = StructuredExploreLesson({ specification: structuredClone(reference) });
    expect(second.type).toBe(first.type); expect(second.key).toBe(first.key);
    const changed = structuredClone(reference); changed.steps[0].question = "Move to the destination.";
    expect(StructuredExploreLesson({ specification: changed }).key).not.toBe(first.key);
  });
  it.each([0, 1, 2, 3, 4, 5, 6, 7])("forwards step %i to its stable production component with exact mathematical configuration", index => {
    const step = lesson.steps[index], element = mapped(index);
    expect(element.type).toBe([MovementActivity, GroupBChallenge, GroupBChallenge, DisplacementConceptExplanation, GroupBChallenge, GroupBChallenge, GroupBChallenge, ComponentsConceptExplanation][index]);
    expect(mapped(index).type).toBe(element.type);
    if (step.type === "displacement-prediction") {
      const config = element.props.configuration;
      expect(config).toMatchObject({ pairs: step.pairs, components: step.answer.components, question: step.question, hint: step.hint, notation: step.answer.notation, animatePreview: true });
      const explanation = step.explanation;
      const prior = explanation.template === "return-displacement-v1" ? lesson.steps.find((s): s is DisplacementStep => s.type === "displacement-prediction" && s.id === explanation.referenceStepId) : undefined;
      expect(config.correctMessage).toBe(exploreExplanation(step, prior).success);
      expect(config.pairs).toBe(step.pairs); expect(Object.isFrozen(config.pairs)).toBe(true);
    } else expect(element.props.configuration).toBe(step);
  });
  it("preserves reference markup for all four families, including colored and bold template phrases", () => {
    const legacy = LegacyVectorLessonWorkspaces({}).props.activities;
    for (let index = 0; index < lesson.steps.length; index++) {
      const step = lesson.steps[index], Legacy = legacy[step.id as keyof typeof legacy]!;
      const actual = renderToStaticMarkup(mapped(index));
      expect(actual).toBe(renderToStaticMarkup(<Legacy onCompletionChange={() => {}} onContinue={() => {}} />));
    }
  });
  it("renders alternative validated Movement endpoints and conceptual parameters without hardcoded examples", () => {
    const input: any = structuredClone(reference); input.steps = [input.steps[0], input.steps[3], input.steps[7]];
    input.steps[0].start = { x: 2, y: 1 }; input.steps[0].target = { x: 4, y: 2 };
    input.steps[1].start = { x: 1, y: 0 }; input.steps[1].target = { x: 0, y: 2 };
    input.steps[2].pairs.forEach((p: any) => { p.target = { x: p.start.x + 1, y: p.start.y - 1 }; });
    const alternative = validated(input);
    expect(renderToStaticMarkup(mapped(0, alternative))).toContain('cx="168" cy="324"');
    const first = renderToStaticMarkup(mapped(1, alternative));
    expect(first).toContain('displacement (-1, 2)'); expect(first).toContain('one unit left');
    const second = renderToStaticMarkup(mapped(2, alternative));
    expect(second).toContain('Three points move simultaneously by (1, −1)');
    expect(second).toContain('one unit right and one unit down');
  });
});

describe("Validated ordered-step progression", () => {
  it("advances through the actual eight-step document and completes only on final Continue", () => {
    const s = sequence(lesson);
    for (const [index, step] of lesson.steps.entries()) {
      expect(s.activity().type).toBe(StructuredExploreActivity);
      expect(s.activity().props.step).toBe(step);
      expect(s.state().activeIndex).toBe(index); expect(s.state().finished).toBe(false);
      expect(s.activity().props.onContinue).toBeUndefined();
      s.report(true); expect(s.tree().props.exploreProgress).toEqual({ value: index + 1, max: 8 });
      s.advance();
    }
    expect(s.activity().type).toBe(ExploreCompletion);
    expect(s.activity().props).toMatchObject({ completed: 8, total: 8, title: lesson.title, scope: "explore" });
    expect(s.close).not.toHaveBeenCalled(); s.advance(); expect(s.close).toHaveBeenCalledOnce();
  });
  it.each([1, 3, 9])("supports %i steps with data-derived order, total and completion", count => {
    const input = structuredClone(reference);
    input.steps = Array.from({ length: count }, (_, i) => ({ ...input.steps[0], id: `move-${i}` }));
    const current = validated(input), s = sequence(current);
    for (let i = 0; i < count; i++) {
      expect(s.activity().props.step.id).toBe(`move-${i}`); s.report(true); s.advance();
    }
    expect(s.state().finished).toBe(true);
    expect(s.tree().props.exploreProgress).toEqual({ value: count, max: count });
    expect(s.activity().props.total).toBe(count);
  });
  it("uses reordered document steps rather than the historical hardcoded array", () => {
    const input = structuredClone(reference); input.steps = [input.steps[3], input.steps[0], input.steps[2]];
    const s = sequence(validated(input));
    for (const step of input.steps) { expect(s.activity().props.step.id).toBe(step.id); s.report(true); s.advance(); }
    expect(s.state().finished).toBe(true);
  });
  it("retains current identity/readiness across workspace closure and rejects stale or hidden progression", () => {
    const s = sequence(lesson); s.report(true);
    const callbacks = s.activity().props, key = s.body().key, component = s.activity().type;
    s.hide(); s.advance(); expect(s.state().activeIndex).toBe(0);
    s.show(); expect(s.body().key).toBe(key); expect(s.activity().type).toBe(component);
    expect(s.state().readyToAdvance).toBe(true);
    s.root.ownerDocument.hidden = true; s.advance(); expect(s.state().activeIndex).toBe(0);
    s.root.ownerDocument.hidden = false;
    s.report(false); s.tree(); callbacks.onContinue(); expect(s.state().activeIndex).toBe(0);
    s.report(true); s.advance(); callbacks.onCompletionChange(true); callbacks.onContinue();
    expect(s.state().activeIndex).toBe(1); expect(s.state().readyToAdvance).toBe(false); s.tree();
    expect(s.heading.focus).toHaveBeenCalledWith({ preventScroll: true });
  });
});
