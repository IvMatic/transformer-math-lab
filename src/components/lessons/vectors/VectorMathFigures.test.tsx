import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useCoordinateDrag } from "../../../hooks/useCoordinateDrag";
import { useExploreReveal } from "../../../hooks/useExploreReveal";
import { PositionMathFigure, EquivalentMathFigure } from "./VectorMathFigures";
import PositionDisplacementFigure from "./PositionDisplacementFigure";
import { EquivalentDisplacementFigure } from "./GroupBFigures";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useCallback: vi.fn(actual.useCallback), useEffect: vi.fn(actual.useEffect), useRef: vi.fn(actual.useRef), useState: vi.fn(actual.useState) };
});
vi.mock("../../../hooks/useCoordinateDrag", () => ({ useCoordinateDrag: vi.fn() }));
vi.mock("../../../hooks/useExploreReveal", () => ({ useExploreReveal: vi.fn() }));
afterEach(() => { vi.clearAllMocks(); vi.unstubAllGlobals(); });
function nodes(tree: ReactNode, type: unknown): any[] {
  if (Array.isArray(tree)) return tree.flatMap(item => nodes(item, type));
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type)];
}
// Committed hook slots exercise our integration; actual capture, native pointermove
// and reduced-motion scheduling have their own shared-adapter regression suites.
function figure(component: typeof PositionMathFigure) {
  const states: any[] = [], refs: any[] = [], effects: (() => unknown)[] = [];
  const cancel = vi.fn(), nativeDown = vi.fn(), svgRef = vi.fn(), ref = vi.fn();
  let active = true, position = 1, status = "completed";
  const observers: (() => void)[] = [];
  const doc = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
  const root = { parentElement: null, ownerDocument: doc };
  vi.stubGlobal("MutationObserver", class {
    constructor(callback: () => void) { observers.push(callback); }
    observe() {} disconnect() {}
  });
  function tree() {
    let si = 0, ri = 0;
    effects.length = 0;
    vi.mocked(useState).mockImplementation(((initial: unknown) => {
      const i = si++; if (!(i in states)) states[i] = initial;
      return [states[i], (next: any) => { states[i] = typeof next === "function" ? next(states[i]) : next; }];
    }) as typeof useState);
    vi.mocked(useRef).mockImplementation(((initial: unknown) => refs[ri++] ??= { current: initial }) as typeof useRef);
    vi.mocked(useCallback).mockImplementation(((callback: unknown) => callback) as typeof useCallback);
    vi.mocked(useEffect).mockImplementation(effect => { effects.push(effect); });
    vi.mocked(useExploreReveal).mockReturnValue({ ref, active: () => active, position, status, pause: vi.fn(), reset: vi.fn(), settled: false } as any);
    vi.mocked(useCoordinateDrag).mockReturnValue({ svgRef, dragging: false, cancel, handlers: { onPointerDown: nativeDown, onPointerUp: vi.fn(), onPointerCancel: vi.fn(), onLostPointerCapture: vi.fn() } });
    const result = component(); result.props.ref(root); return result;
  }
  function scene() { return nodes(tree(), component === PositionMathFigure ? PositionDisplacementFigure : EquivalentDisplacementFigure)[0]; }
  function button(label: string) { nodes(tree(), "button").find(p => p.children === label).onClick(); }
  function move(id: string, point: { x: number; y: number }) {
    scene().svgProps.onPointerDown({ target: { closest: () => ({ getAttribute: () => id }) } });
    vi.mocked(useCoordinateDrag).mock.lastCall![0].onChange(point);
  }
  tree();
  return { tree, scene, button, move, cancel, nativeDown, svgRef, ref, observers, doc,
    hide() { active = false; }, playAt(u: number) { position = u; status = "playing"; },
    effects: () => effects.map(effect => effect()), revealConfig: () => vi.mocked(useExploreReveal).mock.lastCall!,
  };
}

describe("Math figure interactions", () => {
  it("replays exact displacement using shared constant-speed timing; edits interrupt playback", () => {
    const f = figure(PositionMathFigure);
    expect(f.scene().scene.vector).toEqual({ x: 3, y: -2 });
    expect(f.revealConfig()[1]).toBeCloseTo(Math.sqrt(13) * 250, 10);
    f.button("Replay displacement"); f.playAt(0.5);
    expect(f.scene().scene.point).toEqual({ x: -0.5, y: 2 });
    f.move("end", { x: 2, y: 1 });
    expect(f.scene().scene.vector).toEqual({ x: 4, y: -2 });
    expect(f.scene().scene.point).toEqual({ x: 2, y: 1 });
    expect(f.revealConfig()[0]).toBeNull();
    expect(f.cancel).toHaveBeenCalled();
  });
  it("preserves shared drag binding, filters background starts and supports local arrow keys", () => {
    const f = figure(PositionMathFigure);
    expect(f.scene().svgProps.ref).toBe(f.svgRef);
    expect(f.scene().svgProps.onPointerMove).toBeUndefined();
    f.scene().svgProps.onPointerDown({ target: { closest: () => null } });
    expect(f.nativeDown).not.toHaveBeenCalled();
    f.move("end", { x: 3.2, y: -2.7 });
    expect(f.scene().scene.end).toEqual({ x: 3, y: -2.5 });
    const preventDefault = vi.fn();
    nodes(f.tree(), "circle").find(p => p['data-math-point'] === 'end').onKeyDown({ key: "ArrowUp", preventDefault });
    expect(preventDefault).toHaveBeenCalledOnce(); expect(f.scene().scene.end).toEqual({ x: 3, y: -2 });
    expect(f.nativeDown).toHaveBeenCalledOnce();
  });
  it("swaps endpoints, makes zero displacement and resets the complete example", () => {
    const f = figure(PositionMathFigure);
    f.button("Swap A and B"); expect(f.scene().scene.vector).toEqual({ x: -3, y: 2 });
    f.move("end", { x: 1, y: 1 }); expect(f.scene().scene.vector).toEqual({ x: 0, y: 0 });
    expect(f.revealConfig().slice(1)).toEqual([1, true]); // Positive adapter config; no zero movement.
    f.button("Reset"); expect(f.scene().scene.start).toEqual({ x: -2, y: 3 });
    expect(f.scene().scene.end).toEqual({ x: 1, y: 1 });
  });
  it("one timeline moves all equivalent representatives; translating A3 preserves components", () => {
    const f = figure(EquivalentMathFigure);
    f.button("Replay together"); f.playAt(0.5);
    expect(f.scene().scene.representatives.map((p: any) => p.point)).toEqual([{ x: -4, y: 2.5 }, { x: -1, y: 3.5 }, { x: 1, y: -1.5 }]);
    f.move("copy", { x: -1, y: -2 });
    expect(f.scene().scene.vector).toEqual({ x: -2, y: 3 });
    expect(f.scene().scene.representatives[2]).toMatchObject({ start: { x: -1, y: -2 }, target: { x: -3, y: 1 } });
    f.move("tip", { x: -1, y: 0 });
    expect(f.scene().scene.vector).toEqual({ x: 2, y: -1 });
    f.move("tip", { x: -1, y: 1 }); expect(f.scene().scene.vector).toEqual({ x: 2, y: 0 });
    f.move("tip", { x: -1.5, y: 0.5 }); expect(f.scene().scene.vector).toEqual({ x: 1.5, y: -0.5 });
    f.button("Reset"); expect(f.scene().scene.vector).toEqual({ x: -2, y: 3 });
    expect(f.scene().scene.representatives[2]).toMatchObject({ start: { x: 2, y: -3 }, target: { x: 0, y: 0 } });
  });
  it.each([PositionMathFigure, EquivalentMathFigure])("visible Reset cancels capture and replay in %s", component => {
    const f = figure(component);
    const initial = f.scene().scene;
    f.move(component === PositionMathFigure ? "end" : "copy", { x: 0, y: 0 });
    f.button(component === PositionMathFigure ? "Replay displacement" : "Replay together"); f.playAt(0.5);
    const reset = nodes(f.tree(), "button").find(p => p.children === "Reset");
    expect(reset['aria-label']).toMatch(/^Reset .* visualization$/);
    f.cancel.mockClear(); reset.onClick();
    expect(f.cancel).toHaveBeenCalledOnce(); expect(f.scene().scene).toEqual(initial);
    expect(f.revealConfig()[0]).toBeNull();
    f.hide(); f.move(component === PositionMathFigure ? "end" : "copy", { x: 1, y: 1 });
    expect(f.scene().scene).toEqual(initial);
  });
  it("cancels captured interaction when hidden and rejects background edits/replays", () => {
    const f = figure(PositionMathFigure); const cleanup = f.effects();
    f.hide(); for (const notify of f.observers) notify();
    expect(f.cancel).toHaveBeenCalled();
    f.button("Swap A and B"); f.button("Replay displacement"); f.move("end", { x: 0, y: 0 });
    expect(f.scene().scene.end).toEqual({ x: 1, y: 1 }); expect(f.revealConfig()[0]).toBeNull();
    for (const stop of cleanup) if (typeof stop === "function") stop();
    expect(f.doc.removeEventListener).toHaveBeenCalledWith("visibilitychange", expect.any(Function));
  });
});
