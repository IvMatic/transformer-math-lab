import { afterEach, describe, expect, it, vi } from "vitest";
import { useCallback, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useCoordinateDrag, type UseCoordinateDragOptions } from "./useCoordinateDrag";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useCallback: vi.fn(actual.useCallback), useLayoutEffect: vi.fn(actual.useLayoutEffect),
    useRef: vi.fn(actual.useRef), useState: vi.fn(actual.useState) };
});
afterEach(() => {
  for (const hook of [useCallback, useLayoutEffect, useRef, useState]) vi.mocked(hook).mockReset();
  vi.unstubAllGlobals();
});

const coordinates = { originX: 170, originY: 170, scale: 25 };
type Drag = ReturnType<typeof useCoordinateDrag>;

// Retained hook slots and controlled commits, following the playback hook tests.
// This exercises the real controller/effects, not React DOM or Safari/WebKit.
// Native touch dispatch, hydration and actual Strict Mode still need browser QA.
function harness(initial: UseCoordinateDragOptions = { coordinates, onChange: vi.fn() }) {
  const slots: any[] = [];
  const pending: (() => void)[] = [];
  let cursor = 0, dirty = true, live = true, options = initial, value: Drag;
  const same = (a?: readonly unknown[], b?: readonly unknown[]) =>
    !!a && !!b && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
  function render() {
    cursor = 0;
    vi.mocked(useState).mockImplementation(((initialValue: unknown) => {
      const index = cursor++;
      if (!slots[index]) {
        const slot = { state: initialValue, set: (next: unknown) => {
          if (!live) throw new Error("State update after unmount");
          if (!Object.is(slot.state, next)) { slot.state = next; dirty = true; }
        } };
        slots[index] = slot;
      }
      return [slots[index].state, slots[index].set];
    }) as typeof useState);
    vi.mocked(useRef).mockImplementation(((initialValue: unknown) => {
      const index = cursor++;
      return slots[index] ??= { current: initialValue };
    }) as typeof useRef);
    vi.mocked(useCallback).mockImplementation(((callback: unknown, deps: readonly unknown[]) => {
      const index = cursor++;
      if (!slots[index] || !same(slots[index].deps, deps)) slots[index] = { callback, deps };
      return slots[index].callback;
    }) as typeof useCallback);
    vi.mocked(useLayoutEffect).mockImplementation((effect, deps) => {
      const index = cursor++, old = slots[index];
      if (!old || !same(old.deps, deps)) {
        const slot = { effect, deps, cleanup: old?.cleanup };
        slots[index] = slot;
        pending.push(() => { slot.cleanup?.(); slot.cleanup = effect(); });
      }
    });
    value = useCoordinateDrag(options);
  }
  function commit() { while (pending.length) pending.shift()!(); }
  function flush() {
    let attempts = 0;
    while (dirty) {
      if (++attempts > 20) throw new Error("Unbounded hook rerender");
      dirty = false; render(); commit();
    }
    return value;
  }
  flush();
  return {
    get: flush,
    attach(node: SVGSVGElement | null) { flush().svgRef(node); return flush(); },
    configure(next: UseCoordinateDragOptions) { options = next; dirty = true; return flush(); },
    prepare(next: UseCoordinateDragOptions) { options = next; render(); },
    commit() { commit(); return flush(); },
    reconnectEffects() {
      for (const slot of slots) slot?.cleanup?.();
      for (const slot of slots) if (slot?.effect) slot.cleanup = slot.effect();
      return flush();
    },
    unmount() { live = false; for (const slot of slots) slot?.cleanup?.(); },
  };
}

function eventTarget() {
  const listeners = new Map<string, Set<(event: any) => void>>();
  return {
    listeners,
    addEventListener: vi.fn((type: string, fn: (event: any) => void) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    }),
    removeEventListener: vi.fn((type: string, fn: (event: any) => void) => { listeners.get(type)?.delete(fn); }),
    emit(type: string, event: object = {}) { for (const fn of [...listeners.get(type) ?? []]) fn(event); },
  };
}
function environment() {
  const view = eventTarget();
  const doc = { ...eventTarget(), hidden: false, defaultView: view };
  return { view, doc };
}
function svgStub(env = environment()) {
  const captures = new Set<number>();
  const identity = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, is2D: true };
  const api = {
    ...eventTarget(), ownerDocument: env.doc,
    getScreenCTM: vi.fn(() => ({ ...identity, inverse: () => identity })),
    createSVGPoint: () => ({ x: 0, y: 0, matrixTransform() { return { x: this.x, y: this.y }; } }),
    setPointerCapture: vi.fn((id: number) => { captures.add(id); }),
    hasPointerCapture: (id: number) => captures.has(id),
    releasePointerCapture: vi.fn((id: number) => { captures.delete(id); }),
  };
  return { api, captures, env, svg: api as unknown as SVGSVGElement };
}
function pointer(svg: SVGSVGElement, overrides: Record<string, unknown> = {}) {
  return { currentTarget: svg, pointerId: 1, pointerType: "touch", button: 0, buttons: 1,
    clientX: 220, clientY: 145, ...overrides } as unknown as ReactPointerEvent<SVGSVGElement>;
}

describe("Coordinate drag native movement binding — mocked lifecycle", () => {
  it("waits for a committed SVG, exposes a stable ref and omits React movement", () => {
    const h = harness(), initial = h.get(), s = svgStub();
    expect(initial.dragging).toBe(false);
    expect(initial.handlers).not.toHaveProperty("onPointerMove");
    expect(Object.keys(initial.handlers)).toEqual(["onPointerDown", "onPointerUp", "onPointerCancel", "onLostPointerCapture"]);
    initial.svgRef(s.svg);
    expect(s.api.addEventListener).not.toHaveBeenCalled();
    expect(h.get().svgRef).toBe(initial.svgRef);
    expect(s.api.addEventListener).toHaveBeenCalledExactlyOnceWith("pointermove", expect.any(Function));
    expect(s.api.listeners.get("pointermove")?.size).toBe(1);
    expect(s.env.doc.addEventListener.mock.calls.map(([type]) => type)).toEqual(["visibilitychange"]);
    expect(s.env.view.addEventListener.mock.calls.map(([type]) => type)).toEqual(["blur"]);
    h.unmount();
  });

  it.each(["mouse", "touch", "pen"])("processes one native %s move once through the real controller", pointerType => {
    const onChange = vi.fn(), h = harness({ coordinates, onChange }), s = svgStub();
    h.attach(s.svg);
    s.api.emit("pointermove", pointer(s.svg, { pointerType }));
    expect(onChange).not.toHaveBeenCalled();
    h.get().handlers.onPointerDown(pointer(s.svg, { pointerType }));
    expect(h.get().dragging).toBe(true);
    onChange.mockClear();
    // Native fields need not be own/enumerable properties. The bound SVG, not
    // an event snapshot's currentTarget, must be passed to the controller.
    const move = Object.create({ pointerId: 1, pointerType, button: -1, buttons: 1,
      clientX: 245, clientY: 120, currentTarget: null });
    s.api.emit("pointermove", move);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ x: 3, y: 2 });
    expect(s.api.addEventListener).toHaveBeenCalledOnce();
    h.get().handlers.onPointerUp(pointer(s.svg, { pointerType }));
    expect(h.get().dragging).toBe(false);
    expect(s.captures.size).toBe(0);
    h.unmount();
  });

  it("keeps capture/listeners stable across dragging rerenders and fresh committed options", () => {
    const onChange = vi.fn(), next = vi.fn(), h = harness({ coordinates, onChange }), s = svgStub();
    const ref = h.attach(s.svg).svgRef;
    h.get().handlers.onPointerDown(pointer(s.svg)); h.get();
    h.configure({ coordinates: { originX: 0, originY: 0, scale: 50 }, onChange: next });
    s.api.emit("pointermove", pointer(s.svg, { clientX: 250, clientY: 100 }));
    expect(next).toHaveBeenCalledExactlyOnceWith({ x: 5, y: -2 });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(h.get().svgRef).toBe(ref);
    expect(h.get().dragging).toBe(true);
    expect(s.api.addEventListener).toHaveBeenCalledOnce();
    expect(s.api.removeEventListener).not.toHaveBeenCalled();
    expect(s.api.releasePointerCapture).not.toHaveBeenCalled();
    h.unmount();
  });

  it("does not publish callback/config changes before their layout commit", () => {
    const previous = vi.fn(), next = vi.fn(), h = harness({ coordinates, onChange: previous }), s = svgStub();
    h.attach(s.svg); h.get().handlers.onPointerDown(pointer(s.svg)); previous.mockClear();
    h.prepare({ coordinates: { ...coordinates, scale: 50 }, onChange: next });
    s.api.emit("pointermove", pointer(s.svg));
    expect(previous).toHaveBeenCalledExactlyOnceWith({ x: 2, y: 1 });
    expect(next).not.toHaveBeenCalled();
    h.commit(); s.api.emit("pointermove", pointer(s.svg));
    expect(next).toHaveBeenCalledExactlyOnceWith({ x: 1, y: 0.5 });
    h.unmount();
  });

  it("removes the old listener and releases capture on element replacement", () => {
    const onChange = vi.fn(), env = environment(), old = svgStub(env), next = svgStub(env);
    const h = harness({ coordinates, onChange });
    h.attach(old.svg); h.get().handlers.onPointerDown(pointer(old.svg)); h.get();
    const oldListener = old.api.addEventListener.mock.calls[0][1];
    h.attach(next.svg);
    expect(old.api.removeEventListener).toHaveBeenCalledExactlyOnceWith("pointermove", oldListener);
    expect(old.api.listeners.get("pointermove")?.size).toBe(0);
    expect(old.api.releasePointerCapture).toHaveBeenCalledExactlyOnceWith(1);
    expect(h.get().dragging).toBe(false);
    expect(next.api.listeners.get("pointermove")?.size).toBe(1);
    h.get().handlers.onPointerDown(pointer(next.svg)); onChange.mockClear();
    oldListener(pointer(old.svg)); old.api.emit("pointermove", pointer(old.svg));
    expect(onChange).not.toHaveBeenCalled();
    next.api.emit("pointermove", pointer(next.svg)); expect(onChange).toHaveBeenCalledOnce();
    expect(env.doc.listeners.get("visibilitychange")?.size).toBe(1);
    h.unmount();
  });

  it("handles ref detachment and reattachment without stale dragging state", () => {
    const h = harness(), s = svgStub();
    h.attach(s.svg); h.get().handlers.onPointerDown(pointer(s.svg));
    expect(h.get().dragging).toBe(true);
    h.attach(null);
    expect(s.captures.size).toBe(0); expect(h.get().dragging).toBe(false);
    expect(s.api.listeners.get("pointermove")?.size).toBe(0);
    h.attach(s.svg);
    expect(s.api.listeners.get("pointermove")?.size).toBe(1);
    expect(h.get().dragging).toBe(false);
    h.unmount();
  });

  it("replays effect cleanup/setup with one listener and no resumed interaction", () => {
    const onChange = vi.fn(), h = harness({ coordinates, onChange }), s = svgStub();
    h.attach(s.svg); h.get().handlers.onPointerDown(pointer(s.svg)); h.get();
    for (let i = 0; i < 3; i++) h.reconnectEffects();
    expect(s.captures.size).toBe(0); expect(h.get().dragging).toBe(false);
    expect(s.api.listeners.get("pointermove")?.size).toBe(1);
    expect(s.env.doc.listeners.get("visibilitychange")?.size).toBe(1);
    expect(s.env.view.listeners.get("blur")?.size).toBe(1);
    onChange.mockClear(); s.api.emit("pointermove", pointer(s.svg));
    expect(onChange).not.toHaveBeenCalled();
    h.get().handlers.onPointerDown(pointer(s.svg)); onChange.mockClear();
    s.api.emit("pointermove", pointer(s.svg)); expect(onChange).toHaveBeenCalledOnce();
    h.unmount();
  });

  it("unmounts without state updates and ignores saved or subsequently dispatched moves", () => {
    const onChange = vi.fn(), h = harness({ coordinates, onChange }), s = svgStub();
    h.attach(s.svg); h.get().handlers.onPointerDown(pointer(s.svg)); h.get();
    const saved = s.api.addEventListener.mock.calls[0][1];
    expect(() => h.unmount()).not.toThrow();
    expect(s.captures.size).toBe(0); onChange.mockClear();
    s.api.emit("pointermove", pointer(s.svg)); saved(pointer(s.svg));
    expect(onChange).not.toHaveBeenCalled();
    expect(s.env.doc.listeners.get("visibilitychange")?.size).toBe(0);
    expect(s.env.view.listeners.get("blur")?.size).toBe(0);
  });

  it.each(["onPointerUp", "onPointerCancel", "onLostPointerCapture", "cancel"] as const)(
    "retains %s cancellation and allows an explicit new drag", method => {
      const onChange = vi.fn(), h = harness({ coordinates, onChange }), s = svgStub();
      h.attach(s.svg); h.get().handlers.onPointerDown(pointer(s.svg)); h.get();
      if (method === "cancel") h.get().cancel(); // Also used by hidden-workspace observers.
      else h.get().handlers[method](pointer(s.svg));
      expect(s.captures.size).toBe(0); expect(h.get().dragging).toBe(false);
      onChange.mockClear(); s.api.emit("pointermove", pointer(s.svg)); expect(onChange).not.toHaveBeenCalled();
      h.get().handlers.onPointerDown(pointer(s.svg)); expect(h.get().dragging).toBe(true);
      h.unmount();
    }
  );

  it.each(["visibility", "blur"])("cancels on %s interruption without automatically resuming", kind => {
    const onChange = vi.fn(), h = harness({ coordinates, onChange }), s = svgStub();
    h.attach(s.svg); h.get().handlers.onPointerDown(pointer(s.svg)); h.get();
    if (kind === "visibility") { s.env.doc.hidden = true; s.env.doc.emit("visibilitychange"); }
    else s.env.view.emit("blur");
    expect(s.captures.size).toBe(0); expect(h.get().dragging).toBe(false);
    s.env.doc.hidden = false; s.env.doc.emit("visibilitychange");
    onChange.mockClear(); s.api.emit("pointermove", pointer(s.svg)); expect(onChange).not.toHaveBeenCalled();
    h.unmount();
  });

  it("keeps simultaneous instances and their listener cleanup independent", () => {
    const env = environment(), a = svgStub(env), b = svgStub(env), changeA = vi.fn(), changeB = vi.fn();
    const first = harness({ coordinates, onChange: changeA }), second = harness({ coordinates, onChange: changeB });
    first.attach(a.svg); second.attach(b.svg);
    first.get().handlers.onPointerDown(pointer(a.svg)); second.get().handlers.onPointerDown(pointer(b.svg));
    changeA.mockClear(); changeB.mockClear();
    a.api.emit("pointermove", pointer(a.svg)); expect(changeA).toHaveBeenCalledOnce(); expect(changeB).not.toHaveBeenCalled();
    first.unmount(); b.api.emit("pointermove", pointer(b.svg));
    expect(changeB).toHaveBeenCalledOnce(); expect(second.get().dragging).toBe(true);
    expect(b.captures.has(1)).toBe(true);
    expect(env.doc.listeners.get("visibilitychange")?.size).toBe(1);
    second.unmount(); expect(env.doc.listeners.get("visibilitychange")?.size).toBe(0);
  });

  it("ignores unrelated pointers and cancels if the native transform becomes unavailable", () => {
    const onChange = vi.fn(), h = harness({ coordinates, onChange }), s = svgStub();
    h.attach(s.svg); h.get().handlers.onPointerDown(pointer(s.svg)); onChange.mockClear();
    s.api.emit("pointermove", pointer(s.svg, { pointerId: 2 })); expect(onChange).not.toHaveBeenCalled();
    s.api.getScreenCTM.mockImplementation(() => { throw new Error("detached transform"); });
    s.api.emit("pointermove", pointer(s.svg));
    expect(onChange).not.toHaveBeenCalled(); expect(h.get().dragging).toBe(false);
    expect(s.captures.size).toBe(0);
    h.unmount();
  });

  it("server-renders without browser globals or native listener registration", () => {
    vi.stubGlobal("window", undefined); vi.stubGlobal("document", undefined);
    function Example() {
      const { svgRef, handlers, dragging } = useCoordinateDrag({ coordinates, onChange: () => {} });
      return <svg ref={svgRef} {...handlers} data-dragging={dragging} />;
    }
    expect(renderToStaticMarkup(<Example />)).toBe('<svg data-dragging="false"></svg>');
  });
});
