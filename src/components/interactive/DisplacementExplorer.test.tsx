import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { useEffect, useReducer, useRef } from "react";
import { useCoordinateDrag } from "../../hooks/useCoordinateDrag";
import { addVectors, vectorMagnitude, vectorDirection } from "../../lib/math/vectors";
import {
  DISPLACEMENT, INITIAL_DISPLACEMENT_START, constrainDisplacementStart, displacementReducer,
} from "../../lib/math/displacement";
import DisplacementExplorer from "./DisplacementExplorer";

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual, useReducer: vi.fn(actual.useReducer),
    useRef: vi.fn(actual.useRef), useEffect: vi.fn(actual.useEffect),
  };
});
vi.mock("../../hooks/useCoordinateDrag", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../hooks/useCoordinateDrag")>();
  return { ...actual, useCoordinateDrag: vi.fn(actual.useCoordinateDrag) };
});
afterEach(() => {
  vi.mocked(useReducer).mockReset();
  vi.mocked(useRef).mockReset();
  vi.mocked(useEffect).mockReset();
  vi.mocked(useCoordinateDrag).mockReset();
  vi.unstubAllGlobals();
});

function dragStub() {
  return {
    dragging: false, cancel: vi.fn(),
    handlers: {
      onPointerDown: vi.fn(), onPointerMove: vi.fn(), onPointerUp: vi.fn(),
      onPointerCancel: vi.fn(), onLostPointerCapture: vi.fn(),
    },
  };
}

describe("Displacement experiment mathematics", () => {
  it("starts at P=(-2,0) and derives Q=(1,2) with fixed displacement", () => {
    expect(INITIAL_DISPLACEMENT_START).toEqual({ x: -2, y: 0 });
    expect(addVectors(INITIAL_DISPLACEMENT_START, DISPLACEMENT)).toEqual({ x: 1, y: 2 });
  });
  it.each([
    [-4, -4, -1, -2], [-4, 2, -1, 4], [2, -4, 5, -2], [2, 2, 5, 4], [0, 0, 3, 2],
  ])("derives Q=(%s+3,%s+2) at boundaries and origin", (x, y, qx, qy) => {
    const start = displacementReducer(INITIAL_DISPLACEMENT_START, { type: "set", start: { x, y } });
    expect(start).toEqual({ x, y });
    expect(addVectors(start, DISPLACEMENT)).toEqual({ x: qx, y: qy });
  });
  it("keeps Q-P invariant at every allowed integer starting point", () => {
    for (let x = -4; x <= 2; x++) {
      for (let y = -4; y <= 2; y++) {
        const start = { x, y };
        const end = addVectors(start, DISPLACEMENT);
        const difference = { x: end.x - start.x, y: end.y - start.y };
        expect(difference).toEqual({ x: 3, y: 2 });
        expect(vectorMagnitude(difference)).toBeCloseTo(Math.sqrt(13), 12);
        expect(vectorDirection(difference)).toBeCloseTo(Math.atan2(2, 3), 12);
      }
    }
  });
  it("checks the translation identity independently of the slider bounds", () => {
    const start = { x: -2, y: 0 };
    const end = addVectors(start, DISPLACEMENT);
    const translation = { x: 10.25, y: -7.5 };
    const translatedStart = addVectors(start, translation);
    const translatedEnd = addVectors(end, translation);
    expect({ x: translatedEnd.x - translatedStart.x, y: translatedEnd.y - translatedStart.y })
      .toEqual(DISPLACEMENT);
  });
  it("snaps and clamps drag coordinates without changing the displacement", () => {
    const start = displacementReducer(INITIAL_DISPLACEMENT_START, { type: "set", start: { x: -9.2, y: 8.1 } });
    expect(start).toEqual({ x: -4, y: 2 });
    expect(constrainDisplacementStart({ x: -1.7, y: 1.2 })).toEqual({ x: -2, y: 1 });
  });
  it("keeps the existing integer rounding policy and normalizes negative zero", () => {
    const start = constrainDisplacementStart({ x: -1.5, y: -0.1 });
    expect(start).toEqual({ x: -1, y: 0 });
    expect(Object.is(start.y, -0)).toBe(false);
  });
  it("uses the same constraints for both sliders while preserving the other component", () => {
    const horizontal = displacementReducer({ x: -2, y: 1 }, { type: "component", axis: "x", value: 100 });
    expect(horizontal).toEqual({ x: 2, y: 1 });
    expect(displacementReducer(horizontal, { type: "component", axis: "y", value: -9.8 }))
      .toEqual({ x: 2, y: -4 });
  });
  it("resets after slider and drag changes without mutating the initial state", () => {
    let start = displacementReducer(INITIAL_DISPLACEMENT_START, { type: "set", start: { x: 2, y: 2 } });
    start = displacementReducer(start, { type: "component", axis: "x", value: -4 });
    const reset = displacementReducer(start, { type: "reset" });
    expect(reset).toEqual({ x: -2, y: 0 });
    expect(reset).not.toBe(INITIAL_DISPLACEMENT_START);
    expect(INITIAL_DISPLACEMENT_START).toEqual({ x: -2, y: 0 });
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite coordinates %s without mutating state", (value) => {
    const start = Object.freeze({ x: -2, y: 0 });
    expect(() => constrainDisplacementStart({ x: value, y: 0 })).toThrow(RangeError);
    expect(() => constrainDisplacementStart({ x: 0, y: value })).toThrow(RangeError);
    expect(() => displacementReducer(start, { type: "component", axis: "x", value })).toThrow(RangeError);
    expect(start).toEqual({ x: -2, y: 0 });
  });
});

describe("DisplacementExplorer rendering and adapter wiring", () => {
  it("composes the existing primitives and renders initial mathematical values", () => {
    const html = renderToStaticMarkup(<DisplacementExplorer />);
    expect((html.match(/<svg/g) ?? [])).toHaveLength(1);
    expect(html).toContain('viewBox="0 0 400 400"');
    expect(html).toContain('preserveAspectRatio="xMidYMid meet"');
    expect(html).toContain('class="cartesian-plane"');
    expect((html.match(/class="vector-arrow-line"/g) ?? [])).toHaveLength(2);
    expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('x1="200" y1="200" x2="290" y2="140"');
    expect(html).toContain('x1="140" y1="200" x2="230" y2="140"');
    const hitArea = (html.match(/<circle\b[^>]*>/g) ?? [])
      .find((element) => element.includes('class="displacement-hit-area"'));
    expect(hitArea).toContain('cx="140"');
    expect(hitArea).toContain('cy="200"');
    expect(hitArea).toContain('r="12"');
    expect(html).toContain('P = (-2, 0)');
    expect(html).toContain('Q = (1, 2)');
    expect(html).toContain('Q − P = (3, 2)');
  });
  it.each([[-4, -4], [2, 2], [0, 0]])("renders live values derived from P=(%s,%s)", (x, y) => {
    vi.mocked(useReducer).mockReturnValueOnce([{ x, y }, vi.fn()]);
    const html = renderToStaticMarkup(<DisplacementExplorer />);
    expect(html).toContain(`P = (${x}, ${y})`);
    expect(html).toContain(`Q = (${x + 3}, ${y + 2})`);
    expect(html).toContain('Q − P = (3, 2)');
    if (x === 0 && y === 0) expect(html).toContain('coincides with the reference');
  });
  it("distinguishes reference and translated arrows without relying on color", () => {
    const html = renderToStaticMarkup(<DisplacementExplorer />);
    expect(html).toContain('Dashed: reference from the origin. Solid: translated displacement');
    expect(html).toContain('class="displacement-reference"');
    expect(html).toContain('class="displacement-translated"');
    expect(html).toContain('>P</text>');
    expect(html).toContain('>Q</text>');
  });
  it("provides native bounded integer sliders, reset and live coordinate readings", () => {
    const html = renderToStaticMarkup(<DisplacementExplorer />);
    expect((html.match(/type="range" min="-4" max="2" step="1"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('Starting horizontal coordinate (x)');
    expect(html).toContain('Starting vertical coordinate (y)');
    expect(html).toContain('>Reset position</button>');
    expect(html).toContain('aria-live="polite"');
  });
  it("routes mathematical drag coordinates to the P reducer, not the vector components", () => {
    const dispatch = vi.fn();
    vi.mocked(useReducer).mockReturnValueOnce([INITIAL_DISPLACEMENT_START, dispatch]);
    vi.mocked(useCoordinateDrag).mockReturnValueOnce(dragStub());
    renderToStaticMarkup(<DisplacementExplorer />);
    const options = vi.mocked(useCoordinateDrag).mock.calls.at(-1)![0];
    expect(options.coordinates).toEqual({ originX: 200, originY: 200, scale: 30 });
    options.onChange({ x: -1.7, y: 8 });
    expect(dispatch).toHaveBeenCalledExactlyOnceWith({ type: "set", start: { x: -1.7, y: 8 } });
  });
  it("cancels on hidden-ancestor notifications without resetting P and disconnects on cleanup", () => {
    // This executes the real component's local effect against DOM boundary stubs,
    // not native MutationObserver scheduling or a mounted-browser tab switch.
    const drag = dragStub();
    const dispatch = vi.fn();
    const panel = { parentElement: null };
    const root = { parentElement: panel, closest: vi.fn<() => object | null>(() => null) };
    const effects: (() => void | (() => void))[] = [];
    const observe = vi.fn();
    const disconnect = vi.fn();
    let notify = () => {};
    vi.stubGlobal("MutationObserver", class {
      constructor(callback: () => void) { notify = callback; }
      observe = observe;
      disconnect = disconnect;
    });
    vi.mocked(useReducer).mockReturnValueOnce([{ x: 2, y: -4 }, dispatch]);
    vi.mocked(useRef).mockReturnValueOnce({ current: root });
    vi.mocked(useCoordinateDrag).mockReturnValueOnce(drag);
    vi.mocked(useEffect).mockImplementation((effect) => { effects.push(effect); });
    renderToStaticMarkup(<DisplacementExplorer />);
    const cleanup = effects[0]();
    expect(observe).toHaveBeenCalledWith(root, { attributes: true, attributeFilter: ["hidden"] });
    expect(observe).toHaveBeenCalledWith(panel, { attributes: true, attributeFilter: ["hidden"] });
    expect(drag.cancel).not.toHaveBeenCalled();
    root.closest.mockReturnValue(panel);
    notify();
    expect(drag.cancel).toHaveBeenCalledTimes(1);
    root.closest.mockReturnValue(null);
    notify();
    expect(drag.cancel).toHaveBeenCalledTimes(1);
    expect(dispatch).not.toHaveBeenCalled();
    if (typeof cleanup === "function") cleanup();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
