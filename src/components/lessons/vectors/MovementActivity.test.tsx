import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useEffect, useId, useReducer, useRef, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useDirectionalKeyboard } from "../../../hooks/useDirectionalKeyboard";
import { directionForKey, directionalDisplacement } from "../../../lib/interaction/directional";
import { useCoordinateDrag } from "../../../hooks/useCoordinateDrag";
import { createMovementState, movementReducer, MOVEMENT_DESTINATION, type MovementAction } from "../../../lib/activities/movement";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import ExploreActionBar from "../../learning/ExploreActionBar";
import { ExploreResetButton } from "../../learning/ExploreInputs";
import reference from "../../../content/explore/linear-algebra/vectors.json";
import { validateExploreLesson } from "../../../lib/activities/validateExploreLesson";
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
  if (tree.type === ExploreActivityLayout) return nodes(ExploreActivityLayout(tree.props as Parameters<typeof ExploreActivityLayout>[0]), type);
  if (tree.type === ExploreActionBar) return nodes(ExploreActionBar(tree.props as Parameters<typeof ExploreActionBar>[0]), type);
  if (tree.type === ExploreResetButton) return nodes(ExploreResetButton(tree.props as Parameters<typeof ExploreResetButton>[0]), type);
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type)];
}
// Retained state with mocked hook/DOM boundaries, not a browser mount or native
// pointer/keyboard dispatch. The shared controller independently tests capture/CTM.
function activity(props: Parameters<typeof MovementActivity>[0] = {}) {
  let state = createMovementState(props?.configuration), effect: (() => void | (() => void)) | undefined;
  let effects: (() => void | (() => void))[] = [];
  const cancel = vi.fn(), down = vi.fn(), svgRef = vi.fn();
  const root = { isConnected: true, ownerDocument: { hidden: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }, parentElement: { parentElement: null }, closest: vi.fn(() => null as object | null) };
  vi.mocked(useId).mockReturnValue("movement-test");
  vi.mocked(useReducer).mockImplementation((() => [state, (action: MovementAction) => { state = movementReducer(state, action, props?.configuration); }]) as typeof useReducer);
  vi.mocked(useRef).mockReturnValue({ current: root });
  vi.mocked(useEffect).mockImplementation(callback => { effect = callback; effects.push(callback); });
  vi.mocked(useCoordinateDrag).mockReturnValue({ svgRef, cancel, dragging: false, handlers: { onPointerDown: down } as unknown as ReturnType<typeof useCoordinateDrag>["handlers"] });
  vi.mocked(useDirectionalKeyboard).mockReturnValue(undefined);
  const tree = () => { effects = []; return MovementActivity(props); };
  return { tree, state: () => state, root, cancel, down, svgRef, effect: () => effect,
    html: () => renderToStaticMarkup(tree()),
    reportCompletion() { tree(); effects[0](); },
    click(label: string) {
      const button = nodes(tree(), "button").find(node => node["aria-label"] === label || node.children === label);
      if (!button.disabled) button.onClick();
    },
    keyboard(key: string) {
      tree(); const options = vi.mocked(useDirectionalKeyboard).mock.calls.at(-1)![0];
      options.onMove(directionalDisplacement(directionForKey(key)!, options.step!));
    },
    drag(x: number, y: number) { tree(); vi.mocked(useCoordinateDrag).mock.calls.at(-1)![0].onChange({ x, y }); },
  };
}

describe("Movement activity", () => {
  it("reports current checked success without advancing and invalidates it on edits/reset", () => {
    const onCompletionChange = vi.fn(), onContinue = vi.fn();
    const a = activity({ onCompletionChange, onContinue });
    a.reportCompletion(); expect(onCompletionChange).toHaveBeenLastCalledWith(false);
    a.click("Check"); a.reportCompletion(); expect(onCompletionChange).toHaveBeenLastCalledWith(false);
    expect(a.html()).not.toContain(">Continue</button>");
    a.drag(5, 4); a.reportCompletion(); expect(onCompletionChange).toHaveBeenLastCalledWith(false);
    a.click("Check"); a.reportCompletion(); expect(onCompletionChange).toHaveBeenLastCalledWith(true);
    expect(onContinue).not.toHaveBeenCalled();
    expect(a.html()).toContain(">Continue</button>");
    a.click("Continue"); expect(onContinue).toHaveBeenCalledOnce(); expect(a.cancel).toHaveBeenCalled();
    a.keyboard("ArrowRight"); a.reportCompletion(); expect(onCompletionChange).toHaveBeenLastCalledWith(false);
    expect(a.html()).not.toContain(">Continue</button>");
    a.drag(5, 4); a.click("Check"); a.click("Start over"); a.reportCompletion();
    expect(onCompletionChange).toHaveBeenLastCalledWith(false);
    expect(a.state()).toEqual(createMovementState());
  });
  it("keeps Check usable after success when the host has no available next activity", () => {
    const a = activity({ onCompletionChange: vi.fn() });
    a.drag(5, 4); a.click("Check"); a.reportCompletion();
    expect(a.html()).toContain(">Check</button>");
    expect(a.html()).not.toContain(">Continue</button>");
    expect(a.state().feedback).toBe(true);
  });
  it("renders the instruction, two points and no grid, axes, arrows or notation", () => {
    const html = renderToStaticMarkup(<MovementActivity />);
    expect(html).toContain("Move the blue point to the destination.");
    expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('class="movement-destination-ring"');
    expect(html).toContain('viewBox="0 0 456 456" preserveAspectRatio="xMidYMid meet"');
    expect(html).toContain('aria-label="Start over"'); expect(html).toContain('>Start over</span>'); expect(html).toContain('>Check</button>');
    for (const absent of ['cartesian-plane', 'vector-arrow', '<marker', '<text', 'katex', 'Previous', 'Continue', 'correct', 'You moved from']) expect(html).not.toContain(absent);
    expect(html).toContain('data-status="none" role="status" aria-live="polite" aria-atomic="true"></div>');
  });
  it("only checks on request and clears incorrect and correct feedback after any edit", () => {
    const a = activity(); a.drag(2, 1); a.click("Check");
    expect(a.html()).toContain('data-status="incorrect"');
    expect(a.html()).toContain("<strong>Not quite — try again.</strong>");
    expect(a.html()).toContain('<summary>Why?</summary><p>Move the blue point closer to the orange point.</p>');
    a.drag(MOVEMENT_DESTINATION.x, MOVEMENT_DESTINATION.y);
    expect(a.state().feedback).toBeNull();
    expect(a.html()).not.toContain("You moved from one position to another.");
    a.click("Check"); expect(a.html()).toContain("<strong>Correct</strong>");
    expect(a.html()).toContain('<summary>Why?</summary><p>You moved from one position to another.</p>');
    expect(a.html()).toContain('data-status="correct"');
    for (let i = 0; i < 4; i++) a.keyboard("ArrowDown");
    expect(a.state().feedback).toBeNull();
    expect(a.html()).not.toContain("You moved from one position to another.");
    a.click("Check"); expect(a.html()).toContain("Move the blue point closer to the orange point.");
    expect(a.cancel).toHaveBeenCalled();
  });
  it("shows only Start over and Check, with dragging and physical arrow-key instructions", () => {
    const a = activity(), html = a.html();
    expect(html).toContain("Drag the point or use the arrow keys.");
    expect(nodes(a.tree(), "button").map(button => button["aria-label"] ?? button.children)).toEqual(["Start over", "Check"]);
    expect(html).not.toContain("data-directional-controls"); expect(html).not.toContain("data-direction=");
    expect(html).not.toContain('type="range"'); expect(html).not.toContain("<details");
    expect(html).toContain("The orange destination is to the right and above the blue point.");
    expect(vi.mocked(useDirectionalKeyboard).mock.calls.at(-1)![0].step).toBe(0.1);
  });
  it("makes the blue point a named keyboard target without adding container Tab stops", () => {
    const a = activity(), tree = a.tree();
    const point = nodes(tree, "g").find(node => node["data-movement-handle"]);
    const options = vi.mocked(useDirectionalKeyboard).mock.calls.at(-1)![0];
    expect(point).toMatchObject({ role: "group", tabIndex: 0, "aria-label": "Blue point" });
    expect(point.ref).toBe(options.keyboardTargetRef);
    expect(point["aria-describedby"]).toContain("keyboard-help");
    expect(point["aria-describedby"]).toContain("destination-help");
    expect(nodes(tree, "div").every(node => node.tabIndex === undefined)).toBe(true);
    for (const button of nodes(tree, "button")) {
      expect(button.type).toBe("button");
      expect(button.disabled).toBe(button.children === "Check" ? true : undefined);
    }
  });
  it.each([
    ["ArrowUp", 1, 1.1], ["ArrowLeft", 0.9, 1], ["ArrowDown", 1, 0.9], ["ArrowRight", 1.1, 1],
  ] as const)("moves with %s in mathematical coordinates", (key, x, y) => {
    const a = activity(); a.keyboard(key);
    expect(a.state().point).toEqual({ x, y }); expect(a.cancel).toHaveBeenCalledOnce();
  });
  it("keeps dragging and physical keyboard callbacks synchronized", () => {
    const a = activity(); a.drag(1.24, 0.37); a.keyboard("ArrowRight");
    expect(a.state().point).toEqual({ x: 1.3, y: 0.4 });
    a.keyboard("ArrowUp"); expect(a.state().point).toEqual({ x: 1.3, y: 0.5 });
    expect(a.html()).toContain('cx="126" cy="354" r="14"');
    a.click("Start over");
    for (let i = 0; i < 40; i++) a.keyboard("ArrowRight");
    for (let i = 0; i < 30; i++) a.keyboard("ArrowUp");
    expect(a.state().point).toEqual(MOVEMENT_DESTINATION);
    a.click("Check"); expect(a.state().feedback).toBe(true);
    a.keyboard("ArrowLeft"); expect(a.state().feedback).toBeNull();
    a.click("Start over"); expect(a.state()).toEqual(createMovementState());
  });
  it("ignores hidden keyboard actions while preserving state on return", () => {
    const a = activity(); a.keyboard("ArrowUp"); const retained = a.state();
    a.root.closest.mockReturnValue(a.root.parentElement);
    a.keyboard("ArrowRight"); expect(a.state()).toBe(retained);
    a.root.closest.mockReturnValue(null); a.keyboard("ArrowRight");
    expect(a.state().point).toEqual({ x: 1.1, y: 1.1 });
  });
  it("restores the initial position and clears submitted feedback on Start over", () => {
    const a = activity(); a.drag(5, 4); a.click("Check"); a.click("Start over");
    expect(a.state()).toEqual(createMovementState());
    expect(a.html()).toContain('data-status="none"');
    expect(a.html()).toContain('cx="108" cy="324" r="14"');
    expect(a.html()).not.toContain("You moved from one position to another.");
  });
  it("has unlimited attempts and accepts near-destination positions inside the tolerance", () => {
    const a = activity(); a.drag(2, 1);
    for (let i = 0; i < 10; i++) a.click("Check");
    a.drag(5.2, 4.2); a.click("Check"); expect(a.state().feedback).toBe(true);
    expect(nodes(a.tree(), "button").some(node => node.disabled)).toBe(false);
    a.drag(5.3, 4.3); a.click("Check"); expect(a.state().feedback).toBe(false);
  });
  it("begins pointer interaction only on the blue point's parent-owned hit area", () => {
    const a = activity(), svg = nodes(a.tree(), "svg")[0], down = svg.onPointerDown;
    expect(svg.ref).toBe(a.svgRef);
    expect(svg.onPointerMove).toBeUndefined();
    down({ target: { closest: () => null } }); expect(a.down).not.toHaveBeenCalled();
    const event = { target: { closest: () => ({}) } };
    down(event); expect(a.down).toHaveBeenCalledExactlyOnceWith(event);
    expect(a.html()).toContain('class="movement-hit" cx="108" cy="324" r="46"');
  });
  it("cancels a hidden workspace drag and rejects late updates while retaining mathematical state", () => {
    const a = activity(); a.drag(5, 4); a.click("Check");
    let notify = () => {};
    const observe = vi.fn(), disconnect = vi.fn();
    vi.stubGlobal("MutationObserver", class { constructor(callback: () => void) { notify = callback; } observe = observe; disconnect = disconnect; });
    const cleanup = a.effect()!(); a.cancel.mockClear();
    a.root.closest.mockReturnValue(a.root.parentElement); notify(); expect(a.cancel).toHaveBeenCalledOnce();
    const retained = a.state(); a.drag(5, 4); expect(a.state()).toBe(retained);
    a.root.closest.mockReturnValue(null); notify(); a.tree(); expect(a.state()).toBe(retained);
    expect(a.html()).toContain('data-status="correct"');
    expect(a.html()).toContain("You moved from one position to another.");
    expect(observe).toHaveBeenCalledWith(a.root.parentElement, { attributes: true, attributeFilter: ["hidden", "inert", "open"] });
    if (typeof cleanup === "function") cleanup(); expect(disconnect).toHaveBeenCalledOnce();
  });
  it("never evaluates merely on reaching the destination and keeps Check visible", () => {
    const a = activity({ onContinue: vi.fn() }); a.drag(5, 4);
    expect(a.state().feedback).toBeNull();
    expect(a.html()).toContain('>Check</button>'); expect(a.html()).not.toContain('>Continue</button>');
    expect(a.html()).not.toContain('data-status="correct"');
    a.click("Check"); expect(a.html()).toContain('>Continue</button>');
    expect(a.html()).not.toContain('data-directional-controls');
  });
  it("keeps initial Check genuinely disabled until a position edit, independent of correctness", () => {
    const a = activity({ onContinue: vi.fn() });
    const check = () => nodes(a.tree(), "button").find(button => button.children === "Check");
    expect(check().disabled).toBe(true);
    expect(a.html()).toMatch(/class="explore-activity-primary"[^>]*disabled=""[^>]*>Check/);
    a.click("Check"); expect(a.state().feedback).toBeNull();
    a.drag(1.01, 1); expect(check().disabled).toBe(true);
    a.drag(2, 1); expect(check().disabled).toBe(false); expect(a.state().feedback).toBeNull();
    a.click("Check"); expect(a.state().feedback).toBe(false);
    expect(check().disabled).toBe(false); expect(a.state().point).toEqual({ x: 2, y: 1 });
    a.drag(1, 1); expect(check().disabled).toBe(false); expect(a.state().feedback).toBeNull();
    a.click("Start over"); expect(check().disabled).toBe(true);
    a.keyboard("ArrowUp"); expect(check().disabled).toBe(false);
    a.drag(5, 4); expect(check().disabled).toBe(false); expect(a.state().feedback).toBeNull();
    a.click("Check");
    expect(nodes(a.tree(), "button").find(button => button.children === "Continue").disabled).toBeUndefined();
    a.click("Start over"); expect(check().disabled).toBe(true);
  });
  it("fits bounds and touch hit areas inside the square viewBox with equal axis scale", () => {
    const a = activity(); a.tree(); const coordinates = vi.mocked(useCoordinateDrag).mock.calls.at(-1)![0].coordinates;
    expect(coordinates).toEqual({ originX: 48, originY: 384, scale: 60 });
    for (const [x, y] of [[0, 0], [6, 5], [1, 1], [5, 4]]) {
      const u = 48 + 60 * x, v = 384 - 60 * y;
      expect(u - 46).toBeGreaterThanOrEqual(0); expect(u + 46).toBeLessThanOrEqual(456);
      expect(v - 46).toBeGreaterThanOrEqual(0); expect(v + 46).toBeLessThanOrEqual(456);
    }
  });
  it("blocks hidden document actions without changing checked feedback", () => {
    const next = vi.fn(), a = activity({ onContinue: next }); a.drag(5, 4); a.click("Check");
    const before = a.state(); a.root.ownerDocument.hidden = true;
    a.keyboard("ArrowLeft"); a.drag(1, 1); a.click("Start over"); a.click("Continue");
    expect(a.state()).toBe(before); expect(next).not.toHaveBeenCalled();
  });
  it("keeps independent instances' instruction and help identifiers unique", () => {
    const html = renderToStaticMarkup(<><MovementActivity /><MovementActivity /></>);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const label of html.matchAll(/\bfor="([^"]+)"/g)) expect(ids).toContain(label[1]);
  });
});

it("uses validated non-default Movement positions for dragging, keyboard, Check and Reset", () => {
  const input = structuredClone(reference);
  Object.assign(input.steps[0], { start: { x: 2, y: 1 }, target: { x: 4, y: 2 }, question: "Move to the destination.", hint: "Drag or use arrow keys." });
  const result = validateExploreLesson(input);
  if (!result.valid || result.lesson.steps[0].type !== "movement") throw Error("Invalid fixture");
  const a = activity({ configuration: result.lesson.steps[0], onContinue: vi.fn() });
  expect(a.state().point).toEqual({ x: 2, y: 1 });
  expect(a.html()).toContain("Move to the destination.");
  a.keyboard("ArrowUp"); expect(a.state().point).toEqual({ x: 2, y: 1.1 });
  a.click("Check"); expect(a.state().feedback).toBe(false);
  a.drag(4, 2); expect(a.state().feedback).toBeNull();
  a.click("Check"); expect(a.state().feedback).toBe(true);
  expect(a.html()).toContain("You moved from one position to another.");
  a.click("Start over"); expect(a.state()).toEqual({ point: { x: 2, y: 1 }, feedback: null, hasInput: false });
  expect(nodes(a.tree(), "button").find(b => b.children === "Check").disabled).toBe(true);
});
