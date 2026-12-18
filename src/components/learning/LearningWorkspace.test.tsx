import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LearningWorkspace, { WORKSPACES } from "./LearningWorkspace";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useId: vi.fn(actual.useId), useState: vi.fn(actual.useState), useRef: vi.fn(actual.useRef), useEffect: vi.fn(actual.useEffect), useLayoutEffect: vi.fn(actual.useLayoutEffect) };
});
afterEach(() => { for (const hook of [useId, useState, useRef, useEffect, useLayoutEffect]) vi.mocked(hook).mockReset(); vi.unstubAllGlobals(); });
function nodes(tree: ReactNode, type: string): any[] {
  if (Array.isArray(tree)) return tree.flatMap(item => nodes(item, type));
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type)];
}
// Controlled commit boundary. This executes production effects with retained slots,
// not native dialog events, actual focus/inertness, hydration or Strict Mode ordering.
function workspace(supported = true, props: Parameters<typeof LearningWorkspace>[0] = {}) {
  const states: any[] = [], refs: any[] = [], effects: any[] = [];
  let dirty = true, tree: ReactNode, ancestorHidden = false;
  const observers = new Set<{ notify: () => void }>();
  const doc = { body: { style: { overflow: "auto" } } };
  vi.stubGlobal("document", doc);
  vi.stubGlobal("MutationObserver", class {
    record: { notify: () => void };
    constructor(notify: () => void) { this.record = { notify }; }
    observe() { observers.add(this.record); }
    disconnect() { observers.delete(this.record); }
  });
  const dialogs = WORKSPACES.map(() => {
    const dialog = { open: true, hidden: false, showModal: supported ? vi.fn(() => { dialog.open = true; }) : undefined, close: vi.fn(() => { dialog.open = false; }) };
    return dialog;
  });
  const entries = WORKSPACES.map(() => ({ focus: vi.fn() })), headings = WORKSPACES.map(() => ({ focus: vi.fn() }));
  const host = { parentElement: { parentElement: null }, closest: () => ancestorHidden ? {} : null };
  const oldOpen: unknown[] = WORKSPACES.map(() => true);
  function flush() {
    let turns = 0;
    while (dirty) {
      if (++turns > 20) throw new Error("Unbounded workspace render");
      dirty = false;
      let stateIndex = 0, refIndex = 0, effectIndex = 0;
      const pending: (() => void)[] = [];
      vi.mocked(useId).mockReturnValue("workspace-test");
      vi.mocked(useState).mockImplementation(((initial: unknown) => {
        const index = stateIndex++;
        if (states.length <= index) states[index] = initial;
        return [states[index], (next: any) => {
          const value = typeof next === "function" ? next(states[index]) : next;
          if (!Object.is(value, states[index])) { states[index] = value; dirty = true; }
        }];
      }) as typeof useState);
      vi.mocked(useRef).mockImplementation(((initial: unknown) => refs[refIndex++] ??= { current: initial }) as typeof useRef);
      const effect: typeof useEffect = (callback, deps) => {
        const index = effectIndex++, previous = effects[index];
        if (!previous || !deps || deps.some((item, i) => !Object.is(item, previous.deps[i]))) {
          effects[index] = { deps, cleanup: previous?.cleanup };
          pending.push(() => { effects[index].cleanup?.(); effects[index].cleanup = callback(); });
        }
      };
      vi.mocked(useEffect).mockImplementation(effect); vi.mocked(useLayoutEffect).mockImplementation(effect);
      tree = LearningWorkspace(props);
      nodes(tree, "dialog").forEach((props, index) => {
        if (oldOpen[index] !== props.open) { dialogs[index].open = !!props.open; oldOpen[index] = props.open; }
        dialogs[index].hidden = !!props.hidden; props.ref(dialogs[index]);
      });
      nodes(tree, "h2").forEach((props, index) => props.ref(headings[index]));
      nodes(tree, "button").filter(props => props['data-open-workspace']).forEach((props, index) => props.ref(entries[index]));
      refs[3].current = host;
      for (const commit of pending) commit();
    }
    return tree;
  }
  flush();
  return {
    dialogs, entries, headings, doc, observers, tree: flush,
    get active() { flush(); return states[0]; },
    click(label: string) {
      const index = WORKSPACES.findIndex(item => item.title === label);
      const root = index >= 0 ? flush() : nodes(flush(), "dialog").find(props => props['data-workspace'] === states[0])?.children;
      const button = nodes(root, "button").find(props => index >= 0 ? props['data-open-workspace'] === WORKSPACES[index].id : (props["aria-label"] ?? props.children) === label);
      if (button && !button.disabled) button.onClick?.(); flush();
    },
    escape() { const preventDefault = vi.fn(); nodes(flush(), "dialog").find(props => props['data-workspace'] === states[0]).onCancel({ preventDefault }); flush(); return preventDefault; },
    closeEvent(index: number) { nodes(flush(), "dialog")[index].onClose({ currentTarget: dialogs[index] }); flush(); },
    hideAncestor() { ancestorHidden = true; for (const observer of observers) observer.notify(); flush(); },
    unmount() { for (const effect of effects) effect.cleanup?.(); },
  };
}

describe("Empty learning workspace structure", () => {
  it("server-renders three native entry links and empty inline frames without browser globals", () => {
    const html = renderToStaticMarkup(<LearningWorkspace />);
    expect((html.match(/<dialog/g) ?? [])).toHaveLength(3);
    expect((html.match(/data-enhanced="false" open=""/g) ?? [])).toHaveLength(3);
    for (const { title, description } of WORKSPACES) {
      expect(html).toContain(`>${title}</span>`);
      expect(html).toContain(description);
    }
    expect((html.match(/class="workspace-entry-open"/g) ?? [])).toHaveLength(3);
    expect(html).toContain('<ol'); expect(html).toContain('aria-label="Learning workspaces"');
    expect((html.match(/class="platform-glyph"/g) ?? [])).toHaveLength(3);
    expect((html.match(/class="platform-arrow"/g) ?? [])).toHaveLength(3);
    expect(html).toContain('No activities yet.'); expect(html).toContain('No content yet.');
    for (const absent of ['katex', 'data-phase', 'data-learning-activity', 'Activity 1']) expect(html).not.toContain(absent);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('presents the three workspace rows in order with decorative artwork and no invented durations', () => {
    const w = workspace();
    const list = nodes(w.tree(), 'ol').find(props => props['aria-label'] === 'Learning workspaces');
    const rows = nodes(list.children, 'button');
    expect(rows.map(row => row['data-open-workspace'])).toEqual(['explore', 'math', 'transformer']);
    expect(rows.every(row => row.type === 'button')).toBe(true);
    const html = renderToStaticMarkup(<LearningWorkspace />);
    expect((html.match(/class="workspace-entry-number" aria-hidden="true">0/g) ?? [])).toHaveLength(3);
    for (const { verb } of WORKSPACES) expect(html).toContain(`· ${verb}`);
    expect(html).not.toMatch(/\d+ min/); expect(html).not.toContain('rounded-full');
    expect((html.match(/aria-hidden="true" focusable="false"/g) ?? []).length).toBeGreaterThanOrEqual(6);
  });
  it.each(WORKSPACES)("opens $title alone and focuses its heading", ({ id, title }) => {
    const w = workspace(), index = WORKSPACES.findIndex(item => item.id === id);
    expect(w.dialogs.every(dialog => dialog.hidden)).toBe(true);
    w.click(title); expect(w.active).toBe(id);
    expect(w.dialogs.map(dialog => dialog.hidden)).toEqual(WORKSPACES.map(item => item.id !== id));
    expect(w.dialogs[index].showModal).toHaveBeenCalledOnce(); expect(w.headings[index].focus).toHaveBeenCalled();
    expect(w.doc.body.style.overflow).toBe("hidden");
    const button = nodes(w.tree(), 'button').find(props => props['data-open-workspace'] === id);
    expect(button['aria-haspopup']).toBe('dialog');
    expect(nodes(w.tree(), 'dialog')[index].id).toBe(button['aria-controls']);
    expect(button.className).toBe('workspace-entry-tile');
    const spans = nodes(button.children, 'span');
    expect(spans.find(props => props.id === button['aria-labelledby']).children).toBe(title);
    expect(spans.find(props => props.id === button['aria-describedby']).children).toBe(WORKSPACES[index].description);
  });
  it.each(WORKSPACES)("closes $title and restores its own entry focus", ({ title, id }) => {
    const w = workspace(), index = WORKSPACES.findIndex(item => item.id === id);
    w.click(title); w.click('Close'); expect(w.active).toBeNull();
    expect(w.dialogs[index].open).toBe(false); expect(w.entries[index].focus).toHaveBeenCalled();
    expect(w.doc.body.style.overflow).toBe('auto');
    const frame = w.dialogs[index]; w.click(title); expect(w.dialogs[index]).toBe(frame);
  });
  it.each(['Math', 'Transformer'])('returns from %s with Back', title => {
    const w = workspace(); w.click(title); w.click('Back'); expect(w.active).toBeNull();
  });
  it('keeps supplied Transformer content mounted through Close, Escape and Back', () => {
    const content = <article aria-label="Scientific fixture">Synthetic token reference</article>;
    const w = workspace(true, { transformer: content });
    const body = () => nodes(w.tree(), 'dialog')[2].children;
    expect(nodes(body(), 'article')[0]['aria-label']).toBe('Scientific fixture');
    w.click('Transformer'); w.escape(); expect(w.active).toBeNull();
    expect(nodes(body(), 'article')[0]).toBe(content.props);
    w.click('Transformer'); w.click('Back'); expect(w.active).toBeNull();
    w.click('Transformer'); w.click('Close'); expect(w.active).toBeNull();
    expect(nodes(body(), 'article')[0]).toBe(content.props);
    expect(w.entries[2].focus).toHaveBeenCalled(); w.unmount();
  });
  it('uses zero progress and inactive navigation rather than inventing an Explore activity', () => {
    const w = workspace(); w.click('Explore');
    expect(nodes(w.tree(), 'progress')[0]).toMatchObject({ value: 0, max: 1 });
    const body = nodes(w.tree(), 'dialog')[0].children;
    for (const label of ['Previous activity', 'Continue']) expect(nodes(body, 'button').find(props => props.children === label).disabled).toBe(true);
    w.click('Continue'); expect(w.active).toBe('explore');
    expect(nodes(w.tree(), 'progress')).toHaveLength(1);
  });
  it('handles Escape and ignores delayed close events from another frame', () => {
    const w = workspace(); w.click('Explore'); expect(w.escape()).toHaveBeenCalledOnce(); expect(w.active).toBeNull();
    w.click('Math'); w.closeEvent(0); expect(w.active).toBe('math');
    w.dialogs[1].open = false; w.closeEvent(1); expect(w.active).toBeNull();
  });
  it('retains frames on switching, closes hidden hosts and cleans up on unmount', () => {
    const w = workspace(), frames = [...w.dialogs];
    w.click('Explore'); w.click('Transformer'); expect(w.dialogs.filter(dialog => dialog.open)).toHaveLength(1);
    w.hideAncestor(); expect(w.active).toBeNull(); expect(w.dialogs).toEqual(frames);
    w.click('Math'); w.unmount(); expect(w.observers.size).toBe(0);
    expect(w.dialogs.every(dialog => !dialog.open)).toBe(true); expect(w.doc.body.style.overflow).toBe('auto');
  });
  it('retains native in-page navigation if modal dialog support is unavailable', () => {
    const w = workspace(false);
    expect(w.dialogs.every(dialog => dialog.open && !dialog.hidden)).toBe(true);
    expect(nodes(w.tree(), 'a').filter(props => props.className === 'workspace-entry-tile')).toHaveLength(3);
  });
  it('places the topic return control after the tiles and before the workspace frames', () => {
    const html = renderToStaticMarkup(<LearningWorkspace backLink={{ title: 'Vectors', href: '/learn/linear-algebra/topics/vectors/' }} />);
    expect(html).toContain('class="learning-workspace-back" href="/learn/linear-algebra/topics/vectors/">Back to Vectors</a>');
    expect(html.indexOf('class="learning-workspace-back"')).toBeGreaterThan(html.lastIndexOf('class="workspace-entry-tile"'));
    expect(html.indexOf('class="learning-workspace-back"')).toBeLessThan(html.indexOf('<dialog'));
  });
  it('accepts a single Explore body without changing Math or Transformer markup', () => {
    const empty = renderToStaticMarkup(<LearningWorkspace />);
    const supplied = renderToStaticMarkup(<LearningWorkspace explore={<div data-test-activity="movement"><button>Check</button></div>} />);
    expect(supplied).not.toContain('No activities yet.');
    expect(supplied).not.toContain('Previous activity'); expect(supplied).not.toContain('Continue');
    expect(supplied).toContain('data-test-activity="movement"');
    for (const id of ['math', 'transformer']) {
      const frame = (html: string) => html.split(`data-workspace="${id}"`)[1].split('</dialog>')[0];
      expect(frame(supplied)).toBe(frame(empty));
    }
  });
  it('uses a named native Close icon only for the active-learning Explore frame', () => {
    const w = workspace(true, { explore: <p>Current Group 1 activity</p> }); w.click('Explore');
    const frames = nodes(w.tree(), 'dialog');
    const close = nodes(frames[0].children, 'button').find(button => button['aria-label'] === 'Close');
    expect(close).toMatchObject({ type: 'button', className: 'learning-workspace-close', title: 'Close' });
    expect(nodes(close.children, 'svg')[0]).toMatchObject({ 'aria-hidden': 'true', focusable: 'false' });
    expect(frames[0]['data-has-activities']).toBe(true);
    for (const frame of frames.slice(1)) {
      expect(frame['data-has-activities']).toBeUndefined();
      expect(nodes(frame.children, 'button').some(button => button.children === 'Close')).toBe(true);
    }
    w.click('Close'); expect(w.active).toBeNull(); expect(w.entries[0].focus).toHaveBeenCalled();
  });
  it('keeps the Close icon as an accessible return link without dialog support', () => {
    const w = workspace(false, { explore: <p>Current Group 1 activity</p> });
    const frame = nodes(w.tree(), 'dialog')[0], close = nodes(frame.children, 'a').find(link => link['aria-label'] === 'Close');
    expect(close.href).toMatch(/-entries$/); expect(close.className).toBe('learning-workspace-close');
    expect(nodes(close.children, 'svg')[0]['aria-hidden']).toBe('true');
  });
  it('retains the supplied Explore body and lesson progress across Close and re-entry', () => {
    const explore = <div data-test-activity="retained">Current activity state</div>;
    const w = workspace(true, { explore, exploreProgress: { value: 1, max: 5 } });
    w.click('Explore');
    const frame = nodes(w.tree(), 'dialog')[0];
    w.click('Close'); w.click('Math'); w.click('Back'); w.click('Explore');
    expect(nodes(w.tree(), 'progress')[0]).toMatchObject({ value: 1, max: 5 });
    expect(nodes(nodes(w.tree(), 'dialog')[0].children, 'div').find(node => node.className === 'learning-workspace-content').children).toBe(explore);
    expect(nodes(frame.children, 'div').find(node => node.className === 'learning-workspace-content').children).toBe(explore);
  });
});
