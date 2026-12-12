import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import VectorArrow from "../../visualization/VectorArrow";
import PointMarker from "../../visualization/PointMarker";
import DisplacementConceptExplanation from "./DisplacementConceptExplanation";
vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useEffect: vi.fn(actual.useEffect), useId: vi.fn(actual.useId), useMemo: vi.fn(actual.useMemo), useState: vi.fn(actual.useState) };
});
vi.mock("../../../hooks/useAnimationPlayback", async original => {
  const actual = await original<typeof import("../../../hooks/useAnimationPlayback")>();
  return { ...actual, useAnimationPlayback: vi.fn(actual.useAnimationPlayback) };
});
afterEach(() => { for (const hook of [useEffect, useId, useMemo, useState, useAnimationPlayback]) vi.mocked(hook).mockReset(); vi.unstubAllGlobals(); });
function nodes(tree: ReactNode, type: unknown): any[] {
  if (Array.isArray(tree)) return tree.flatMap(item => nodes(item, type));
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  if (tree.type === ExploreActivityLayout) return nodes(ExploreActivityLayout(tree.props as Parameters<typeof ExploreActivityLayout>[0]), type);
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type)];
}
// Controlled hook/SSR contracts, not actual React DOM, browser scheduling or AT.
function illustration() {
  let position = 0, status: "paused" | "playing" | "completed" = "paused", active = true, reduced = false;
  let effect: () => void | (() => void) = () => {}, cleanup: void | (() => void);
  const onContinue = vi.fn();
  const player = { containerRef: vi.fn(), play: vi.fn(() => { status = "playing"; }), pause: vi.fn(() => { status = "paused"; }),
    replay: vi.fn(() => { position = 0; status = "playing"; }), resume: vi.fn(), reset: vi.fn(),
    seek: vi.fn((u: number) => { position = u; status = u === 1 ? "completed" : "paused"; }) };
  vi.mocked(useAnimationPlayback).mockImplementation(() => ({ ...player, position, status }));
  vi.mocked(useId).mockReturnValue("concept-test"); vi.mocked(useMemo).mockImplementation(factory => factory());
  vi.mocked(useEffect).mockImplementation(fn => { effect = fn; });
  vi.mocked(useState).mockImplementation((() => [reduced, (value: boolean) => { reduced = value; }]) as typeof useState);
  const tree = () => DisplacementConceptExplanation({ canInteract: () => active, onContinue });
  return { tree, player, onContinue, html: () => renderToStaticMarkup(tree()),
    choose(index: number) { nodes(tree(), "button").filter(b => b["aria-pressed"] !== undefined)[index].onClick(); },
    click(label: string) { nodes(tree(), "button").find(b => b.children === label).onClick(); },
    frame(u: number) { position = u; status = "playing"; }, close() { active = false; }, reopen() { active = true; },
    commitMotion() { tree(); if (typeof cleanup === "function") cleanup(); cleanup = effect(); },
    unmount() { if (typeof cleanup === "function") cleanup(); },
  };
}
function blue(a: ReturnType<typeof illustration>) { return nodes(nodes(a.tree(), "svg")[0].children, VectorArrow).find(arrow => arrow.color !== "inherit"); }
describe("Understanding displacement", () => {
  it("server-renders a complete first illustration, accessible notation and concise prose", () => {
    const html = renderToStaticMarkup(<DisplacementConceptExplanation canInteract={() => true} />);
    expect(html).toContain("Understanding displacement"); expect(html).toContain("displacement vector");
    expect(html).toContain('viewBox="0 0 440 440"'); expect(html).toContain("cartesian-plane-axis-arrowhead");
    for (const text of ['>A</text>', '>B</text>', '>O</text>', 'class="katex"', '<math', '\\vec d=\\overrightarrow{AB}.']) expect(html).toContain(text);
    for (const text of ["katex-error", ">Check</button>", "Correct.", "Incorrect.", 'type="number"']) expect(html).not.toContain(text);
  });
  it.each([
    [0, { x: 1, y: 2 }, { x: 4, y: 0 }, "to the right"],
    [1, { x: -2, y: -2 }, { x: 0, y: 5 }, "crosses the x-axis"],
    [2, { x: -2, y: 2 }, { x: 4, y: -3 }, "crosses both axes"],
    [3, { x: 2, y: -1 }, { x: -4, y: 3 }, "Return from B to A"],
  ] as const)("reuses journey %s in one central plane without assessment", (index, start, vector, text) => {
    const a = illustration(); a.choose(index);
    expect(nodes(a.tree(), "svg")).toHaveLength(1);
    expect(blue(a)).toMatchObject({ start, vector, coordinates: { originX: 220, originY: 220, scale: 30 } });
    expect(a.html()).toContain(text);
    expect(nodes(a.tree(), "button").filter(b => b["aria-pressed"] === true)).toHaveLength(1);
  });
  it("progressively reveals labels/notation and uses the existing playback adapter", () => {
    const a = illustration(); expect(a.html()).toContain("katex"); a.click("Play");
    a.frame(0); expect(blue(a).vector).toEqual({ x: 0, y: 0 }); expect(a.html()).not.toContain('>B</text>');
    expect(a.html()).not.toContain("katex"); a.frame(0.1); expect(a.html()).toContain('>B</text>');
    a.frame(0.125); expect(blue(a).vector).toEqual({ x: 4, y: 0 }); expect(a.html()).toContain("katex");
    a.click("Pause"); expect(a.player.pause).toHaveBeenCalledOnce(); a.click("Replay all"); expect(a.player.replay).toHaveBeenCalledOnce();
    expect(vi.mocked(useAnimationPlayback).mock.calls.at(-1)![0]).toEqual({ durationMs: 8000, maxFrameMs: 100 });
    expect(nodes(a.tree(), "div")[0].ref).toBe(a.player.containerRef);
  });
  it("shows the outward reference, swapped destination and BA notation for the return", () => {
    const a = illustration(); a.choose(3); const html = a.html();
    expect(html).toContain("discover-reference"); expect(html).toContain('\\overrightarrow{BA}');
    const points = nodes(a.tree(), PointMarker);
    expect(points.find(p => p.label === "A")).toMatchObject({ color: "horizontal", radius: 14 });
    expect(points.find(p => p.label === "B")).toMatchObject({ color: "inherit", radius: 7 });
  });
  it("preserves manual state across close/reopen and blocks hidden controls and Continue", () => {
    const a = illustration(); a.choose(2); const before = a.html(); a.close(); a.choose(0); a.click("Play"); a.click("Continue");
    expect(a.html()).toBe(before); expect(a.player.play).not.toHaveBeenCalled(); expect(a.onContinue).not.toHaveBeenCalled();
    a.reopen(); a.click("Continue"); expect(a.onContinue).toHaveBeenCalledOnce();
  });
  it("settles reduced motion to a complete current scene, preserves manual examples and cleans up", () => {
    const listeners = new Set<() => void>(); const motion = { matches: true, addEventListener: (_: string, fn: () => void) => listeners.add(fn), removeEventListener: (_: string, fn: () => void) => listeners.delete(fn) };
    vi.stubGlobal("window", { matchMedia: () => motion });
    const a = illustration(); a.frame(0.3); a.commitMotion();
    expect(blue(a).vector).toEqual({ x: 0, y: 5 }); expect(a.html()).not.toContain('aria-label="Explanation playback"');
    a.choose(3); expect(blue(a).vector).toEqual({ x: -4, y: 3 });
    motion.matches = false; for (const fn of listeners) fn(); expect(a.player.play).not.toHaveBeenCalled();
    const late = [...listeners][0]; a.unmount(); expect(listeners.size).toBe(0); a.player.seek.mockClear(); late(); expect(a.player.seek).not.toHaveBeenCalled();
  });
});
