import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useEffect, useId, useReducer, useRef, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useCoordinateDrag } from "../../../hooks/useCoordinateDrag";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import { createIntroductionState, introductionReducer, type IntroductionAction } from "../../../lib/math/vectorIntroduction";
import VectorIntroductionExperience, { describeMovement } from "./VectorIntroductionExperience";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useId: vi.fn(actual.useId), useReducer: vi.fn(actual.useReducer), useRef: vi.fn(actual.useRef), useEffect: vi.fn(actual.useEffect) };
});
vi.mock("../../../hooks/useCoordinateDrag", async original => { const actual = await original<typeof import("../../../hooks/useCoordinateDrag")>(); return { ...actual, useCoordinateDrag: vi.fn(actual.useCoordinateDrag) }; });
vi.mock("../../../hooks/useAnimationPlayback", async original => { const actual = await original<typeof import("../../../hooks/useAnimationPlayback")>(); return { ...actual, useAnimationPlayback: vi.fn(actual.useAnimationPlayback) }; });
afterEach(() => { for (const hook of [useId, useReducer, useRef, useEffect, useCoordinateDrag, useAnimationPlayback]) vi.mocked(hook).mockReset(); vi.unstubAllGlobals(); });
function nodes(tree: ReactNode, type: string): any[] {
  if (Array.isArray(tree)) return tree.flatMap(item => nodes(item, type));
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type)];
}
// Local state and hook-boundary tests; no actual browser mounting or capture.
function experience() {
  let state = createIntroductionState(), dragging = false;
  const cancel = vi.fn(), effects: (() => void | (() => void))[] = [];
  const root = { parentElement: { parentElement: null }, closest: vi.fn(() => null as object | null) };
  const playback = { position: 0, status: "paused", containerRef: vi.fn(), reset: vi.fn(), play: vi.fn(), pause: vi.fn(), replay: vi.fn(), seek: vi.fn(), resume: vi.fn() };
  vi.mocked(useId).mockReturnValue("intro-test");
  vi.mocked(useReducer).mockImplementation((() => [state, (action: IntroductionAction) => { state = introductionReducer(state, action); }]) as typeof useReducer);
  vi.mocked(useRef).mockReturnValue({ current: root });
  vi.mocked(useEffect).mockImplementation(effect => { effects.push(effect); });
  vi.mocked(useCoordinateDrag).mockImplementation(() => ({ cancel, dragging, handlers: {} as ReturnType<typeof useCoordinateDrag>["handlers"] }));
  vi.mocked(useAnimationPlayback).mockReturnValue(playback as ReturnType<typeof useAnimationPlayback>);
  function activity(index: number) {
    const activity = VectorIntroductionExperience().props.activities[index];
    return activity.content.type(activity.content.props) as ReactNode;
  }
  return { state: () => state, root, cancel, effects, playback, activity,
    html: (index: number) => renderToStaticMarkup(activity(index)),
    drag(index: number, x: number, y: number) { activity(index); vi.mocked(useCoordinateDrag).mock.calls.at(-1)![0].onChange({ x, y }); },
    dragging(value: boolean) { dragging = value; },
    click(index: number, label: string) { nodes(activity(index), "button").find(node => node.children === label).onClick(); },
  };
}

describe("First three immersive vector activities", () => {
  it("server-renders a readable, unnumbered plane and keyboard controls, not old phase content", () => {
    const html = renderToStaticMarkup(<VectorIntroductionExperience />);
    expect((html.match(/data-learning-activity=/g) ?? [])).toHaveLength(3);
    expect(html).toContain("Move the blue point to the destination.");
    expect(html).toContain("An arrow can represent your displacement.");
    expect(html).toContain("Move the entire blue arrow to another position.");
    expect(html).toContain("6 steps right and 2 steps up");
    expect(html).toContain('aria-label="Move the blue point"');
    expect(html).not.toContain('class="cartesian-plane"'); expect(html).not.toContain('katex');
    expect(html).not.toContain('data-phase'); expect(html).not.toContain('Check construction');
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("keeps movement and the following arrow synchronized through the sole point state", () => {
    const e = experience();
    e.drag(0, 3, 1);
    expect(e.html(0)).toContain("You reached the destination.");
    e.playback.position = 1;
    const html = e.html(1);
    expect(html).toContain('x1="165" y1="245" x2="435" y2="155"');
    expect(html).toContain("6 steps right and 2 steps up");
    expect(e.state().movement.point).toEqual({ x: 3, y: 1 });
    e.activity(2); e.activity(0); // Revisiting does not recreate owner state.
    expect(e.state().movement.point).toEqual({ x: 3, y: 1 });
  });
  it("provides equivalent keyboard movement with useful nonvisual destination distances", () => {
    const e = experience(); e.click(0, "Move right"); e.click(0, "Move up");
    expect(e.state().movement.point).toEqual({ x: -2.75, y: -0.75 });
    expect(e.html(0)).toContain("5.75 steps right and 1.75 steps up"); expect(e.cancel).toHaveBeenCalled();
    expect(e.html(0)).toContain('aria-label="Move up a quarter step"');
    for (let i = 0; i < 20; i++) e.click(0, "Move left");
    expect(e.state().movement.point.x).toBe(-5);
    e.drag(0, 3, 0.75); e.click(0, "Move up");
    expect(e.html(0)).toContain("You reached the destination.");
  });
  it("preserves translation length and direction with either dragging or native movement buttons", () => {
    const e = experience(); e.drag(2, 4, 3);
    expect(e.state().translation.start).toEqual({ x: -1, y: 1 });
    e.click(2, "Move left");
    expect(e.state().translation.start).toEqual({ x: -1.25, y: 1 });
    const html = e.html(2);
    expect(html).toContain("Both arrows represent 6 steps right and 2 steps up.");
    expect(html).toContain('x1="243.75" y1="155" x2="513.75" y2="65"');
    expect(html).toContain('vector-introduction-reference'); expect(html).toContain("same free vector");
  });
  it("changes curated examples only through explicit optional actions", () => {
    const e = experience(), translation = e.state().translation;
    e.activity(1); e.activity(2); expect(e.state()).toEqual(createIntroductionState());
    e.click(0, "Try another destination"); expect(e.state().movement.variation).toBe("left-and-down");
    expect(e.state().translation).toBe(translation);
    e.drag(0, -2, -1); expect(e.html(0)).toContain("You reached");
    const movement = e.state().movement;
    e.click(2, "Try another displacement"); expect(e.state().movement).toBe(movement);
    expect(e.html(2)).toContain("5 steps left and 3 steps down");
  });
  it("describes coincident equal arrows without claiming different starting positions", () => {
    const e = experience(); e.drag(2, -3, -1);
    expect(e.html(2)).toContain("Their starting positions currently coincide.");
    expect(e.html(2)).not.toContain("their starting positions differ");
    expect(e.html(2)).toContain("same free vector");
  });
  it("renders zero displacement without an invented arrow and retains a manual non-animated alternative", () => {
    const e = experience();
    expect(e.html(1)).toContain("no direction is assigned"); expect(e.html(1)).not.toContain('<marker');
    e.drag(0, 3, 1);
    e.click(1, "Show whole arrow"); expect(e.playback.seek).toHaveBeenCalledWith(1);
    e.click(1, "Play arrow"); expect(e.playback.play).toHaveBeenCalledOnce();
    e.playback.status = "playing"; e.click(1, "Pause arrow"); expect(e.playback.pause).toHaveBeenCalledOnce();
    e.playback.status = "completed"; e.click(1, "Replay arrow"); expect(e.playback.replay).toHaveBeenCalledOnce();
    expect(e.html(1)).toContain("Reduced-motion preferences");
    expect(nodes(e.activity(1), "div")[0].ref).toBe(e.playback.containerRef);
  });
  it("does not reset playback from navigation renders, but resets when movement changes", () => {
    const e = experience(); e.activity(1);
    const old = vi.mocked(useEffect).mock.calls.at(-1)!;
    e.activity(1); expect(vi.mocked(useEffect).mock.calls.at(-1)![1]).toEqual(old[1]);
    e.drag(0, 1, 2); e.activity(1);
    const changed = vi.mocked(useEffect).mock.calls.at(-1)!;
    expect(changed[1]).not.toEqual(old[1]); changed[0](); expect(e.playback.reset).toHaveBeenCalledOnce();
  });
  it("suppresses continuous drag announcements while preserving feedback after interaction", () => {
    const e = experience(); e.dragging(true); expect(e.html(0)).toContain('aria-live="off"');
    e.dragging(false); expect(e.html(0)).toContain('aria-live="polite"');
  });
  it("cancels hidden interactions and rejects late hidden pointer updates without losing state", () => {
    const e = experience(); e.drag(2, -2, 0);
    let notify = () => {};
    const disconnect = vi.fn(), observe = vi.fn();
    vi.stubGlobal("MutationObserver", class { constructor(callback: () => void) { notify = callback; } observe = observe; disconnect = disconnect; });
    const cleanup = e.effects.at(-1)!(); e.cancel.mockClear();
    e.root.closest.mockReturnValue(e.root.parentElement); notify(); expect(e.cancel).toHaveBeenCalledOnce();
    const before = e.state(); e.drag(2, 0, 2); expect(e.state()).toBe(before);
    e.root.closest.mockReturnValue(null); notify(); expect(e.state()).toBe(before);
    expect(observe).toHaveBeenCalledWith(e.root.parentElement, { attributes: true, attributeFilter: ["hidden"] });
    if (typeof cleanup === "function") cleanup(); expect(disconnect).toHaveBeenCalledOnce();
  });
  it("describes signed, fractional, axis-aligned and zero movements without equations", () => {
    expect(describeMovement({ x: -1, y: 0.25 })).toBe("1 step left and 0.25 steps up");
    expect(describeMovement({ x: 0, y: -2 })).toBe("2 steps down");
    expect(describeMovement({ x: 0, y: 0 })).toBe("no movement");
  });
});
