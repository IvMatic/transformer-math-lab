import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useEffect, useId, useLayoutEffect, useReducer, useRef, useState, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LearningWorkspace, { workspaceTransition, type WorkspaceAction, type WorkspaceState } from "./LearningWorkspace";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useId: vi.fn(actual.useId), useReducer: vi.fn(actual.useReducer), useState: vi.fn(actual.useState), useRef: vi.fn(actual.useRef), useEffect: vi.fn(actual.useEffect), useLayoutEffect: vi.fn(actual.useLayoutEffect) };
});
afterEach(() => { for (const hook of [useId, useReducer, useState, useRef, useEffect, useLayoutEffect]) vi.mocked(hook).mockReset(); vi.unstubAllGlobals(); });
const activities = ["movement", "arrow", "translation"].map(id => ({ id, instruction: `Explore ${id}`, content: <input aria-label={`${id} state`} defaultValue={id} /> }));
function nodes(tree: ReactNode, type: string): any[] {
  if (Array.isArray(tree)) return tree.flatMap(item => nodes(item, type));
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type)];
}

// Controlled commit boundary, not React DOM hydration or native dialog testing.
function workspace() {
  let state: WorkspaceState = { open: false, activity: 0 }, enhanced = false, dirty = true, tree: ReactNode;
  const refs: any[] = [], effects: any[] = [];
  const observers = new Set<{ notify: () => void; disconnect: ReturnType<typeof vi.fn> }>();
  const doc = { body: { style: { overflow: "auto" } } };
  vi.stubGlobal("document", doc);
  vi.stubGlobal("MutationObserver", class {
    record: { notify: () => void; disconnect: ReturnType<typeof vi.fn> };
    constructor(notify: () => void) { this.record = { notify, disconnect: vi.fn(() => observers.delete(this.record)) }; }
    observe() { observers.add(this.record); }
    disconnect() { this.record.disconnect(); }
  });
  const dialog = { open: true, hidden: false, showModal: vi.fn(() => { dialog.open = true; }), close: vi.fn(() => { dialog.open = false; }) };
  const entry = { focus: vi.fn() }, headings = activities.map(() => ({ focus: vi.fn() }));
  let ancestorHidden = false, previousOpen: unknown = true;
  const ancestor = { parentElement: null }, host = { parentElement: ancestor, closest: () => ancestorHidden ? ancestor : null };
  function flush() {
    let turns = 0;
    while (dirty) {
      if (++turns > 20) throw new Error("Unbounded workspace render");
      dirty = false;
      let refIndex = 0, effectIndex = 0;
      const pending: (() => void)[] = [];
      vi.mocked(useId).mockReturnValue("workspace-test");
      vi.mocked(useReducer).mockImplementation((() => [state, (action: WorkspaceAction) => { state = workspaceTransition(state, action, 3); dirty = true; }]) as typeof useReducer);
      vi.mocked(useState).mockImplementation((() => [enhanced, (next: boolean) => { if (enhanced !== next) { enhanced = next; dirty = true; } }]) as typeof useState);
      vi.mocked(useRef).mockImplementation(((initial: unknown) => refs[refIndex++] ??= { current: initial }) as typeof useRef);
      const effect: typeof useEffect = (callback, deps) => {
        const index = effectIndex++, previous = effects[index];
        if (!previous || !deps || deps.some((item, i) => !Object.is(item, previous.deps[i]))) {
          effects[index] = { deps, cleanup: previous?.cleanup };
          pending.push(() => { effects[index].cleanup?.(); effects[index].cleanup = callback(); });
        }
      };
      vi.mocked(useEffect).mockImplementation(effect); vi.mocked(useLayoutEffect).mockImplementation(effect);
      tree = LearningWorkspace({ title: "Vectors", activities });
      const props = nodes(tree, "dialog")[0];
      if (previousOpen !== props.open) { dialog.open = !!props.open; previousOpen = props.open; }
      dialog.hidden = !!props.hidden;
      refs[0].current = dialog; refs[1].current = entry; refs[2].current = host; refs[3].current = headings;
      for (const commit of pending) commit();
    }
    return tree;
  }
  flush();
  return {
    get state() { flush(); return state; }, dialog, entry, headings, doc, observers,
    tree: flush,
    click(label: string) { const props = nodes(flush(), "button").find(node => node.children === label); if (!props?.disabled) props.onClick(); flush(); },
    escape() { const preventDefault = vi.fn(); nodes(flush(), "dialog")[0].onCancel({ preventDefault }); flush(); return preventDefault; },
    hideAncestor() { ancestorHidden = true; for (const observer of observers) observer.notify(); flush(); },
    unmount() { for (const effect of effects) effect.cleanup?.(); },
  };
}

describe("Learning workspace", () => {
  it("server-renders every activity inline without requiring browser globals or JavaScript", () => {
    const html = renderToStaticMarkup(<LearningWorkspace title="Vectors" activities={activities} />);
    expect(html).toContain('data-enhanced="false" open=""');
    expect((html.match(/data-learning-activity=/g) ?? [])).toHaveLength(3);
    expect(html).not.toMatch(/<section[^>]*hidden/);
    expect(html).toContain("reading alternative");
    expect(html).not.toContain('<main');
  });
  it("validates IDs and activity count", () => {
    expect(() => renderToStaticMarkup(<LearningWorkspace title="Vectors" activities={[]} />)).toThrow(RangeError);
    expect(() => renderToStaticMarkup(<LearningWorkspace title="Vectors" activities={[activities[0], activities[0]]} />)).toThrow(RangeError);
    expect(() => workspaceTransition({ open: false, activity: 0 }, { type: "enter" }, 0)).toThrow(RangeError);
  });
  it("enters a native modal and focuses the current instruction", () => {
    const w = workspace(); expect(w.dialog.hidden).toBe(true);
    w.click("Enter Interactive Experience");
    expect(w.dialog.showModal).toHaveBeenCalledOnce(); expect(w.dialog.hidden).toBe(false);
    expect(w.headings[0].focus).toHaveBeenCalled(); expect(w.doc.body.style.overflow).toBe("hidden");
    expect(nodes(w.tree(), "section").map(item => item.hidden)).toEqual([false, true, true]);
    expect(nodes(w.tree(), "progress")[0]).toMatchObject({ value: 1, max: 3 });
  });
  it("moves freely forward and back while retaining activity content identity", () => {
    const w = workspace(); w.click("Enter Interactive Experience"); w.click("Continue");
    expect(w.state.activity).toBe(1); expect(w.headings[1].focus).toHaveBeenCalled();
    expect(nodes(w.tree(), "section").map(item => item.hidden)).toEqual([true, false, true]);
    expect(nodes(w.tree(), "input")[0]).toBe(activities[0].content.props);
    w.click("Previous"); expect(w.state.activity).toBe(0);
    expect(nodes(w.tree(), "button").find(item => item.children === "Previous").disabled).toBe(true);
  });
  it("preserves activity position on exit and re-entry and restores entry focus", () => {
    const w = workspace(); w.click("Enter Interactive Experience"); w.click("Continue"); w.click("Exit to lesson");
    expect(w.state).toEqual({ open: false, activity: 1 }); expect(w.dialog.hidden).toBe(true);
    expect(w.entry.focus).toHaveBeenCalled(); expect(w.doc.body.style.overflow).toBe("auto");
    w.click("Enter Interactive Experience"); expect(w.state).toEqual({ open: true, activity: 1 });
    expect(w.headings[1].focus).toHaveBeenCalled();
  });
  it("handles Escape and hidden parent tabs without resetting activity progress", () => {
    const w = workspace(); w.click("Enter Interactive Experience"); w.click("Continue");
    expect(w.escape()).toHaveBeenCalledOnce(); expect(w.state).toEqual({ open: false, activity: 1 });
    w.click("Enter Interactive Experience"); w.hideAncestor();
    expect(w.state).toEqual({ open: false, activity: 1 }); expect(w.dialog.open).toBe(false);
  });
  it("returns from the final activity without gates and re-enters at that activity", () => {
    const w = workspace(); w.click("Enter Interactive Experience"); w.click("Continue"); w.click("Continue"); w.click("Return to lesson");
    expect(w.state).toEqual({ open: false, activity: 2 });
    w.click("Enter Interactive Experience"); expect(w.state.activity).toBe(2);
  });
  it("closes the native dialog and disconnects lifecycle work on unmount", () => {
    const w = workspace(); w.click("Enter Interactive Experience"); expect(w.observers.size).toBe(1);
    w.unmount(); expect(w.observers.size).toBe(0); expect(w.dialog.open).toBe(false); expect(w.doc.body.style.overflow).toBe("auto");
  });
  it("makes deterministic immutable transitions and independent navigation states", () => {
    const before = Object.freeze({ open: false, activity: 1 });
    expect(workspaceTransition(before, { type: "continue" }, 3)).toEqual({ open: false, activity: 2 });
    expect(before.activity).toBe(1); expect(workspaceTransition(before, { type: "previous" }, 3).activity).toBe(0);
  });
});
