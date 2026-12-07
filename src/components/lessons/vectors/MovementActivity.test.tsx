import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useEffect, useId, useReducer, useRef, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useDirectionalKeyboard } from "../../../hooks/useDirectionalKeyboard";
import { directionForKey, directionalDisplacement, type Direction } from "../../../lib/interaction/directional";
import DirectionalControls from "../../interactive/DirectionalControls";
import { useCoordinateDrag } from "../../../hooks/useCoordinateDrag";
import { createMovementState, movementReducer, MOVEMENT_DESTINATION, type MovementAction } from "../../../lib/activities/movement";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import MovementActivity from "./MovementActivity";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useId: vi.fn(actual.useId), useReducer: vi.fn(actual.useReducer), useRef: vi.fn(actual.useRef), useEffect: vi.fn(actual.useEffect) };
});
vi.mock("../../../hooks/useCoordinateDrag", async original => {
  const actual = await original<typeof import("../../../hooks/useCoordinateDrag")>();
  return { ...actual, useCoordinateDrag: vi.fn(actual.useCoordinateDrag) };
});
vi.mock("../../../hooks/useDirectionalKeyboard", async original => {
  const actual = await original<typeof import("../../../hooks/useDirectionalKeyboard")>();
  return { ...actual, useDirectionalKeyboard: vi.fn(actual.useDirectionalKeyboard) };
});
afterEach(() => { for (const hook of [useId, useReducer, useRef, useEffect, useCoordinateDrag, useDirectionalKeyboard]) vi.mocked(hook).mockReset(); vi.unstubAllGlobals(); });
function nodes(tree: ReactNode, type: string): any[] {
  if (Array.isArray(tree)) return tree.flatMap(item => nodes(item, type));
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  if (tree.type === DirectionalControls) return nodes(DirectionalControls(tree.props as Parameters<typeof DirectionalControls>[0]), type);
  if (tree.type === ExploreActivityLayout) return nodes(ExploreActivityLayout(tree.props as Parameters<typeof ExploreActivityLayout>[0]), type);
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type)];
}
// Retained state with mocked hook/DOM boundaries, not a browser mount or native
// pointer/keyboard dispatch. The shared controller independently tests capture/CTM.
function activity() {
  let state = createMovementState(), effect: (() => void | (() => void)) | undefined;
  const cancel = vi.fn(), down = vi.fn(), svgRef = vi.fn();
  const root = { parentElement: { parentElement: null }, closest: vi.fn(() => null as object | null) };
  vi.mocked(useId).mockReturnValue("movement-test");
  vi.mocked(useReducer).mockImplementation((() => [state, (action: MovementAction) => { state = movementReducer(state, action); }]) as typeof useReducer);
  vi.mocked(useRef).mockReturnValue({ current: root });
  vi.mocked(useEffect).mockImplementation(callback => { effect = callback; });
  vi.mocked(useCoordinateDrag).mockReturnValue({ svgRef, cancel, dragging: false, handlers: { onPointerDown: down } as unknown as ReturnType<typeof useCoordinateDrag>["handlers"] });
  vi.mocked(useDirectionalKeyboard).mockReturnValue(undefined);
  const tree = () => MovementActivity();
  return { tree, state: () => state, root, cancel, down, svgRef, effect: () => effect,
    html: () => renderToStaticMarkup(tree()),
    click(label: string) { nodes(tree(), "button").find(node => node.children === label).onClick(); },
    direction(direction: Direction) { nodes(tree(), "button").find(node => node["data-direction"] === direction).onClick(); },
    keyboard(key: string) {
      tree(); const options = vi.mocked(useDirectionalKeyboard).mock.calls.at(-1)![0];
      options.onMove(directionalDisplacement(directionForKey(key)!, options.step!));
    },
    drag(x: number, y: number) { tree(); vi.mocked(useCoordinateDrag).mock.calls.at(-1)![0].onChange({ x, y }); },
  };
}

describe("Movement activity", () => {
  it("renders the instruction, two points and no grid, axes, arrows or notation", () => {
    const html = renderToStaticMarkup(<MovementActivity />);
    expect(html).toContain("Move the blue point to the orange point.");
    expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('class="movement-destination-ring"');
    expect(html).toContain('viewBox="0 0 600 360" preserveAspectRatio="xMidYMid meet"');
    expect(html).toContain('>Start over</button>'); expect(html).toContain('>Check</button>');
    for (const absent of ['cartesian-plane', 'vector-arrow', '<marker', '<text', 'katex', 'Previous', 'Continue', 'correct', 'You moved from']) expect(html).not.toContain(absent);
    expect(html).toContain('data-status="none" role="status" aria-live="polite" aria-atomic="true"></div>');
  });
  it("only checks on request and clears incorrect and correct feedback after any edit", () => {
    const a = activity(); a.click("Check");
    expect(a.html()).toContain('data-status="incorrect"');
    expect(a.html()).toContain("<strong>Incorrect.</strong> Move the blue point closer to the orange point.");
    a.drag(MOVEMENT_DESTINATION.x, MOVEMENT_DESTINATION.y);
    expect(a.state().feedback).toBeNull();
    expect(a.html()).not.toContain("You moved from one position to another.");
    a.click("Check"); expect(a.html()).toContain("<strong>Correct.</strong> You moved from one position to another.");
    expect(a.html()).toContain('data-status="correct"');
    for (let i = 0; i < 4; i++) a.direction("down");
    expect(a.state().feedback).toBeNull();
    expect(a.html()).not.toContain("You moved from one position to another.");
    a.click("Check"); expect(a.html()).toContain("Move the blue point closer to the orange point.");
    expect(a.cancel).toHaveBeenCalled();
  });
  it("replaces sliders with labeled directional controls and a short instruction", () => {
    const a = activity(), html = a.html();
    expect(html).toContain("Drag the point or use the arrow keys.");
    for (const direction of ["up", "left", "down", "right"]) expect(html).toContain(`aria-label="Move ${direction}"`);
    expect(html).not.toContain('type="range"'); expect(html).not.toContain("<details");
    expect(html).toContain("The orange destination is to the right and above the blue point.");
    expect(vi.mocked(useDirectionalKeyboard).mock.calls.at(-1)![0].step).toBe(0.1);
  });
  it.each([
    ["up", -2.5, -0.9], ["left", -2.6, -1], ["down", -2.5, -1.1], ["right", -2.4, -1],
  ] as const)("moves %s in mathematical coordinates", (direction, x, y) => {
    const a = activity(); a.direction(direction);
    expect(a.state().point).toEqual({ x, y }); expect(a.cancel).toHaveBeenCalledOnce();
  });
  it("keeps dragging, button activations and keyboard callbacks synchronized", () => {
    const a = activity(); a.drag(1.24, -0.37); a.direction("right");
    expect(a.state().point).toEqual({ x: 1.3, y: -0.4 });
    a.keyboard("ArrowUp"); expect(a.state().point).toEqual({ x: 1.3, y: -0.3 });
    expect(a.html()).toContain('cx="371.5" cy="196.5" r="14"');
    a.click("Start over");
    for (let i = 0; i < 50; i++) i % 2 ? a.direction("right") : a.keyboard("ArrowRight");
    for (let i = 0; i < 20; i++) a.keyboard("ArrowUp");
    expect(a.state().point).toEqual(MOVEMENT_DESTINATION);
    a.click("Check"); expect(a.state().feedback).toBe(true);
    a.direction("left"); expect(a.state().feedback).toBeNull();
    a.click("Start over"); expect(a.state()).toEqual(createMovementState());
  });
  it("ignores hidden directional actions while preserving state on return", () => {
    const a = activity(); a.direction("up"); const retained = a.state();
    a.root.closest.mockReturnValue(a.root.parentElement);
    a.direction("right"); a.keyboard("ArrowRight"); expect(a.state()).toBe(retained);
    a.root.closest.mockReturnValue(null); a.keyboard("ArrowRight");
    expect(a.state().point).toEqual({ x: -2.4, y: -0.9 });
  });
  it("restores the initial position and clears submitted feedback on Start over", () => {
    const a = activity(); a.drag(2.5, 1); a.click("Check"); a.click("Start over");
    expect(a.state()).toEqual(createMovementState());
    expect(a.html()).toContain('data-status="none"');
    expect(a.html()).toContain('cx="162.5" cy="235" r="14"');
    expect(a.html()).not.toContain("You moved from one position to another.");
  });
  it("has unlimited attempts and accepts near-destination positions inside the tolerance", () => {
    const a = activity();
    for (let i = 0; i < 10; i++) a.click("Check");
    a.drag(2.7, 1.2); a.click("Check"); expect(a.state().feedback).toBe(true);
    expect(nodes(a.tree(), "button").some(node => node.disabled)).toBe(false);
    a.drag(2.8, 1.3); a.click("Check"); expect(a.state().feedback).toBe(false);
  });
  it("begins pointer interaction only on the blue point's parent-owned hit area", () => {
    const a = activity(), svg = nodes(a.tree(), "svg")[0], down = svg.onPointerDown;
    expect(svg.ref).toBe(a.svgRef);
    expect(svg.onPointerMove).toBeUndefined();
    down({ target: { closest: () => null } }); expect(a.down).not.toHaveBeenCalled();
    const event = { target: { closest: () => ({}) } };
    down(event); expect(a.down).toHaveBeenCalledExactlyOnceWith(event);
    expect(a.html()).toContain('class="movement-hit" cx="162.5" cy="235" r="46"');
  });
  it("cancels a hidden workspace drag and rejects late updates while retaining mathematical state", () => {
    const a = activity(); a.drag(2.5, 1); a.click("Check");
    let notify = () => {};
    const observe = vi.fn(), disconnect = vi.fn();
    vi.stubGlobal("MutationObserver", class { constructor(callback: () => void) { notify = callback; } observe = observe; disconnect = disconnect; });
    const cleanup = a.effect()!(); a.cancel.mockClear();
    a.root.closest.mockReturnValue(a.root.parentElement); notify(); expect(a.cancel).toHaveBeenCalledOnce();
    const retained = a.state(); a.drag(2.5, 1); expect(a.state()).toBe(retained);
    a.root.closest.mockReturnValue(null); notify(); a.tree(); expect(a.state()).toBe(retained);
    expect(a.html()).toContain('data-status="correct"');
    expect(a.html()).toContain("You moved from one position to another.");
    expect(observe).toHaveBeenCalledWith(a.root.parentElement, { attributes: true, attributeFilter: ["hidden"] });
    if (typeof cleanup === "function") cleanup(); expect(disconnect).toHaveBeenCalledOnce();
  });
  it("keeps independent instances' instruction and help identifiers unique", () => {
    const html = renderToStaticMarkup(<><MovementActivity /><MovementActivity /></>);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const label of html.matchAll(/\bfor="([^"]+)"/g)) expect(ids).toContain(label[1]);
  });
});
