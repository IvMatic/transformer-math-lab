import { afterEach, describe, expect, it, vi } from "vitest";
import { useCallback, useLayoutEffect, useReducer, useRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useAnimationPlayback, type AnimationPlayback } from "./useAnimationPlayback";
import type { PlaybackConfig } from "../lib/animation/playback";

vi.mock("react", async (original) => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useCallback: vi.fn(actual.useCallback), useLayoutEffect: vi.fn(actual.useLayoutEffect),
    useReducer: vi.fn(actual.useReducer), useRef: vi.fn(actual.useRef) };
});
afterEach(() => {
  for (const hook of [useCallback, useLayoutEffect, useReducer, useRef]) vi.mocked(hook).mockReset();
  vi.unstubAllGlobals();
});

// Controlled hook/commit harness, not a React DOM renderer. It exercises production
// effects and reducer dispatches with retained slots. Browser hydration, real Strict
// Mode ordering, observer scheduling and assistive technology still need verification.
function harness(environment: ReturnType<typeof browser>, initial: PlaybackConfig = { durationMs: 1000 }) {
  const slots: any[] = [];
  let cursor = 0, dirty = true, live = true, config = initial, value: AnimationPlayback;
  const pending: (() => void)[] = [];
  const same = (a?: readonly unknown[], b?: readonly unknown[]) => !!a && !!b && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
  function render() {
    cursor = 0;
    vi.mocked(useReducer).mockImplementation(((reducer: any, initialState: any) => {
      const index = cursor++;
      if (!slots[index]) slots[index] = { state: initialState };
      const slot = slots[index];
      return [slot.state, (action: any) => {
        if (!live) throw new Error("State update after unmount");
        const next = reducer(slot.state, action);
        if (!Object.is(next, slot.state)) { slot.state = next; dirty = true; }
      }];
    }) as typeof useReducer);
    vi.mocked(useRef).mockImplementation(((initialValue: any) => {
      const index = cursor++;
      return slots[index] ??= { current: initialValue };
    }) as typeof useRef);
    vi.mocked(useCallback).mockImplementation(((callback: any, deps: readonly unknown[]) => {
      const index = cursor++;
      if (!slots[index] || !same(slots[index].deps, deps)) slots[index] = { callback, deps };
      return slots[index].callback;
    }) as typeof useCallback);
    vi.mocked(useLayoutEffect).mockImplementation((effect, deps) => {
      const index = cursor++;
      const old = slots[index];
      if (!old || !same(old.deps, deps)) {
        const slot = { effect, deps, cleanup: old?.cleanup };
        slots[index] = slot;
        pending.push(() => { slot.cleanup?.(); slot.cleanup = effect(); });
      }
    });
    value = useAnimationPlayback(config);
  }
  function flush() {
    let attempts = 0;
    while (dirty) {
      if (++attempts > 20) throw new Error("Unbounded render loop");
      dirty = false;
      render();
      while (pending.length) pending.shift()!();
    }
    return value;
  }
  flush();
  const api = {
    get: flush,
    frame(time: number) { environment.frame(time); return flush(); },
    configure(next: PlaybackConfig) { config = next; dirty = true; return flush(); },
    reconnectEffects() {
      for (const slot of slots) slot?.cleanup?.();
      for (const slot of slots) if (slot?.effect) slot.cleanup = slot.effect();
      return flush();
    },
    unmount() { for (const slot of slots) slot?.cleanup?.(); live = false; },
  };
  environment.flushers.add(flush);
  return api;
}

function browser() {
  let id = 0;
  const frames = new Map<number, FrameRequestCallback>();
  const cancelled: FrameRequestCallback[] = [];
  const visibility = new Set<() => void>(), changes = new Set<() => void>();
  const observers = new Set<{ callback: () => void; nodes: object[] }>();
  const flushers = new Set<() => unknown>();
  const doc = { hidden: false,
    addEventListener: (_: string, fn: () => void) => visibility.add(fn),
    removeEventListener: (_: string, fn: () => void) => visibility.delete(fn) };
  const motion = { matches: false,
    addEventListener: (_: string, fn: () => void) => changes.add(fn),
    removeEventListener: (_: string, fn: () => void) => changes.delete(fn) };
  const win = {
    matchMedia: vi.fn(() => motion),
    requestAnimationFrame: vi.fn((fn: FrameRequestCallback) => { frames.set(++id, fn); return id; }),
    cancelAnimationFrame: vi.fn((key: number) => { if (frames.has(key)) cancelled.push(frames.get(key)!); frames.delete(key); }),
  };
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", doc);
  vi.stubGlobal("MutationObserver", class {
    record: { callback: () => void; nodes: object[] };
    constructor(callback: () => void) { this.record = { callback, nodes: [] }; }
    observe(node: object) { this.record.nodes.push(node); observers.add(this.record); }
    disconnect() { this.record.nodes = []; observers.delete(this.record); }
  });
  function flush() { for (const fn of flushers) fn(); }
  return {
    frames, cancelled, visibility, changes, observers, motion, win, flushers,
    frame(time: number) {
      for (const [key, fn] of [...frames]) { frames.delete(key); fn(time); }
    },
    hide(hidden: boolean) { doc.hidden = hidden; for (const fn of visibility) fn(); flush(); },
    reduceMotion(matches: boolean) { motion.matches = matches; for (const fn of changes) fn(); flush(); },
    notifyHidden() { for (const observer of [...observers]) observer.callback(); flush(); },
  };
}

describe("Animation playback adapter — mocked lifecycle", () => {
  it("starts paused without scheduling and advances only after a timestamp baseline", () => {
    const env = browser(), h = harness(env);
    expect(h.get().status).toBe("paused"); expect(env.frames.size).toBe(0);
    h.get().play(); h.get(); expect(env.frames.size).toBe(1);
    expect(h.frame(100).position).toBe(0);
    expect(h.frame(350).position).toBe(0.25);
    expect(env.frames.size).toBe(1);
  });
  it("keeps repeated Play/Resume to one frame and retains the active baseline", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(0);
    h.get().play(); h.get().resume(); h.get();
    expect(env.frames.size).toBe(1);
    expect(h.frame(200).position).toBe(0.2);
  });
  it("cancels immediately on pause and discards time until an explicit resume baseline", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(100); h.frame(350);
    h.get().pause(); expect(env.frames.size).toBe(0);
    expect(h.get().position).toBe(0.25);
    h.get().resume(); h.get();
    expect(h.frame(10000).position).toBe(0.25);
    expect(h.frame(10250).position).toBe(0.5);
  });
  it("resets paused, replays while already playing, and resets the frame baseline", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(0); h.frame(300);
    h.get().replay(); expect(env.frames.size).toBe(0);
    expect(h.get().status).toBe("playing"); expect(h.get().position).toBe(0);
    expect(h.frame(1000).position).toBe(0);
    expect(h.frame(1200).position).toBe(0.2);
    h.get().reset(); expect(h.get().status).toBe("paused");
    expect(h.get().position).toBe(0); expect(env.frames.size).toBe(0);
  });
  it("seeks while playing, pauses, clamps and preserves manual stepping", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(0);
    h.get().seek(0.5); expect(env.frames.size).toBe(0);
    expect(h.get().status).toBe("paused"); expect(h.get().position).toBe(0.5);
    h.get().seek(2); expect(h.get().status).toBe("completed");
    h.get().seek(-1); expect(h.get().position).toBe(0);
    h.get().play(); h.get(); expect(h.frame(1000).position).toBe(0);
    expect(h.frame(1100).position).toBe(0.1);
  });
  it("completes, cancels frames, leaves Play at the end inert and allows Replay", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(0);
    expect(h.frame(1000).status).toBe("completed"); expect(env.frames.size).toBe(0);
    h.get().play(); h.get(); expect(env.frames.size).toBe(0);
    h.get().replay(); h.get(); expect(env.frames.size).toBe(1);
  });
  it("passes optional frame caps through to the existing reducer", () => {
    const env = browser(), h = harness(env, { durationMs: 4500, maxFrameMs: 100 });
    h.get().play(); h.get(); h.frame(0);
    expect(h.frame(5000).position).toBeCloseTo(100 / 4500, 14);
  });
  it("pauses on document hiding and never automatically resumes", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(0); h.frame(200);
    env.hide(true); expect(h.get().status).toBe("paused"); expect(env.frames.size).toBe(0);
    h.get().play(); h.get(); expect(env.frames.size).toBe(0);
    env.hide(false); expect(h.get().position).toBe(0.2); expect(env.frames.size).toBe(0);
    h.get().resume(); h.get(); expect(h.frame(9000).position).toBe(0.2);
    expect(h.frame(9100).position).toBeCloseTo(0.3, 14);
  });
  it("observes container ancestors and preserves position when a phase becomes hidden", () => {
    const env = browser(), h = harness(env);
    let hidden = false;
    const panel = { parentElement: null };
    const root = { parentElement: panel, closest: () => hidden ? panel : null };
    h.get().containerRef(root as unknown as HTMLElement);
    expect([...env.observers][0].nodes).toEqual([root, panel]);
    h.get().play(); h.get(); h.frame(0); h.frame(200);
    hidden = true; env.notifyHidden();
    expect(h.get().position).toBe(0.2); expect(h.get().status).toBe("paused");
    expect(env.frames.size).toBe(0);
    hidden = false; env.notifyHidden(); expect(env.frames.size).toBe(0);
  });
  it("checks hidden ancestors inside the frame even before observer notification", () => {
    const env = browser(), h = harness(env);
    let hidden = false;
    h.get().containerRef({ parentElement: null, closest: () => hidden ? {} : null } as unknown as HTMLElement);
    h.get().play(); h.get(); h.frame(0);
    hidden = true;
    expect(h.frame(400).position).toBe(0); expect(h.get().status).toBe("paused");
  });
  it("respects reduced motion initially while retaining seeking, reset and paused replay", () => {
    const env = browser(); env.motion.matches = true;
    const h = harness(env);
    h.get().play(); h.get().resume(); h.get(); expect(env.frames.size).toBe(0);
    h.get().seek(0.6); expect(h.get().position).toBe(0.6);
    h.get().replay(); expect(h.get().position).toBe(0); expect(h.get().status).toBe("paused");
    h.get().seek(1); expect(h.get().status).toBe("completed");
    h.get().reset(); expect(h.get().position).toBe(0);
  });
  it("pauses on dynamic reduced motion and requires explicit Play when it is disabled", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(0); h.frame(200);
    env.reduceMotion(true); expect(h.get().position).toBe(0.2);
    expect(h.get().status).toBe("paused"); expect(env.frames.size).toBe(0);
    env.reduceMotion(false); expect(env.frames.size).toBe(0);
    h.get().play(); h.get(); expect(h.frame(10000).position).toBe(0.2);
  });
  it("pauses on configuration changes, preserves position and applies new timing after Play", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(0); h.frame(200);
    const control = h.get().play;
    h.configure({ durationMs: 2000, maxFrameMs: 100 });
    expect(h.get().status).toBe("paused"); expect(h.get().position).toBe(0.2);
    expect(env.frames.size).toBe(0); expect(h.get().play).toBe(control);
    control(); h.get(); h.frame(1000);
    expect(h.frame(1500).position).toBe(0.25);
  });
  it("equivalent config values do not interrupt playback or reset its timestamp", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(0);
    h.configure({ durationMs: 1000 });
    expect(h.frame(200).position).toBe(0.2);
  });
  it("changing only the frame cap pauses and replaces the old scheduling policy", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(0); h.frame(200);
    const stale = [...env.frames.values()][0];
    h.configure({ durationMs: 1000, maxFrameMs: 50 });
    stale(5000); expect(env.frames.size).toBe(0);
    expect(h.get().position).toBe(0.2); expect(h.get().status).toBe("paused");
    h.get().play(); h.get(); h.frame(6000);
    expect(h.frame(6500).position).toBe(0.25);
  });
  it("rebinds hidden-ancestor observation when the container ref changes", () => {
    const env = browser(), h = harness(env);
    const old = { parentElement: null, closest: () => null };
    const hidden = { parentElement: null, closest: () => ({}) };
    h.get().containerRef(old as unknown as HTMLElement);
    h.get().play(); h.get(); h.frame(0); h.frame(100);
    h.get().containerRef(hidden as unknown as HTMLElement);
    expect(h.get().position).toBe(0.1); expect(h.get().status).toBe("paused");
    expect([...env.observers][0].nodes).toEqual([hidden]);
    expect(env.frames.size).toBe(0);
  });
  it("preserves completion across a config change", () => {
    const env = browser(), h = harness(env);
    h.get().seek(1); h.get(); h.configure({ durationMs: 2000 });
    expect(h.get().status).toBe("completed"); expect(h.get().position).toBe(1);
  });
  it("cleans up frames, observers and listeners, including stale callbacks after unmount", () => {
    const env = browser(), h = harness(env);
    h.get().containerRef({ parentElement: null, closest: () => null } as unknown as HTMLElement);
    h.get().play(); h.get(); h.frame(0);
    const stale = [...env.frames.values()][0];
    h.unmount();
    expect(env.frames.size).toBe(0); expect(env.observers.size).toBe(0);
    expect(env.visibility.size).toBe(0); expect(env.changes.size).toBe(0);
    expect(() => stale(200)).not.toThrow();
    expect(env.frames.size).toBe(0);
  });
  it("invalidates a cancelled callback without disturbing a new loop", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(0);
    const stale = [...env.frames.values()][0];
    h.get().pause(); h.get(); h.get().resume(); h.get();
    stale(5000); expect(env.frames.size).toBe(1);
    expect(h.frame(6000).position).toBe(0);
    expect(h.frame(6100).position).toBe(0.1);
  });
  it("handles cleanup/setup replay without leaking frames or restarting playback", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(0); h.frame(200);
    h.reconnectEffects();
    expect(h.get().position).toBe(0.2); expect(h.get().status).toBe("paused");
    expect(env.frames.size).toBe(0); expect(env.visibility.size).toBe(1); expect(env.changes.size).toBe(1);
    h.get().play(); h.get(); expect(env.frames.size).toBe(1);
  });
  it("maintains independent instances, with one scheduled frame per playing instance", () => {
    const env = browser(), a = harness(env), b = harness(env, { durationMs: 2000 });
    a.get().play(); a.get(); b.get().play(); b.get(); expect(env.frames.size).toBe(2);
    env.frame(0); a.get(); b.get(); env.frame(200);
    expect(a.get().position).toBe(0.2); expect(b.get().position).toBe(0.1);
    a.get().pause(); a.get(); expect(env.frames.size).toBe(1);
    b.unmount(); expect(env.frames.size).toBe(0);
  });
  it.each([NaN, Infinity, -1])("pauses safely on invalid RAF timestamp %s", (time) => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); expect(h.frame(time).status).toBe("paused");
    expect(env.frames.size).toBe(0);
  });
  it("pauses on backward timestamps without delivering negative elapsed time", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(100);
    expect(h.frame(50).status).toBe("paused"); expect(h.get().position).toBe(0);
  });
  it("rejects invalid config and seeks without cancelling valid ongoing playback", () => {
    const env = browser(), h = harness(env);
    h.get().play(); h.get(); h.frame(0);
    expect(() => h.get().seek(NaN)).toThrow(RangeError);
    expect(env.frames.size).toBe(1); expect(h.frame(100).position).toBe(0.1);
    expect(() => h.configure({ durationMs: 0 })).toThrow(RangeError);
  });
  it("keeps manual controls available when motion preference APIs are missing", () => {
    const env = browser(); env.win.matchMedia = undefined as never;
    const h = harness(env); h.get().play(); h.get(); expect(env.frames.size).toBe(0);
    h.get().seek(0.5); expect(h.get().position).toBe(0.5);
  });
  it("does not schedule when RAF is unavailable and still permits manual steps", () => {
    const env = browser(); env.win.requestAnimationFrame = undefined as never;
    const h = harness(env);
    h.get().play(); h.get(); expect(h.get().status).toBe("paused");
    h.get().seek(1 / 3); expect(h.get().position).toBe(1 / 3);
  });
  it("blocks Play in an initially hidden document without losing manual position", () => {
    const env = browser(); env.hide(true);
    const h = harness(env); h.get().seek(0.4); h.get().play();
    expect(h.get().position).toBe(0.4); expect(env.frames.size).toBe(0);
    env.hide(false); expect(env.frames.size).toBe(0);
  });
});

describe("Server rendering", () => {
  it("renders a paused snapshot without browser globals", () => {
    vi.stubGlobal("window", undefined); vi.stubGlobal("document", undefined);
    vi.stubGlobal("MutationObserver", undefined);
    function Example() {
      const playback = useAnimationPlayback({ durationMs: 1000 });
      return <output>{playback.status}:{playback.position}</output>;
    }
    expect(renderToStaticMarkup(<Example />)).toBe("<output>paused:0</output>");
  });
});
