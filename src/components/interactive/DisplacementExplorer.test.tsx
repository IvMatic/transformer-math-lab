import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { isValidElement, useEffect, useId, useReducer, useRef, type ReactNode } from "react";
import { readFileSync } from "node:fs";
import ExploreFurther from "../learning/ExploreFurther";
import type { ExploreFurtherProps } from "../learning/ExploreFurther";
import { DISPLACEMENT_EXPLORE_QUESTION_SETS } from "../lessons/vectors/content/displacementExploreQuestions";
import { DISPLACEMENT_PRESETS, type DisplacementPresetId } from "../../lib/learning/displacementGuidance";
import { useCoordinateDrag } from "../../hooks/useCoordinateDrag";
import { addVectors, vectorMagnitude, vectorDirection } from "../../lib/math/vectors";
import {
  DISPLACEMENT, INITIAL_DISPLACEMENT_START, constrainDisplacementStart, displacementReducer,
} from "../../lib/math/displacement";
import { clientToMath } from "../../lib/interaction/coordinateDrag";
import DisplacementExplorer, { type DisplacementExplorerProps } from "./DisplacementExplorer";

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual, useId: vi.fn(actual.useId), useReducer: vi.fn(actual.useReducer),
    useRef: vi.fn(actual.useRef), useEffect: vi.fn(actual.useEffect),
  };
});
vi.mock("../../hooks/useCoordinateDrag", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../hooks/useCoordinateDrag")>();
  return { ...actual, useCoordinateDrag: vi.fn(actual.useCoordinateDrag) };
});
afterEach(() => {
  vi.mocked(useId).mockReset();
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
    expect(html).toContain('viewBox="25 25 350 350"');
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
    expect(hitArea).toContain('r="16"');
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
  it("keeps all permitted endpoints, point labels and the enlarged hit area inside the cropped viewport", () => {
    for (let x = -4; x <= 2; x++) for (let y = -4; y <= 2; y++) {
      vi.mocked(useReducer).mockReturnValueOnce([{ x, y }, vi.fn()]);
      const html = renderToStaticMarkup(<DisplacementExplorer />);
      const markers = [...html.matchAll(/class="point-marker-dot" cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/g)];
      expect(markers).toHaveLength(2);
      for (const [, u, v, r] of markers) {
        expect(Number(u) - Number(r) - 1).toBeGreaterThan(25); // outline margin
        expect(Number(u) + Number(r) + 1).toBeLessThan(375);
        expect(Number(v) - Number(r) - 12 - 16).toBeGreaterThan(25); // allowance for enlarged mobile labels
        expect(Number(v) + Number(r) + 1).toBeLessThan(375);
      }
      const hit = html.match(/class="displacement-hit-area" cx="([^"]+)" cy="([^"]+)" r="16"/)!;
      for (const coordinate of [Number(hit[1]), Number(hit[2])]) {
        expect(coordinate - 16).toBeGreaterThan(25);
        expect(coordinate + 16).toBeLessThan(375);
      }
      // Mathematical displacement (3,2) still maps to exactly (90,-60) SVG units.
      const lines = [...html.matchAll(/class="vector-arrow-line" x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/g)];
      expect(lines).toHaveLength(2);
      for (const [, u1, v1, u2, v2] of lines) {
        expect(Number(u2) - Number(u1)).toBe(90);
        expect(Number(v2) - Number(v1)).toBe(-60);
      }
    }
  });
  it("retains square grid bounds and space for axis names and tick labels", () => {
    const html = renderToStaticMarkup(<DisplacementExplorer />);
    expect(html).toContain('x1="50" y1="200" x2="350" y2="200"');
    expect(html).toContain('x1="200" y1="50" x2="200" y2="350"');
    expect(html).toContain('x="352" y="191">x</text>');
    expect(html).toContain('x="210" y="50">y</text>');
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
  it.each([240, 600])("uses the cropped viewBox screen matrix at a %spx responsive width", (width) => {
    vi.mocked(useCoordinateDrag).mockReturnValueOnce(dragStub());
    renderToStaticMarkup(<DisplacementExplorer />);
    const { coordinates } = vi.mocked(useCoordinateDrag).mock.calls.at(-1)![0];
    const scale = width / 350, left = 37, top = 103;
    const e = left - 25 * scale, f = top - 25 * scale;
    const svg = {
      getScreenCTM: () => ({ a: scale, b: 0, c: 0, d: scale, e, f,
        inverse: () => ({ a: 1 / scale, b: 0, c: 0, d: 1 / scale, e: -e / scale, f: -f / scale }),
      }),
      createSVGPoint: () => ({ x: 0, y: 0,
        matrixTransform(matrix: { a: number; d: number; e: number; f: number }) {
          return { x: this.x * matrix.a + matrix.e, y: this.y * matrix.d + matrix.f };
        },
      }),
    } as unknown as SVGSVGElement;
    // Boundary stub, not native browser CTM or pointer verification.
    for (const [u, v, x, y] of [[80, 140, -4, 2], [260, 320, 2, -4], [200, 200, 0, 0]]) {
      const point = clientToMath(svg, { clientX: left + (u - 25) * scale, clientY: top + (v - 25) * scale }, coordinates)!;
      expect(point.x).toBeCloseTo(x, 12);
      expect(point.y).toBeCloseTo(y, 12);
      expect(constrainDisplacementStart(point)).toEqual({ x, y });
    }
  });
  it("cancels on hidden-ancestor notifications without resetting P and disconnects on cleanup", () => {
    // This executes the real component's local effect against DOM boundary stubs,
    // not native MutationObserver scheduling or a mounted-browser tab switch.
    const drag = dragStub();
    const dispatch = vi.fn();
    const panel = { parentElement: null };
    const step = { parentElement: panel };
    const root = { parentElement: step, closest: vi.fn<() => object | null>(() => null) };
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
    expect(observe).toHaveBeenCalledWith(step, { attributes: true, attributeFilter: ["hidden"] });
    expect(observe).toHaveBeenCalledWith(panel, { attributes: true, attributeFilter: ["hidden"] });
    expect(drag.cancel).not.toHaveBeenCalled();
    root.closest.mockReturnValue(step);
    notify();
    expect(drag.cancel).toHaveBeenCalledTimes(1);
    root.closest.mockReturnValue(null);
    notify();
    expect(drag.cancel).toHaveBeenCalledTimes(1);
    root.closest.mockReturnValue(panel);
    notify();
    expect(drag.cancel).toHaveBeenCalledTimes(2);
    expect(dispatch).not.toHaveBeenCalled();
    if (typeof cleanup === "function") cleanup();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});

interface ControlProps {
  children?: ReactNode;
  value?: number;
  type?: string;
  "data-experiment-action"?: string;
  onClick?: () => void;
  onChange?: (event: { target: { value: string } }) => void;
}
function controls(node: ReactNode, type: string): ControlProps[] {
  if (Array.isArray(node)) return node.flatMap((child) => controls(child, type));
  if (!isValidElement<ControlProps>(node)) return [];
  return [...(node.type === type ? [node.props] : []), ...controls(node.props.children, type)];
}

// Executes real component handlers with one retained reducer slot, not a browser mount.
function explorerState(questionSets?: ExploreFurtherProps<DisplacementPresetId>["questionSets"], presentation: Partial<DisplacementExplorerProps> = {}) {
  let start = { ...INITIAL_DISPLACEMENT_START };
  const dispatch = vi.fn((action: Parameters<typeof displacementReducer>[1]) => { start = displacementReducer(start, action); });
  vi.mocked(useReducer).mockImplementation((() => [start, dispatch]) as typeof useReducer);
  vi.mocked(useRef).mockReturnValue({ current: null });
  vi.mocked(useEffect).mockImplementation(() => {});
  const drag = dragStub();
  vi.mocked(useCoordinateDrag).mockReturnValue(drag);
  function tree() {
    vi.mocked(useId).mockReturnValueOnce("test-state");
    return DisplacementExplorer({ showActions: true, questionSets, ...presentation });
  }
  return { tree, dispatch, drag, state: () => start, html: () => renderToStaticMarkup(tree()) };
}

describe("DisplacementExplorer contextual guidance", () => {
  it("offers four optional native actions without a selected-preset state or navigation requirements", () => {
    const html = renderToStaticMarkup(<DisplacementExplorer showActions />);
    expect((html.match(/data-experiment-action=/g) ?? [])).toHaveLength(4);
    expect(html).toContain('role="group" aria-label="Try a starting position"');
    expect(html).not.toContain('required');
    expect(html).not.toContain('aria-pressed');
    expect(renderToStaticMarkup(<DisplacementExplorer />)).not.toContain('data-experiment-action=');
  });
  it.each(DISPLACEMENT_PRESETS)("routes $id through the same reducer and updates sliders, Q and observations", (preset) => {
    const s = explorerState();
    controls(s.tree(), 'button').find((b) => b['data-experiment-action'] === preset.id)!.onClick!();
    expect(s.drag.cancel).toHaveBeenCalledOnce();
    expect(s.dispatch).toHaveBeenCalledExactlyOnceWith({ type: 'set', start: preset.parameters.start });
    expect(s.drag.cancel.mock.invocationCallOrder[0]).toBeLessThan(s.dispatch.mock.invocationCallOrder[0]);
    expect(s.state()).toEqual(preset.parameters.start);
    expect(controls(s.tree(), 'input').map((input) => input.value)).toEqual([s.state().x, s.state().y]);
    const q = addVectors(s.state(), DISPLACEMENT);
    expect(s.html()).toContain(`Q = (${q.x}, ${q.y})`);
    expect(s.html()).toContain('Q − P = (3, 2)');
    expect(s.html()).toContain('class="displacement-observation"');
  });
  it("keeps preset, slider, drag and reset updates synchronized on P", () => {
    const s = explorerState();
    controls(s.tree(), 'button').find((b) => b['data-experiment-action'] === 'end-at-origin')!.onClick!();
    expect(s.html()).toContain('data-observation="end-origin"');
    controls(s.tree(), 'input')[0].onChange!({ target: { value: '-4' } });
    expect(s.state()).toEqual({ x: -4, y: -2 });
    expect(s.html()).toContain('data-observation="negative-start"');
    const options = vi.mocked(useCoordinateDrag).mock.calls.at(-1)![0];
    options.onChange({ x: 1.2, y: 2.7 });
    expect(s.state()).toEqual({ x: 1, y: 2 });
    expect(s.html()).toContain('data-observation="positive-start"');
    controls(s.tree(), 'button').find((b) => b.children === 'Reset position')!.onClick!();
    expect(s.state()).toEqual(INITIAL_DISPLACEMENT_START);
    expect(s.html()).toContain('data-observation="translation-invariance"');
  });
  it("keeps observations out of live announcements and mutes numeric updates while dragging", () => {
    vi.mocked(useCoordinateDrag).mockReturnValueOnce({ ...dragStub(), dragging: true });
    const html = renderToStaticMarkup(<DisplacementExplorer showActions />);
    expect(html).toContain('class="displacement-result" aria-live="off"');
    expect(html).toContain('class="displacement-observation" data-observation="translation-invariance" aria-live="off"');
    expect(html).not.toContain('role="alert"');
    expect(renderToStaticMarkup(<DisplacementExplorer />)).toContain('class="displacement-result" aria-live="polite"');
  });
  it("preserves the existing proof and reflection in a non-routed reasoning source", () => {
    const mdx = readFileSync(new URL('../lessons/vectors/deferred/DisplacementReasoning.mdx', import.meta.url), 'utf8');
    const proof = mdx.split('<details class="displacement-explanation">')[1].split('</details>')[0];
    expect(proof).toContain('>Show derivation</span>');
    expect(proof).toContain('>Hide derivation</span>');
    expect(proof).toContain('To prove the statement');
    expect(proof).toContain(String.raw`(Q+\mathbf{t})-(P+\mathbf{t})=Q-P=\mathbf{v}`);
    expect(mdx.match(/To prove the statement/g)).toHaveLength(1);
    expect(mdx.split('</details>')[1]).toContain('**Reflect:**');
    expect(mdx).not.toContain('displacement-explanation" open');
  });
});


describe("DisplacementExplorer Explore Further composition", () => {
  it.each(DISPLACEMENT_PRESETS)("uses the same validated update for the question action $id", (preset) => {
    const s = explorerState(DISPLACEMENT_EXPLORE_QUESTION_SETS);
    const child = s.tree().props.children.find((node: ReactNode) => isValidElement(node) && node.type === ExploreFurther);
    expect(child.props.questionSets).toBe(DISPLACEMENT_EXPLORE_QUESTION_SETS);
    expect(s.state()).toEqual(INITIAL_DISPLACEMENT_START); // Rendering never applies a question action.
    child.props.onAction(preset.id);
    expect(s.drag.cancel).toHaveBeenCalledOnce();
    expect(s.dispatch).toHaveBeenCalledExactlyOnceWith({type: 'set', start: preset.parameters.start});
    expect(s.drag.cancel.mock.invocationCallOrder[0]).toBeLessThan(s.dispatch.mock.invocationCallOrder[0]);
    expect(controls(s.tree(), 'input').map((input) => input.value)).toEqual([preset.parameters.start.x, preset.parameters.start.y]);
    const q = addVectors(preset.parameters.start, DISPLACEMENT);
    expect(s.html()).toContain(`Q = (${q.x}, ${q.y})`);
    expect(s.html()).toContain('Q − P = (3, 2)');
  });
  it("rejects unknown action IDs without affecting mathematical state or pointer capture", () => {
    const s = explorerState(DISPLACEMENT_EXPLORE_QUESTION_SETS);
    const child = s.tree().props.children.find((node: ReactNode) => isValidElement(node) && node.type === ExploreFurther);
    child.props.onAction('unapproved-action'); // Runtime boundary, beyond TypeScript's approved ID union.
    expect(s.dispatch).not.toHaveBeenCalled(); expect(s.drag.cancel).not.toHaveBeenCalled();
    expect(s.state()).toEqual(INITIAL_DISPLACEMENT_START);
  });
  it("only mounts the optional exploration when question configuration is supplied", () => {
    expect(renderToStaticMarkup(<DisplacementExplorer />)).not.toContain('Explore Further');
    expect(renderToStaticMarkup(<DisplacementExplorer questionSets={DISPLACEMENT_EXPLORE_QUESTION_SETS} />)).toContain('Explore Further');
  });
});


describe("Phase 1 canonical experience composition", () => {
  it("places the static explanation between Investigate and Explore further in one state owner", () => {
    const html = renderToStaticMarkup(<DisplacementExplorer sectionIdPrefix="reference-phase" resetLabel="Reset experiment"
      questionSets={DISPLACEMENT_EXPLORE_QUESTION_SETS} investigationIntro="Authored instructions.">
      <section id="static-explanation"><h3>Explain and reflect</h3><p>Q − P = (3, 2).</p></section>
    </DisplacementExplorer>);
    expect(html.indexOf('data-discover-kind="investigate"')).toBeLessThan(html.indexOf('id="static-explanation"'));
    expect(html.indexOf('id="static-explanation"')).toBeLessThan(html.indexOf('data-discover-kind="explore-further"'));
    expect(html).toContain('Authored instructions.');
    expect(html).toContain('>Reset experiment</button>');
    expect(html).toContain('<h4 id="displacement-');
    expect(html).toContain('viewBox="25 25 350 350"');
    expect(html).not.toContain('>Explore Further</h4>');
  });
  it("omits the optional Explore further section when no question bank exists", () => {
    const html = renderToStaticMarkup(<DisplacementExplorer sectionIdPrefix="reference-phase" />);
    expect(html).toContain('data-discover-kind="investigate"');
    expect(html).not.toContain('data-discover-kind="explore-further"');
  });
});


function findExploration(node: ReactNode): ExploreFurtherProps<DisplacementPresetId> | undefined {
  if (Array.isArray(node)) return node.map(findExploration).find((value) => value !== undefined);
  if (!isValidElement<ExploreFurtherProps<DisplacementPresetId> & { children?: ReactNode }>(node)) return undefined;
  return node.type === ExploreFurther ? node.props : findExploration(node.props.children);
}
describe("Sequential Phase 1 experiment behavior", () => {
  it("requires stable step IDs when opting into sequential presentation", () => {
    expect(() => renderToStaticMarkup(<DisplacementExplorer sequential />)).toThrow(Error);
  });
  it("keeps advanced tools and Explore Further collapsed and preserves the investigation geometry", () => {
    const html = renderToStaticMarkup(<DisplacementExplorer sequential sectionIdPrefix="position-displacement"
      questionSets={DISPLACEMENT_EXPLORE_QUESTION_SETS} showActions investigationIntro="Move P and compare readings.">
      <p>The conclusion belongs in Understand.</p>
    </DisplacementExplorer>);
    expect(html).toContain('data-discover-kind="investigate" data-discover-step="investigate"');
    expect(html).toContain('data-discover-kind="understand" data-discover-step="understand"');
    expect(html).toContain('<details class="displacement-tools"><summary>More experiment options</summary>');
    expect(html).toContain('<details class="displacement-explore-extension"><summary>Explore Further</summary>');
    expect(html).toContain('opens Investigate before applying');
    expect(html).toContain('viewBox="25 25 350 350"');
    expect(html).not.toContain('data-discover-kind="explore-further"');
  });
  it("reveals and focuses Investigate before applying an explicit action from Understand", () => {
    const s = explorerState(DISPLACEMENT_EXPLORE_QUESTION_SETS, {sequential:true,sectionIdPrefix:'position-displacement'});
    const step = {hidden:true,getAttribute:vi.fn(() => null as string | null)};
    const reveal = vi.fn(() => {step.hidden=false;step.getAttribute.mockReturnValue('true');return true;});
    const root = {closest:(selector:string)=>selector==='[data-discover-step]'?step:selector==='lesson-navigation'?{showDiscoverStep:reveal}:null};
    vi.mocked(useRef).mockReturnValue({current:root});
    const further = findExploration(s.tree())!;
    further.onAction!('end-at-origin');
    expect(reveal).toHaveBeenCalledExactlyOnceWith('position-displacement-investigate');
    expect(reveal.mock.invocationCallOrder[0]).toBeLessThan(s.drag.cancel.mock.invocationCallOrder[0]);
    expect(s.drag.cancel.mock.invocationCallOrder[0]).toBeLessThan(s.dispatch.mock.invocationCallOrder[0]);
    expect(step.hidden).toBe(false);expect(s.state()).toEqual({x:-3,y:-2});
    expect(s.html()).toContain('Q = (0, 0)');
  });
  it("does not silently update an invisible experiment when navigation cannot reveal it", () => {
    const s = explorerState(DISPLACEMENT_EXPLORE_QUESTION_SETS, {sequential:true,sectionIdPrefix:'position-displacement'});
    const reveal = vi.fn(() => false);
    vi.mocked(useRef).mockReturnValue({current:{closest:(selector:string)=>selector==='[data-discover-step]'?{hidden:true}:selector==='lesson-navigation'?{showDiscoverStep:reveal}:null}});
    findExploration(s.tree())!.onAction!('end-at-origin');
    expect(s.dispatch).not.toHaveBeenCalled();expect(s.drag.cancel).not.toHaveBeenCalled();expect(s.state()).toEqual(INITIAL_DISPLACEMENT_START);
  });
});


describe("Visual-first Phase 1 presentation", () => {
  it("keeps the main result prominent and defers coordinate details and preset controls", () => {
    const html=renderToStaticMarkup(<DisplacementExplorer visual showActions questionSets={DISPLACEMENT_EXPLORE_QUESTION_SETS} resetLabel="Reset experiment"/>);
    expect(html).toContain('>Move the arrow</h3>');
    expect(html).toContain('viewBox="25 25 350 350"');
    const main=html.split('class="displacement-result"')[1].split('</div>')[0];
    expect(main).toContain('Q − P = (3, 2)');expect(main).not.toContain('P = (-2, 0)');expect(main).not.toContain('Q = (1, 2)');
    expect(html).toContain('<details class="displacement-tools" data-coordinate-details="true"><summary>Coordinates and experiment options</summary>');
    expect(html).toContain('P = (-2, 0)');expect(html).toContain('Q = (1, 2)');
    expect(html).toContain('Watch how both endpoints move together.');
    expect(html).toContain('<details class="displacement-explore-extension"><summary>Explore Further</summary>');
    expect(html).not.toContain('data-discover-step');expect(html).not.toContain('Show derivation');
    expect(html).toContain('>Reset experiment</button>');
  });
  it("opens coordinates and brings the visible experiment into view after an explicit question action", () => {
    const s=explorerState(DISPLACEMENT_EXPLORE_QUESTION_SETS,{visual:true});
    const detail={open:false};const focus=vi.fn(),scrollIntoView=vi.fn();
    vi.mocked(useRef).mockReturnValue({current:{closest:()=>null,querySelector:()=>detail,focus,scrollIntoView}});
    findExploration(s.tree())!.onAction!('end-at-origin');
    expect(s.state()).toEqual({x:-3,y:-2});expect(detail.open).toBe(true);
    expect(focus).toHaveBeenCalledWith({preventScroll:true});
    expect(scrollIntoView).toHaveBeenCalledWith({block:'start',behavior:'auto'});
    expect(s.html()).toContain('Q = (0, 0)');expect(s.html()).toContain('Q − P = (3, 2)');
  });
  it("leaves a hidden experiment unchanged instead of applying a stale action", () => {
    const s=explorerState(DISPLACEMENT_EXPLORE_QUESTION_SETS,{visual:true});
    vi.mocked(useRef).mockReturnValue({current:{closest:()=>({hidden:true})}});
    findExploration(s.tree())!.onAction!('end-at-origin');
    expect(s.dispatch).not.toHaveBeenCalled();expect(s.drag.cancel).not.toHaveBeenCalled();
  });
  it("preserves the original prediction and proof outside routed lesson content", () => {
    const content=readFileSync(new URL('../lessons/vectors/content/DisplacementInvestigation.mdx',import.meta.url),'utf8');
    const prediction=readFileSync(new URL('../lessons/vectors/deferred/DisplacementPrediction.mdx',import.meta.url),'utf8');
    const reasoning=readFileSync(new URL('../lessons/vectors/deferred/DisplacementReasoning.mdx',import.meta.url),'utf8');
    expect(content).not.toContain('DiscoverPrediction');expect(content).not.toContain('To prove the statement');
    expect(prediction).toContain('predictionId="position-displacement-translation"');
    expect(prediction).toContain('id: "unsure"');expect(prediction).toContain('hints={[');
    expect(reasoning).toContain(String.raw`(Q+\mathbf{t})-(P+\mathbf{t})=Q-P=\mathbf{v}`);
    expect(reasoning).toContain('**Reflect:**');
  });
  it("rejects combining visual and sequential presentation", () => {
    expect(()=>renderToStaticMarkup(<DisplacementExplorer visual sequential sectionIdPrefix="test"/>)).toThrow(Error);
  });
});
