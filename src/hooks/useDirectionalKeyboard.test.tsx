import { afterEach, describe, expect, it, vi } from "vitest";
import { useEffect, useLayoutEffect, useRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useDirectionalKeyboard } from "./useDirectionalKeyboard";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useEffect: vi.fn(actual.useEffect), useLayoutEffect: vi.fn(actual.useLayoutEffect), useRef: vi.fn(actual.useRef) };
});
afterEach(() => { for (const hook of [useEffect, useLayoutEffect, useRef]) vi.mocked(hook).mockReset(); vi.unstubAllGlobals(); });

// Element matching and event delivery are mocked boundaries, not Safari/WebKit.
class Node {
  open = true; hidden = false; inert = false; isConnected = true; disabled = false;
  interactive = false; directional = false; group = false;
  ownerDocument = { hidden: false };
  listeners = new Set<EventListener>();
  constructor(public kind: string, public parent: Node | null = null) {}
  closest(selector: string): Node | null {
    for (let node: Node | null = this; node; node = node.parent) {
      if (selector === "dialog" ? node.kind === "dialog" : selector === "[hidden], [inert]" ? node.hidden || node.inert : selector === "[data-directional-controls]" ? node.group : node.interactive) return node;
    }
    return null;
  }
  contains(child: Node) { for (let node: Node | null = child; node; node = node.parent) if (node === this) return true; return false; }
  matches(selector: string) { return selector === ":disabled" ? this.disabled : this.kind === "button" && this.directional; }
  addEventListener = vi.fn((type: string, listener: EventListener) => { expect(type).toBe("keydown"); this.listeners.add(listener); });
  removeEventListener = vi.fn((type: string, listener: EventListener) => { expect(type).toBe("keydown"); this.listeners.delete(listener); });
}
function keyboard(standalone = false) {
  vi.stubGlobal("Element", Node);
  const dialog = new Node("dialog"), root = new Node("activity", standalone ? null : dialog), heading = new Node("heading", dialog);
  const scope = standalone ? root : dialog;
  const activityRef = { current: root as unknown as HTMLElement };
  const keyboardTargetRef: { current: Element | null } = { current: null };
  const onMove = vi.fn();
  let retained: any, setup: any, cleanup: any;
  vi.mocked(useRef).mockImplementation(((initial: unknown) => retained ??= { current: initial }) as typeof useRef);
  vi.mocked(useLayoutEffect).mockImplementation(callback => { callback(); });
  vi.mocked(useEffect).mockImplementation(callback => { if (!setup) { setup = callback; cleanup = callback(); } });
  const render = (step = 0.1, callback = onMove, enabled = true) => useDirectionalKeyboard({ activityRef, keyboardTargetRef, step, onMove: callback, enabled });
  render();
  return { root, dialog, scope, heading, onMove, render, keyboardTargetRef,
    key(key: string, target: Node = heading, extra = {}) {
      const event = { key, target, defaultPrevented: false, altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, isComposing: false, preventDefault: vi.fn(), ...extra };
      for (const listener of scope.listeners) listener(event as unknown as Event);
      return event;
    },
    cleanup: () => cleanup?.(),
    reconnect() { cleanup?.(); cleanup = setup(); },
  };
}

describe("Activity-scoped directional keyboard — mocked lifecycle", () => {
  it.each([["ArrowUp", 0, 0.1], ["ArrowDown", 0, -0.1], ["ArrowLeft", -0.1, 0], ["ArrowRight", 0.1, 0]])("handles %s from initial dialog/heading focus", (key, x, y) => {
    const h = keyboard();
    expect(h.key(key).preventDefault).toHaveBeenCalledOnce();
    expect(h.onMove).toHaveBeenCalledExactlyOnceWith({ x, y });
    h.key(key, h.dialog); expect(h.onMove).toHaveBeenCalledTimes(2);
    expect(h.dialog.listeners.size).toBe(1); expect(h.root.listeners.size).toBe(0);
  });
  it("uses the standalone activity as its scope when there is no dialog", () => {
    const h = keyboard(true); h.key("ArrowUp", h.root);
    expect(h.root.listeners.size).toBe(1); expect(h.dialog.listeners.size).toBe(0);
    expect(h.onMove).toHaveBeenCalledOnce();
  });
  it("uses committed callback/step changes without adding listeners", () => {
    const h = keyboard(), next = vi.fn(); h.render(0.25, next); h.key("ArrowRight");
    expect(next).toHaveBeenCalledExactlyOnceWith({ x: 0.25, y: 0 });
    expect(h.onMove).not.toHaveBeenCalled(); expect(h.scope.addEventListener).toHaveBeenCalledOnce();
  });
  it("leaves native arrows untouched during a static explanation and restores movement without duplicate listeners", () => {
    const h = keyboard(); h.render(0.1, h.onMove, false);
    expect(h.key("ArrowDown").preventDefault).not.toHaveBeenCalled(); expect(h.onMove).not.toHaveBeenCalled();
    h.render(0.1, h.onMove, true);
    expect(h.key("ArrowUp").preventDefault).toHaveBeenCalledOnce(); expect(h.onMove).toHaveBeenCalledOnce();
    expect(h.scope.addEventListener).toHaveBeenCalledOnce();
  });
  it.each(["input", "textarea", "select", "button", "summary", "link", "contenteditable", "ARIA slider", "custom tabindex"])("leaves %s interactions alone", kind => {
    const h = keyboard(), target = new Node(kind, h.root); target.interactive = true;
    expect(h.key("ArrowUp", target).preventDefault).not.toHaveBeenCalled();
    expect(h.onMove).not.toHaveBeenCalled();
  });
  it("allows arrows on its own directional buttons, but not another activity's controls", () => {
    const h = keyboard(), group = new Node("group", h.root); group.group = true;
    const button = new Node("button", group); button.interactive = true; button.directional = true;
    h.key("ArrowUp", button); expect(h.onMove).toHaveBeenCalledOnce();
    button.disabled = true; h.key("ArrowUp", button); expect(h.onMove).toHaveBeenCalledOnce();
    const other = new Node("button", h.dialog); other.interactive = true; other.directional = true;
    h.key("ArrowUp", other); expect(h.onMove).toHaveBeenCalledOnce();
  });
  it("handles arrows on the configured mathematical object without intercepting other controls", () => {
    const h = keyboard(), point = new Node("focusable SVG point", h.root);
    point.interactive = true;
    h.keyboardTargetRef.current = point as unknown as Element;
    expect(h.key("ArrowUp", point).preventDefault).toHaveBeenCalledOnce();
    expect(h.onMove).toHaveBeenCalledExactlyOnceWith({ x: 0, y: 0.1 });
    const button = new Node("button", h.root); button.interactive = true;
    h.key("ArrowUp", button); expect(h.onMove).toHaveBeenCalledOnce();
    h.keyboardTargetRef.current = null;
    expect(h.key("ArrowUp", point).preventDefault).not.toHaveBeenCalled();
    expect(h.onMove).toHaveBeenCalledOnce();
  });
  it("does not route point keyboard input to hidden or closed activities", () => {
    const h = keyboard(), point = new Node("focusable SVG point", h.root);
    point.interactive = true; h.keyboardTargetRef.current = point as unknown as Element;
    h.root.hidden = true; h.key("ArrowRight", point);
    h.root.hidden = false; h.dialog.open = false; h.key("ArrowRight", point);
    expect(h.onMove).not.toHaveBeenCalled();
    h.dialog.open = true; h.key("ArrowRight", point);
    expect(h.onMove).toHaveBeenCalledExactlyOnceWith({ x: 0.1, y: 0 });
  });
  it("ignores hidden, inert, closed, detached and background activities", () => {
    const h = keyboard();
    for (const [object, key, blocked, normal] of [
      [h.root, "hidden", true, false], [h.root, "inert", true, false],
      [h.dialog, "open", false, true], [h.root, "isConnected", false, true],
      [h.root.ownerDocument, "hidden", true, false],
    ] as const) {
      Object.assign(object, { [key]: blocked });
      expect(h.key("ArrowUp").preventDefault).not.toHaveBeenCalled();
      Object.assign(object, { [key]: normal });
    }
    expect(h.onMove).not.toHaveBeenCalled(); h.key("ArrowUp"); expect(h.onMove).toHaveBeenCalledOnce();
  });
  it("does not process another workspace or a nested dialog", () => {
    const h = keyboard();
    h.key("ArrowUp", new Node("heading", new Node("dialog")));
    h.key("ArrowUp", new Node("heading", new Node("dialog", h.root)));
    expect(h.onMove).not.toHaveBeenCalled();
  });
  it("leaves Tab, Escape, activation keys and modified/composing/handled arrows untouched", () => {
    const h = keyboard();
    for (const key of ["Tab", "Escape", "Enter", " "]) expect(h.key(key).preventDefault).not.toHaveBeenCalled();
    for (const flag of ["altKey", "ctrlKey", "metaKey", "shiftKey", "isComposing", "defaultPrevented"]) {
      expect(h.key("ArrowUp", h.heading, { [flag]: true }).preventDefault).not.toHaveBeenCalled();
    }
    expect(h.onMove).not.toHaveBeenCalled();
  });
  it("cleans up on unmount and reconnects with one listener", () => {
    const h = keyboard(); h.reconnect(); expect(h.scope.listeners.size).toBe(1);
    h.cleanup(); expect(h.scope.listeners.size).toBe(0);
    h.key("ArrowUp"); expect(h.onMove).not.toHaveBeenCalled();
  });
  it("keeps independent instances independent", () => {
    const a = keyboard(); const b = keyboard();
    a.key("ArrowUp"); expect(a.onMove).toHaveBeenCalledOnce(); expect(b.onMove).not.toHaveBeenCalled();
    a.cleanup(); b.key("ArrowLeft"); expect(b.onMove).toHaveBeenCalledExactlyOnceWith({ x: -0.1, y: 0 });
  });
  it("server-renders without browser globals", () => {
    function Example() {
      const activityRef = useRef<HTMLElement>(null);
      useDirectionalKeyboard({ activityRef, onMove: () => {} });
      return <div ref={activityRef}>Activity</div>;
    }
    expect(renderToStaticMarkup(<Example />)).toContain("Activity");
  });
});
