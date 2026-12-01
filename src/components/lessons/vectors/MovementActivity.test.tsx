import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useEffect, useId, useReducer, useRef, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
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
afterEach(() => { for (const hook of [useId, useReducer, useRef, useEffect, useCoordinateDrag]) vi.mocked(hook).mockReset(); vi.unstubAllGlobals(); });
function nodes(tree: ReactNode, type: string): any[] {
  if (Array.isArray(tree)) return tree.flatMap(item => nodes(item, type));
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  if (tree.type === ExploreActivityLayout) return nodes(ExploreActivityLayout(tree.props as Parameters<typeof ExploreActivityLayout>[0]), type);
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type)];
}
// Retained state with mocked hook/DOM boundaries, not a browser mount or native
// pointer/keyboard dispatch. The shared controller independently tests capture/CTM.
function activity() {
  let state = createMovementState(), effect: (() => void | (() => void)) | undefined;
  const cancel = vi.fn(), down = vi.fn();
  const root = { parentElement: { parentElement: null }, closest: vi.fn(() => null as object | null) };
  vi.mocked(useId).mockReturnValue("movement-test");
  vi.mocked(useReducer).mockImplementation((() => [state, (action: MovementAction) => { state = movementReducer(state, action); }]) as typeof useReducer);
  vi.mocked(useRef).mockReturnValue({ current: root });
  vi.mocked(useEffect).mockImplementation(callback => { effect = callback; });
  vi.mocked(useCoordinateDrag).mockReturnValue({ cancel, dragging: false, handlers: { onPointerDown: down } as unknown as ReturnType<typeof useCoordinateDrag>["handlers"] });
  const tree = () => MovementActivity();
  return { tree, state: () => state, root, cancel, down, effect: () => effect,
    html: () => renderToStaticMarkup(tree()),
    click(label: string) { nodes(tree(), "button").find(node => node.children === label).onClick(); },
    input(axis: 0 | 1, value: string) { nodes(tree(), "input")[axis].onChange({ target: { value } }); },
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
    a.input(1, "0"); expect(a.state().feedback).toBeNull();
    expect(a.html()).not.toContain("You moved from one position to another.");
    a.click("Check"); expect(a.html()).toContain("Move the blue point closer to the orange point.");
    expect(a.cancel).toHaveBeenCalled();
  });
  it("synchronizes pointer and labeled native keyboard controls without moving the destination", () => {
    const a = activity(); a.drag(1.24, -0.37);
    expect(nodes(a.tree(), "input").map(node => node.value)).toEqual([1.2, -0.4]);
    a.input(0, "2.5"); a.input(1, "1");
    expect(a.state().point).toEqual(MOVEMENT_DESTINATION);
    const html = a.html();
    expect((html.match(/cx="437.5" cy="125" r="14"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('aria-valuetext="Horizontally aligned with the orange point"');
    expect(html).toContain('aria-valuetext="Vertically aligned with the orange point"');
    expect(html).toContain('>Move the blue point left or right</label>');
    expect(html).toContain('>Move the blue point down or up</label>');
    expect((html.match(/type="range"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('step="0.1"');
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
    const a = activity(), down = nodes(a.tree(), "svg")[0].onPointerDown;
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
  it("keeps independent instances' instruction, help and input identifiers unique", () => {
    const html = renderToStaticMarkup(<><MovementActivity /><MovementActivity /></>);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const label of html.matchAll(/\bfor="([^"]+)"/g)) expect(ids).toContain(label[1]);
  });
});
