import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useId, useState, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ExploreFurther, { type ExploreFurtherProps } from "./ExploreFurther";
import { DISPLACEMENT_EXPLORE_QUESTION_SETS as sets } from "../lessons/vectors/content/displacementExploreQuestions";
import { DISPLACEMENT_PRESETS, type DisplacementPresetId } from "../../lib/learning/displacementGuidance";
import { displacementReducer, INITIAL_DISPLACEMENT_START, DISPLACEMENT } from "../../lib/math/displacement";
import { addVectors } from "../../lib/math/vectors";
import { initializeLessonNavigation } from "./lessonNavigation";

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual, useId: vi.fn(actual.useId), useState: vi.fn(actual.useState) };
});
afterEach(() => { vi.mocked(useId).mockReset(); vi.mocked(useState).mockReset(); });

type View = { setIndex: number; expanded: readonly string[] };
interface Props { children?: ReactNode; open?: boolean; onToggle?: (event: { currentTarget: { open: boolean } }) => void; onClick?: () => void; className?: string; 'data-question-id'?: string }
function elements(node: ReactNode, type: string): Props[] {
  if (Array.isArray(node)) return node.flatMap((child) => elements(child, type));
  if (!isValidElement<Props>(node)) return [];
  return [...(node.type === type ? [node.props] : []), ...elements(node.props.children, type)];
}
// Real component handlers with a retained hook slot. Native DOM toggle events,
// React mounting, focus and screen-reader announcements are not simulated.
function exploration(configuration: ExploreFurtherProps<DisplacementPresetId> = { questionSets: sets }) {
  let state: View = { setIndex: 0, expanded: [] };
  function tree() {
    vi.mocked(useId).mockReturnValueOnce('question-test');
    vi.mocked(useState).mockImplementation((() => [state, (update: (before: View) => View) => { state = update(state); }]) as typeof useState);
    return ExploreFurther(configuration);
  }
  return {
    tree, state: () => state, html: () => renderToStaticMarkup(tree()),
    toggle(id: string, open: boolean) { elements(tree(), 'details').find((q) => q['data-question-id'] === id)!.onToggle!({ currentTarget: { open } }); },
    more() { elements(tree(), 'button').find((b) => b.className === 'explore-further-more')!.onClick!(); },
    tryAction(id: string) { const question = elements(tree(), 'details').find((q) => q['data-question-id'] === id)!; elements(question.children, 'button')[0].onClick!(); },
  };
}
function navigation() {
  function node() {
    const events: Record<string, () => void> = {};
    return { hidden: false, disabled: false, tabIndex: 0, textContent: '', focus() {},
      setAttribute() {}, removeAttribute() {}, addEventListener: (name: string, handler: () => void) => { events[name] = handler; },
      click() { if (!this.disabled) events.click(); },
    };
  }
  const tabs = Array.from({length: 4}, node), panels = Array.from({length: 4}, node);
  const phases = Array.from({length: 5}, () => ({...node(), querySelectorAll: () => [], querySelector: (selector: string) => selector === "h2" ? node() : null}));
  const buttons = Array.from({length: 5}, node), previous = node(), next = node();
  const singles = {'[data-previous]': previous, '[data-continue]': next, '[data-phase-tracker]': node(), '[data-phase-status]': node(), '.lesson-tabs': node(), '.phase-controls': node()};
  initializeLessonNavigation({ id: 'explore-test', dataset: {rememberIntroduction: 'false'},
    querySelector: (selector: keyof typeof singles) => singles[selector],
    querySelectorAll: (selector: string) => ({'[role="tab"]': tabs, '[role="tabpanel"]': panels, '[data-phase]': phases, '[data-select-phase]': buttons})[selector],
  } as unknown as HTMLElement);
  return {tabs, panels, phases, buttons, next};
}

describe("ExploreFurther curated configuration", () => {
  it("has two immutable sets of three uniquely identified authored questions", () => {
    expect(sets).toHaveLength(2);
    expect(Object.isFrozen(sets)).toBe(true);
    const questions = sets.flatMap((s) => s.questions);
    expect(new Set(questions.map((q) => q.id)).size).toBe(6);
    for (const set of sets) {
      expect(set.questions).toHaveLength(3);
      expect(Object.isFrozen(set)).toBe(true);
      expect(Object.isFrozen(set.questions)).toBe(true);
      for (const q of set.questions) expect(Object.isFrozen(q)).toBe(true);
    }
  });
  it("only references approved actions with correct endpoints and invariant displacement", () => {
    for (const question of sets.flatMap((s) => s.questions)) if ('actionId' in question) {
      const action = DISPLACEMENT_PRESETS.find((p) => p.id === question.actionId)!;
      expect(action).toBeDefined();
      const p = displacementReducer(INITIAL_DISPLACEMENT_START, {type: 'set', start: action.parameters.start});
      const q = addVectors(p, DISPLACEMENT);
      expect({x: q.x - p.x, y: q.y - p.y}).toEqual(DISPLACEMENT);
      if (action.id === 'end-at-origin') expect(q).toEqual({x: 0, y: 0});
      if (action.id === 'negative-start') expect(q).toEqual({x: -1, y: -1});
    }
  });
});

describe("ExploreFurther interaction", () => {
  it("starts with three closed questions from the first set", () => {
    const html = renderToStaticMarkup(<ExploreFurther questionSets={sets} />);
    expect(html).toContain('Curated question set 1 of 2');
    expect((html.match(/<details/g) ?? [])).toHaveLength(3);
    expect(html).not.toContain(' open');
    for (const q of sets[0].questions) expect(html).toContain(`data-question-id="${q.id}"`);
    for (const q of sets[1].questions) expect(html).not.toContain(`data-question-id="${q.id}"`);
    expect(html).toContain('Show more questions');
  });
  it("opens and closes explanations independently without invoking actions", () => {
    const onAction = vi.fn();
    const e = exploration({questionSets: sets, onAction});
    e.toggle(sets[0].questions[1].id, true); e.toggle(sets[0].questions[2].id, true);
    expect(elements(e.tree(), 'details').map((q) => q.open)).toEqual([false, true, true]);
    e.toggle(sets[0].questions[1].id, false);
    expect(elements(e.tree(), 'details').map((q) => q.open)).toEqual([false, false, true]);
    expect(onAction).not.toHaveBeenCalled();
  });
  it("cycles curated sets while retaining individual expansion state and immutable content", () => {
    const snapshot = JSON.stringify(sets), e = exploration();
    e.toggle(sets[0].questions[0].id, true); e.more();
    expect(e.html()).toContain('Curated question set 2 of 2');
    e.toggle(sets[1].questions[2].id, true); e.more();
    expect(elements(e.tree(), 'details')[0].open).toBe(true);
    expect(JSON.stringify(sets)).toBe(snapshot);
  });
  it("only offers action controls for references with a supplied host callback", () => {
    expect(renderToStaticMarkup(<ExploreFurther questionSets={sets} />)).not.toContain('Try in the experiment');
    const html = renderToStaticMarkup(<ExploreFurther questionSets={sets} onAction={vi.fn()} />);
    expect((html.match(/class="explore-further-action"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('data-action-id="end-at-origin"');
    expect(html).not.toContain('required');
  });
  it("updates the experiment only on explicit action activation", () => {
    let p = {...INITIAL_DISPLACEMENT_START};
    const onAction = vi.fn((id: DisplacementPresetId) => {
      const action = DISPLACEMENT_PRESETS.find((a) => a.id === id)!;
      p = displacementReducer(p, {type: 'set', start: action.parameters.start});
    });
    const e = exploration({questionSets: sets, onAction});
    e.toggle('displacement-end-origin', true);
    expect(p).toEqual(INITIAL_DISPLACEMENT_START); expect(onAction).not.toHaveBeenCalled();
    e.tryAction('displacement-end-origin');
    expect(onAction).toHaveBeenCalledExactlyOnceWith('end-at-origin');
    expect(p).toEqual({x: -3, y: -2}); expect(addVectors(p, DISPLACEMENT)).toEqual({x: 0, y: 0});
    e.more(); expect(onAction).toHaveBeenCalledTimes(1);
  });
  it("uses native disclosure semantics with no replacement keyboard engine or automatic actions", () => {
    const e = exploration({questionSets: sets, onAction: vi.fn()});
    expect(elements(e.tree(), 'summary')).toHaveLength(3);
    expect(e.html()).toContain('role="status"');
    expect(e.html()).not.toContain('tabindex="-1"');
    expect(e.html()).not.toContain('role="alert"');
    expect(e.html()).toContain('class="explore-further-sr-only"');
  });
  it("retains question state across phase/tab hiding and never gates navigation", () => {
    const e = exploration(), nav = navigation();
    e.more(); e.toggle('displacement-higher-dimensions', true);
    nav.buttons[4].click(); nav.tabs[2].click();
    expect(nav.phases[0].hidden).toBe(true); expect(nav.panels[0].hidden).toBe(true);
    nav.tabs[0].click(); nav.buttons[0].click();
    expect(e.state()).toEqual({setIndex: 1, expanded: ['displacement-higher-dimensions']});
    for (let i = 0; i < 5; i++) nav.next.click();
    expect(nav.panels[1].hidden).toBe(false);
  });
  it("keeps independent instances and instance-specific heading IDs", () => {
    const html = renderToStaticMarkup(<><ExploreFurther questionSets={sets} /><ExploreFurther questionSets={sets} /></>);
    const ids = [...html.matchAll(/id="(explore-further-[^"]+-heading)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(2);
    const first = exploration(), second = exploration();
    first.more(); first.toggle('displacement-higher-dimensions', true);
    second.toggle('displacement-independent-start', true);
    expect(first.state()).toEqual({setIndex: 1, expanded: ['displacement-higher-dimensions']});
    expect(second.state()).toEqual({setIndex: 0, expanded: ['displacement-independent-start']});
  });
  it("can use its host's canonical section heading without a duplicate inner heading", () => {
    const html = renderToStaticMarkup(<ExploreFurther questionSets={sets} showHeading={false} />);
    expect(html).toContain('<div class="explore-further">');
    expect(html).not.toContain('<h4');
    expect(html).toContain('Show more questions');
  });
  it("omits set switching for a single set", () => {
    expect(renderToStaticMarkup(<ExploreFurther questionSets={[sets[0]]} />)).not.toContain('Show more questions');
  });
  it("rejects empty or duplicate content identifiers", () => {
    expect(() => renderToStaticMarkup(<ExploreFurther questionSets={[]} />)).toThrow(Error);
    expect(() => renderToStaticMarkup(<ExploreFurther questionSets={[sets[0], sets[0]]} />)).toThrow(Error);
    expect(() => renderToStaticMarkup(<ExploreFurther questionSets={[{id: 'empty', questions: []}]} />)).toThrow(Error);
    expect(() => renderToStaticMarkup(<ExploreFurther questionSets={[{id: 'duplicates', questions: [sets[0].questions[0], sets[0].questions[0]]}]} />)).toThrow(Error);
  });
});
