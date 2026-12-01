import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useId, useState, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ExploreFurther, { type ExploreFurtherProps } from "./ExploreFurther";
// Test-local configuration; no dependency on an authored lesson or its actions.
const sets = Object.freeze([0, 1].map(set => Object.freeze({ id: `set-${set}`,
  questions: Object.freeze([0, 1, 2].map(index => Object.freeze({
    id: `question-${set}-${index}`, question: `Test question ${set}-${index}`,
    explanation: `Test explanation ${set}-${index}`, ...(index === 0 ? { actionId: "test-action" as const } : {}),
  }))),
})));
type ActionId = "test-action";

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
function exploration(configuration: ExploreFurtherProps<ActionId> = { questionSets: sets }) {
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
    expect((html.match(/class="explore-further-action"/g) ?? [])).toHaveLength(1);
    expect(html).toContain('data-action-id="test-action"');
    expect(html).not.toContain('required');
  });
  it("requests an action only on explicit activation, not on opening or changing sets", () => {
    const onAction = vi.fn(), e = exploration({ questionSets: sets, onAction });
    e.toggle('question-0-0', true); expect(onAction).not.toHaveBeenCalled();
    e.tryAction('question-0-0'); expect(onAction).toHaveBeenCalledExactlyOnceWith('test-action');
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
  it("retains question state through host rerenders without navigation coupling", () => {
    const e = exploration(); e.more(); e.toggle('question-1-2', true); e.tree(); e.tree();
    expect(e.state()).toEqual({ setIndex: 1, expanded: ['question-1-2'] });
  });
  it("keeps independent instances and instance-specific heading IDs", () => {
    const html = renderToStaticMarkup(<><ExploreFurther questionSets={sets} /><ExploreFurther questionSets={sets} /></>);
    const ids = [...html.matchAll(/id="(explore-further-[^"]+-heading)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(2);
    const first = exploration(), second = exploration();
    first.more(); first.toggle('question-1-2', true);
    second.toggle('question-0-0', true);
    expect(first.state()).toEqual({setIndex: 1, expanded: ['question-1-2']});
    expect(second.state()).toEqual({setIndex: 0, expanded: ['question-0-0']});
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
