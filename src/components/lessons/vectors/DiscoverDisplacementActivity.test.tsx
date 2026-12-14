import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useCallback, useEffect, useId, useLayoutEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import { useCoordinateDrag } from "../../../hooks/useCoordinateDrag";
import { useDirectionalKeyboard } from "../../../hooks/useDirectionalKeyboard";
import { directionForKey, directionalDisplacement } from "../../../lib/interaction/directional";
import {
  DISCOVER_CHALLENGES, DISCOVER_EXPLANATION, DISCOVER_REVEAL_DURATION_MS, createDiscoverDisplacementState, discoverDisplacementReducer,
  type DiscoverAction, type DiscoverArrowId,
} from "../../../lib/activities/discoverDisplacement";
import { createVectorExploreState, vectorExploreReducer, vectorExploreProgress } from "../../../lib/activities/vectorExploreSequence";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import ExploreActionBar from "../../learning/ExploreActionBar";
import { ExploreResetButton, ExploreChoiceTile } from "../../learning/ExploreInputs";
import VectorArrow from "../../visualization/VectorArrow";
import PointMarker from "../../visualization/PointMarker";
import CartesianPlane from "../../visualization/CartesianPlane";
import { mathToSvg } from "../../../lib/math/coordinates";
import { displacementLabelPlacement } from "./displacementLabelPlacement";
import DiscoverDisplacementActivity from "./DiscoverDisplacementActivity";
import DisplacementConceptExplanation from "./DisplacementConceptExplanation";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useCallback: vi.fn(actual.useCallback), useId: vi.fn(actual.useId), useReducer: vi.fn(actual.useReducer), useRef: vi.fn(actual.useRef),
    useEffect: vi.fn(actual.useEffect), useLayoutEffect: vi.fn(actual.useLayoutEffect), useMemo: vi.fn(actual.useMemo) };
});
vi.mock("./displacementLabelPlacement", async original => {
  const actual = await original<typeof import("./displacementLabelPlacement")>();
  return { ...actual, displacementLabelPlacement: vi.fn(actual.displacementLabelPlacement) };
});
vi.mock("../../../hooks/useAnimationPlayback", async original => {
  const actual = await original<typeof import("../../../hooks/useAnimationPlayback")>();
  return { ...actual, useAnimationPlayback: vi.fn(actual.useAnimationPlayback) };
});
vi.mock("../../../hooks/useCoordinateDrag", async original => {
  const actual = await original<typeof import("../../../hooks/useCoordinateDrag")>();
  return { ...actual, useCoordinateDrag: vi.fn(actual.useCoordinateDrag) };
});
vi.mock("../../../hooks/useDirectionalKeyboard", async original => {
  const actual = await original<typeof import("../../../hooks/useDirectionalKeyboard")>();
  return { ...actual, useDirectionalKeyboard: vi.fn(actual.useDirectionalKeyboard) };
});
afterEach(() => {
  for (const hook of [useCallback, useId, useReducer, useRef, useEffect, useLayoutEffect, useMemo, useAnimationPlayback, useCoordinateDrag, useDirectionalKeyboard, displacementLabelPlacement]) vi.mocked(hook).mockReset();
  vi.unstubAllGlobals();
});
function nodes(tree: ReactNode, type: unknown): any[] {
  if (Array.isArray(tree)) return tree.flatMap(item => nodes(item, type));
  if (!isValidElement<{ children?: ReactNode; resetControl?: ReactNode }>(tree)) return [];
  if (tree.type === ExploreActivityLayout) return nodes(ExploreActivityLayout(tree.props as Parameters<typeof ExploreActivityLayout>[0]), type);
  if (tree.type === ExploreActionBar) return nodes(ExploreActionBar(tree.props as Parameters<typeof ExploreActionBar>[0]), type);
  if (tree.type === ExploreResetButton) return nodes(ExploreResetButton(tree.props as Parameters<typeof ExploreResetButton>[0]), type);
  if (tree.type === ExploreChoiceTile) return nodes(ExploreChoiceTile(tree.props as Parameters<typeof ExploreChoiceTile>[0]), type);
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type), ...nodes(tree.props.resetControl, type)];
}

// Real activity reducer with controlled hook/DOM boundaries, not a React DOM
// mount, physical pointer dispatch, browser focus test or accessibility audit.
function activity(props: Parameters<typeof DiscoverDisplacementActivity>[0] = {}) {
  let state = createDiscoverDisplacementState(), hidden = false, open = true, id = 0;
  let effects: (() => void | (() => void))[] = [];
  let effectDeps: (readonly unknown[] | undefined)[] = [], animationDeps: readonly unknown[] | undefined;
  let animationCleanup: void | (() => void), position = 0;
  let memoDeps: readonly unknown[] | undefined, memoValue: unknown;
  const visibility = new Set<() => void>();
  const playback = { containerRef: vi.fn(), play: vi.fn(), pause: vi.fn(), reset: vi.fn(() => { position = 0; }),
    seek: vi.fn((value: number) => { position = value; }), resume: vi.fn(), replay: vi.fn() };
  const cancel = vi.fn(), down = vi.fn(), svgRef = vi.fn(), point = { focus: vi.fn() };
  const choice = { focus: vi.fn() }, primary = { focus: vi.fn() }, heading = { focus: vi.fn() };
  const root = { isConnected: true, ownerDocument: { hidden: false,
      addEventListener: (_: string, callback: () => void) => visibility.add(callback),
      removeEventListener: (_: string, callback: () => void) => visibility.delete(callback) }, parentElement: { parentElement: null },
    closest: (selector: string) => selector === "dialog" ? { open, querySelector: () => heading } : hidden ? {} : null,
    querySelector: (selector: string) => selector === "[data-arrow-choice]" ? choice
      : state.education.stage === "revealing" || (state.education.stage === "concept" && !props.onContinue) ? null : primary };
  const refs = [{ current: root }, { current: point }, { current: { challengeIndex: 0, stage: "move", run: 0 } }, { current: null }];
  vi.mocked(useCallback).mockImplementation(callback => callback);
  vi.mocked(useMemo).mockImplementation((factory, deps) => {
    if (!memoDeps || !deps.every((value, i) => Object.is(value, memoDeps![i]))) { memoValue = factory(); memoDeps = deps; }
    return memoValue;
  });
  vi.mocked(useAnimationPlayback).mockImplementation(() => ({ ...playback, position, status: position === 1 ? "completed" : "paused" }));
  vi.mocked(useCoordinateDrag).mockReturnValue({ cancel, dragging: false, svgRef, handlers: { onPointerDown: down } as unknown as ReturnType<typeof useCoordinateDrag>["handlers"] });
  vi.mocked(useDirectionalKeyboard).mockReturnValue(undefined);
  function tree() {
    let index = 0;
    const layout: (() => unknown)[] = [];
    effects = []; effectDeps = [];
    vi.mocked(useId).mockImplementation(() => `discover-test-${id++}`);
    vi.mocked(useReducer).mockImplementation((() => [state, (action: DiscoverAction) => { state = discoverDisplacementReducer(state, action); }]) as typeof useReducer);
    vi.mocked(useRef).mockImplementation((() => refs[index++]) as typeof useRef);
    vi.mocked(useEffect).mockImplementation((effect, deps) => { effects.push(effect); effectDeps.push(deps); });
    vi.mocked(useLayoutEffect).mockImplementation(effect => { layout.push(effect); });
    const result = DiscoverDisplacementActivity(props);
    for (const effect of layout) effect();
    return result;
  }
  return { tree, root, point, choice, primary, heading, cancel, down, svgRef, playback, visibility, state: () => state,
    html: () => renderToStaticMarkup(tree()),
    click(label: string) { nodes(tree(), "button").find(button => button["aria-label"] === label || button.children === label).onClick(); },
    choose(arrowId: DiscoverArrowId) { nodes(tree(), "button").find(button => button["data-arrow-choice"] === arrowId).onClick(); },
    drag(x: number, y: number) { tree(); vi.mocked(useCoordinateDrag).mock.calls.at(-1)![0].onChange({ x, y }); },
    key(key: string) { tree(); const options = vi.mocked(useDirectionalKeyboard).mock.calls.at(-1)![0]; options.onMove(directionalDisplacement(directionForKey(key)!, options.step!)); },
    arrive() { const end = DISCOVER_CHALLENGES[state.education.challengeIndex].end; this.drag(end.x, end.y); this.click("Check"); },
    identify() { if (state.education.stage !== "identify") { this.arrive(); this.click("Continue"); } },
    solve() { this.identify(); this.choose(DISCOVER_CHALLENGES[state.education.challengeIndex].reverseJourney ? "reverse" : "forward"); this.click("Check");
      if (state.education.stage === "revealing") { this.frame(1); this.commitAnimation(); }
      if (state.education.challengeIndex < 3) this.click("Continue"); },
    report() { tree(); effects[0](); },
    visibilityEffect() { tree(); return effects[1]; },
    completionEffect() { tree(); return effects[3]; },
    concept() { return nodes(tree(), DisplacementConceptExplanation)[0]; },
    commitAnimation() {
      tree(); const deps = effectDeps[2];
      if (!animationDeps || !deps?.every((value, i) => Object.is(value, animationDeps![i]))) {
        if (typeof animationCleanup === "function") animationCleanup();
        animationDeps = deps; animationCleanup = effects[2]();
      }
      tree(); effects[3]();
    },
    reconnectAnimation() { if (typeof animationCleanup === "function") animationCleanup(); tree(); animationCleanup = effects[2](); },
    unmountAnimation() { if (typeof animationCleanup === "function") animationCleanup(); },
    frame(value: number) { position = value; return tree(); },
    close() { hidden = true; open = false; }, reopen() { hidden = false; open = true; },
  };
}

function motionEnvironment(reduced = false) {
  const changes = new Set<() => void>();
  const motion = { matches: reduced, addEventListener: (_: string, callback: () => void) => changes.add(callback),
    removeEventListener: (_: string, callback: () => void) => changes.delete(callback) };
  vi.stubGlobal("window", { matchMedia: vi.fn(() => motion), requestAnimationFrame: vi.fn(), cancelAnimationFrame: vi.fn() });
  return { changes, set(value: boolean) { motion.matches = value; for (const listener of changes) listener(); } };
}
function field(a: ReturnType<typeof activity>) {
  return nodes(a.tree(), "svg").find(svg => svg.ref === a.svgRef);
}
function feedbackArrow(a: ReturnType<typeof activity>) {
  return nodes(field(a).children, VectorArrow).find(arrow => arrow.color !== "inherit");
}

describe("Discover displacement activity", () => {
  it("server-renders the horizontal Cartesian plane with no revealed answer or numerical calculation", () => {
    const html = renderToStaticMarkup(<DiscoverDisplacementActivity />);
    expect(html).toContain('data-activity-id="EDU016-A1" data-challenge-id="A1-C1"');
    expect(html).toContain("Now move the blue point from the marked start A to B.");
    expect(html).not.toContain("How can we describe"); expect(html).not.toContain("Challenge 1 of 3");
    expect(html).toContain('viewBox="0 0 456 456" preserveAspectRatio="xMidYMid meet"');
    expect(html).toContain("cartesian-plane-grid"); expect(html).toContain('class="cartesian-plane-axis"');
    for (const label of ["A", "B", "O", "x", "y", "-6", "-2", "2", "6"]) expect(html).toContain(`>${label}</text>`);
    expect(html).not.toContain('>0</text>');
    for (const absent of ["vector-arrow", "data-arrow-choice", ">Continue</button>", "data-directional-controls", "type=\"number\"", "magnitude", "katex"]) expect(html).not.toContain(absent);
    expect(html).toContain('aria-label="Start over"'); expect(html).not.toContain(">Start over</button>");
    expect(html).toContain(">Check</button>");
  });
  it("places a named native reset near the answer controls with the existing reset action", () => {
    const a = activity(), controls = nodes(a.tree(), "div").find(node => node.className === "explore-activity-controls");
    const reset = nodes(controls.children, "button")[0];
    expect(reset).toMatchObject({ type: "button", "aria-label": "Start over", title: "Start over", className: "explore-reset-control discover-reset" });
    expect(reset.tabIndex).toBeUndefined(); expect(reset.disabled).toBeUndefined();
    expect(nodes(reset.children, "svg")[0]).toMatchObject({ "aria-hidden": "true", focusable: "false" });
    expect(nodes(a.tree(), "button").filter(button => button["aria-label"] === "Start over")).toHaveLength(1);
    expect(nodes(a.tree(), "button").some(button => button.children === "Start over")).toBe(false);
    a.drag(2, 2); a.click("Check"); expect(a.state().education.feedback).toBe("destination");
    a.click("Start over"); expect(a.state().position).toEqual({ x: 1, y: 2 });
    expect(a.state().education.feedback).toBeNull();
    a.solve();
    expect(nodes(a.tree(), "div").some(node => node.className === "discover-toolbar")).toBe(false);
    expect(nodes(a.tree(), "button").filter(button => button["aria-label"] === "Start over")).toHaveLength(1);
    expect(nodes(a.tree(), "button").some(button => button.children === "Start over")).toBe(false);
  });
  it("uses stable bounds, equal scale and conventional axis orientation in all four quadrants", () => {
    const a = activity(), svg = field(a), plane = nodes(svg.children, CartesianPlane)[0];
    expect(plane.domain).toEqual({ xMin: -6, xMax: 6, yMin: -6, yMax: 6 });
    expect(plane.coordinates).toEqual({ originX: 228, originY: 228, scale: 34 });
    expect(plane.showAxisArrowheads).toBe(true);
    expect(vi.mocked(useCoordinateDrag).mock.calls.at(-1)![0].coordinates).toBe(plane.coordinates);
    const html = renderToStaticMarkup(<CartesianPlane {...plane} />);
    expect(html).toContain('class="cartesian-plane-axis" x1="24" y1="228" x2="432" y2="228"');
    expect(html).toContain('class="cartesian-plane-axis" x1="228" y1="24" x2="228" y2="432"');
    for (const [x, y, u, v] of [[1, 1, 262, 194], [-1, 1, 194, 194], [-1, -1, 194, 262], [1, -1, 262, 262]]) {
      expect(mathToSvg({ x, y }, plane.coordinates)).toEqual({ u, v });
      expect(html).toContain(`x1="${u}" y1="24" x2="${u}" y2="432"`);
      expect(html).toContain(`x1="24" y1="${v}" x2="432" y2="${v}"`);
    }
    a.identify(); a.choose("reverse"); a.click("Check"); a.frame(1); a.commitAnimation();
    expect(nodes(field(a).children, CartesianPlane)[0]).toEqual(plane);
    a.click("Try again"); expect(field(a).viewBox).toBe(svg.viewBox);
  });
  it("uses the full plane throughout Group 1 and preserves the horizontal answer tiles", () => {
    const a = activity(); a.identify();
    const tiles = nodes(a.tree(), "div").find(group => group.className === "discover-arrows");
    const tileMarkers = nodes(tiles.children, PointMarker);
    expect(tileMarkers.every(point => point.coordinates.originX === 97.5 && point.coordinates.originY === 270 && point.coordinates.scale === 45)).toBe(true);
    expect(nodes(tiles.children, "svg").map(svg => svg.viewBox)).toEqual(["73.5 88.5 273 273", "73.5 88.5 273 273", "73.5 88.5 273 273"]);
    a.choose("forward"); a.click("Check"); a.frame(1); a.commitAnimation(); a.click("Continue");
    for (let index = 1; index < 4; index++) {
      const svg = field(a), plane = nodes(svg.children, CartesianPlane)[0];
      expect(svg.viewBox).toBe("0 0 456 456"); expect(svg.className).toContain("discover-cartesian-field");
      expect(plane).toMatchObject({ coordinates: { originX: 228, originY: 228, scale: 34 }, showAxisArrowheads: true });
      if (index < 3) a.solve();
    }
  });
  it.each([
    ["forward", 262, 160, 398, 160],
    ["reverse", 398, 160, 262, 160],
    ["origin", 228, 228, 364, 228],
  ] as const)("keeps %s animation endpoints inside the plane and point labels clear of axes and numbers", (arrowId, x1, y1, x2, y2) => {
    motionEnvironment(); const a = activity(); a.identify(); a.choose(arrowId); a.click("Check"); a.commitAnimation();
    const main = field(a), plane = nodes(main.children, CartesianPlane)[0];
    const html = renderToStaticMarkup(<CartesianPlane {...plane} />);
    // Conservative text boxes: the local axis font is 18 SVG units; point
    // envelopes remain the existing 20 × 26. Real font/device checks are manual.
    const axisText = [...html.matchAll(/<text\b([^>]*)>([^<]+)<\/text>/g)].map(([, attributes, text]) => {
      const x = Number(attributes.match(/\bx="([^"]+)"/)![1]), y = Number(attributes.match(/\by="([^"]+)"/)![1]);
      const width = text.length * 11, anchor = attributes.match(/text-anchor="([^"]+)"/)?.[1];
      const left = x - (anchor === "middle" ? width / 2 : anchor === "end" ? width : 0);
      return { left, right: left + width, top: y - 18, bottom: y + 5 };
    });
    const overlaps = (a: typeof axisText[number], b: typeof axisText[number]) =>
      a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top;
    for (const [index, box] of axisText.entries()) {
      expect(box.left >= 4 && box.right <= 452 && box.top >= 4 && box.bottom <= 452).toBe(true);
      expect(axisText.slice(index + 1).some(other => overlaps(box, other))).toBe(false);
    }
    const markers = () => nodes(field(a).children, PointMarker).filter(point => point.label);
    const initialLabels = markers().map(marker => marker.labelPosition);
    for (const progress of [0, 0.5, 1]) {
      a.frame(progress); a.commitAnimation();
      expect(markers().map(marker => marker.labelPosition)).toEqual(initialLabels);
      for (const marker of markers()) {
        const { u, v } = marker.labelPosition;
        const box = { left: u - 10, right: u + 10, top: v - 21, bottom: v + 5 };
        expect(box.left >= 4 && box.right <= 452 && box.top >= 4 && box.bottom <= 452).toBe(true);
        expect(axisText.some(axis => overlaps(box, axis))).toBe(false);
        expect(box.left <= 228 && box.right >= 228 && box.bottom >= 24 && box.top <= 432).toBe(false);
        expect(box.top <= 228 && box.bottom >= 228 && box.right >= 24 && box.left <= 432).toBe(false);
      }
    }
    const arrow = renderToStaticMarkup(<VectorArrow {...feedbackArrow(a)} />);
    expect(arrow).toContain(`x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`);
    expect([x1, y1, x2, y2].every(value => value > 20 && value < 420)).toBe(true);
  });
  it.each(["mouse", "touch"])("keeps the native SVG binding and parent hit-area filter for %s", pointerType => {
    const a = activity(), svg = field(a);
    expect(svg.ref).toBe(a.svgRef); expect(svg.onPointerMove).toBeUndefined();
    svg.onPointerDown({ pointerType, target: { closest: () => null } }); expect(a.down).not.toHaveBeenCalled();
    const event = { pointerType, target: { closest: () => ({}) } };
    svg.onPointerDown(event); expect(a.down).toHaveBeenCalledExactlyOnceWith(event);
    a.drag(1.24, 2.34); expect(a.state().position).toEqual({ x: 1.2, y: 2.3 });
  });
  it("synchronizes dragging and physical keys on the named point without permanent controls", () => {
    const a = activity(); a.drag(1.24, 2.34); a.key("ArrowRight"); a.key("ArrowDown");
    expect(a.state().position).toEqual({ x: 1.3, y: 2.2 });
    const point = nodes(a.tree(), "g").find(node => node["data-discover-handle"]);
    expect(point).toMatchObject({ tabIndex: 0, role: "group", "aria-label": "Blue point" });
    expect(point.ref).toBe(vi.mocked(useDirectionalKeyboard).mock.calls.at(-1)![0].keyboardTargetRef);
    expect(nodes(a.tree(), "div").every(node => node.tabIndex === undefined)).toBe(true);
    expect(a.html()).not.toContain("data-directional-controls");
  });
  it("reports an incorrect destination and clears feedback on further manipulation", () => {
    const a = activity(); a.click("Check"); expect(a.html()).toContain("Move the blue point closer to B");
    expect(a.state().education.stage).toBe("move");
    a.key("ArrowRight"); expect(a.state().education.feedback).toBeNull();
    expect(a.html()).not.toContain('data-status="incorrect"');
  });
  it("gives explicit correct feedback at the exact endpoint and waits for Continue before showing choices", () => {
    const a = activity(); a.drag(5.2, 2.1); a.click("Check");
    expect(a.state().position).toEqual({ x: 5, y: 2 });
    expect(a.state().education.stage).toBe("arrived");
    expect(a.html()).toContain('data-status="correct"'); expect(a.html()).toContain("<strong>Correct</strong>");
    expect(a.html()).toContain("A marks where you started");
    expect(a.html()).toContain(">Continue</button>"); expect(a.html()).not.toContain(">Check</button>");
    expect(a.html()).not.toContain("data-arrow-choice"); expect(a.html()).not.toContain("vector-arrow");
    expect(a.primary.focus).toHaveBeenCalledWith({ preventScroll: true });
    const arrived = a.state(); a.drag(0, 0); a.key("ArrowLeft"); expect(a.state()).toBe(arrived);
    a.click("Continue");
    expect(a.state().education.stage).toBe("identify");
    expect(a.state().education.feedback).toBeNull();
    expect(a.state().education.challengeIndex).toBe(0);
    const tree = a.tree(), buttons = nodes(tree, "button").filter(button => button["data-arrow-choice"]);
    expect(buttons).toHaveLength(3);
    expect(buttons.map(button => button["aria-label"])).toEqual([
      "Arrow 1: from B to A", "Arrow 2: from A to B", "Arrow 3: from the origin O, translated away from A and B",
    ]);
    expect(buttons.every(button => button.type === "button")).toBe(true);
    expect(a.html()).toContain(">Check</button>");
    expect(nodes(nodes(tree, "svg").find(svg => svg.ref === a.svgRef).children, VectorArrow)).toHaveLength(0);
    expect(a.choice.focus).toHaveBeenCalledWith({ preventScroll: true });
    const retained = a.state(); a.drag(0, 0); a.key("ArrowLeft"); expect(a.state()).toBe(retained);
  });
  it("gives contextual retries after revealing the submitted answer and preserves A/B positions", () => {
    const a = activity(); a.identify(); a.choose("reverse"); a.click("Check");
    a.frame(1); a.commitAnimation();
    expect(a.html()).toContain("This arrow points from B to A: the opposite displacement.");
    expect(a.html()).toContain("Not quite — try again."); expect(a.html()).not.toContain(">Continue</button>");
    expect(nodes(a.tree(), "button").filter(button => button["data-arrow-choice"])).toHaveLength(3);
    expect(feedbackArrow(a)).toMatchObject({ start: { x: 5, y: 2 }, vector: { x: -4, y: 0 } });
    a.click("Try again"); a.choose("origin"); expect(a.state().education.feedback).toBeNull();
    a.click("Check"); a.frame(1); a.commitAnimation();
    expect(a.html()).toContain("same free vector"); expect(a.state().position).toEqual({ x: 5, y: 2 });
  });
  it("requires selection followed by Check and delays both incorrect and correct evaluation until the reveal ends", () => {
    motionEnvironment(); const a = activity(); a.identify(); a.commitAnimation();
    a.click("Check"); expect(a.html()).toContain("Select an arrow, then check your answer.");
    a.choose("forward"); a.commitAnimation();
    expect(a.state().education).toMatchObject({ stage: "identify", feedback: null });
    expect(feedbackArrow(a)).toBeUndefined(); expect(a.playback.play).not.toHaveBeenCalled();
    a.choose("reverse"); a.click("Check"); a.commitAnimation();
    expect(a.html()).toContain('data-status="none"');
    expect(a.html()).toContain(">Check</button>"); expect(feedbackArrow(a)).toBeDefined();
    expect(a.playback.play).toHaveBeenCalledOnce();
    a.frame(1); a.commitAnimation();
    expect(a.html()).toContain('data-status="incorrect"'); a.click("Try again");
    a.choose("forward"); a.click("Check"); a.commitAnimation();
    expect(a.playback.play).toHaveBeenCalledTimes(2); expect(a.html()).toContain('data-status="none"');
    a.frame(1); a.commitAnimation(); expect(a.html()).toContain('data-status="correct"');
  });
  it("attaches the existing playback container and starts a correct answer once, independent of rerenders", () => {
    motionEnvironment(); const a = activity();
    nodes(a.tree(), "div")[0].ref(a.root);
    expect(a.playback.containerRef).toHaveBeenCalledExactlyOnceWith(a.root);
    expect(vi.mocked(useAnimationPlayback).mock.calls.at(-1)![0]).toEqual({ durationMs: DISCOVER_REVEAL_DURATION_MS, maxFrameMs: 100 });
    a.identify(); a.choose("forward");
    const check = nodes(a.tree(), "button").find(button => button.children === "Check").onClick;
    check(); a.commitAnimation(); check(); a.commitAnimation(); a.tree(); a.commitAnimation();
    expect(a.playback.play).toHaveBeenCalledOnce();
    expect(a.state().education).toMatchObject({ challengeIndex: 0, stage: "revealing", feedback: null });
    expect(a.html()).toContain("Which arrow joins the actual start A to the actual finish B?");
    expect(a.html()).not.toContain(DISCOVER_EXPLANATION); expect(a.html()).not.toContain(">Continue</button>");
    expect(nodes(a.tree(), "button").filter(button => button["data-arrow-choice"])).toHaveLength(3);
    a.frame(1); a.commitAnimation(); expect(a.html()).toContain(">Continue</button>");
  });
  it("renders a directionless initial point, a fixed-start growing arrow and the stable exact final arrow", () => {
    motionEnvironment(); const a = activity(); a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    const initial = feedbackArrow(a);
    const initialSvg = renderToStaticMarkup(<VectorArrow {...initial} />);
    expect(initial.start).toEqual({ x: 1, y: 2 }); expect(initial.vector).toEqual({ x: 0, y: 0 });
    expect(initialSvg).toContain('data-resolution="zero"'); expect(initialSvg).not.toContain("marker-end");
    a.frame(0.5); a.commitAnimation();
    expect(feedbackArrow(a)).toMatchObject({ start: { x: 1, y: 2 }, vector: { x: 2, y: 0 } });
    a.frame(1); a.commitAnimation();
    expect(feedbackArrow(a)).toMatchObject({ start: { x: 1, y: 2 }, vector: { x: 4, y: 0 } });
    a.tree(); a.commitAnimation(); expect(feedbackArrow(a).vector).toEqual({ x: 4, y: 0 });
    expect(a.playback.play).toHaveBeenCalledOnce(); expect(a.state().position).toEqual({ x: 5, y: 2 });
    expect(a.state().education.challengeIndex).toBe(0);
  });
  it.each([
    ["forward", { x: 1, y: 2 }, { x: 2, y: 0 }, { x: 4, y: 0 }, "correct", "Continue"],
    ["reverse", { x: 5, y: 2 }, { x: -2, y: 0 }, { x: -4, y: 0 }, "incorrect", "Try again"],
    ["origin", { x: 0, y: 0 }, { x: 2, y: 0 }, { x: 4, y: 0 }, "incorrect", "Try again"],
  ] as const)("keeps the submitted %s geometry, stable labels and delayed evaluation through playback", (arrowId, start, half, vector, status, action) => {
    motionEnvironment(); const a = activity(); a.identify(); a.choose(arrowId); a.click("Check"); a.commitAnimation();
    const submission = a.state().education.submission!;
    expect(feedbackArrow(a).start).toEqual(start);
    expect(feedbackArrow(a).vector.x === 0 && feedbackArrow(a).vector.y === 0).toBe(true); // Signed zero is directionless too.
    expect(nodes(a.tree(), "button").find(button => button.children === "Check").disabled).toBe(true);
    expect(nodes(a.tree(), "button").filter(button => button["data-arrow-choice"]).every(button => button.disabled)).toBe(true);
    expect(a.heading.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(vi.mocked(displacementLabelPlacement).mock.calls.at(-1)![5]).toBe(submission.arrow);
    const labels = () => nodes(field(a).children, PointMarker).filter(point => point.label).map(point => point.labelPosition);
    const initialLabels = labels(); vi.mocked(displacementLabelPlacement).mockClear();
    a.frame(0.5); a.commitAnimation();
    expect(feedbackArrow(a)).toMatchObject({ start, vector: half });
    expect(labels()).toEqual(initialLabels); expect(a.state().education.feedback).toBeNull();
    a.frame(1); a.commitAnimation();
    expect(feedbackArrow(a)).toMatchObject({ start, vector });
    expect(a.state().education.submission).toBe(submission);
    expect(a.state().position).toEqual({ x: 5, y: 2 });
    expect(labels()).toEqual(initialLabels); expect(displacementLabelPlacement).not.toHaveBeenCalled();
    expect(a.html()).toContain(`data-status="${status}"`);
    expect(a.html()).toContain(`>${action}</button>`);
    expect(a.primary.focus).toHaveBeenCalledWith({ preventScroll: true });
    const result = a.state(); a.choose("origin"); a.choose("forward"); expect(a.state()).toBe(result);
    expect(a.playback.play).toHaveBeenCalledOnce();
  });
  it("retries explicitly, retains the selection and ignores completion/Check callbacks from earlier attempts", () => {
    motionEnvironment(); const a = activity(); a.identify(); a.choose("reverse");
    const oldCheck = nodes(a.tree(), "button").find(button => button.children === "Check").onClick;
    oldCheck(); a.commitAnimation(); a.frame(1);
    const oldCompletion = a.completionEffect(); a.commitAnimation();
    expect(a.html()).toContain("opposite displacement");
    a.click("Try again");
    expect(feedbackArrow(a)).toBeUndefined(); expect(a.state().education.selectedArrow).toBe("reverse");
    expect(a.html()).toContain('data-status="none"');
    const retry = a.state(); oldCheck(); expect(a.state()).toBe(retry);
    a.choose("origin"); a.click("Check"); a.commitAnimation();
    const next = a.state(); oldCompletion(); expect(a.state()).toBe(next);
    expect(next.education).toMatchObject({ stage: "revealing", feedback: null });
    expect(next.education.submission!.id).toBe(2);
    expect(feedbackArrow(a)).toMatchObject({ start: { x: 0, y: 0 }, vector: { x: 0, y: 0 } });
    a.frame(1); a.commitAnimation();
    expect(a.html()).toContain("same free vector"); expect(a.playback.play).toHaveBeenCalledTimes(2);
    a.click("Start over"); a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    const restarted = a.state(); oldCompletion(); expect(a.state()).toBe(restarted);
    expect(restarted.education.feedback).toBeNull();
  });
  it.each(["reverse", "origin"] as const)("settles a %s submission and evaluates its own final scene under reduced motion", arrowId => {
    motionEnvironment(true); const a = activity(); a.identify(); a.choose(arrowId); a.click("Check"); a.commitAnimation();
    expect(a.playback.play).not.toHaveBeenCalled(); expect(a.playback.seek).toHaveBeenCalledWith(1);
    expect(a.state().education).toMatchObject({ stage: "review", feedback: arrowId });
    expect(feedbackArrow(a)).toMatchObject(arrowId === "reverse"
      ? { start: { x: 5, y: 2 }, vector: { x: -4, y: 0 } } : { start: { x: 0, y: 0 }, vector: { x: 4, y: 0 } });
    expect(a.html()).toContain("Try again"); expect(a.html()).not.toContain(">Continue</button>");
  });
  it.each(["workspace", "document", "motion"])("settles the actual wrong submission after a %s interruption without replay", target => {
    const motion = motionEnvironment(); const a = activity(); a.identify(); a.choose("reverse"); a.click("Check"); a.commitAnimation();
    let notify = () => {};
    vi.stubGlobal("MutationObserver", class { constructor(callback: () => void) { notify = callback; } observe() {} disconnect() {} });
    const cleanup = a.visibilityEffect()(); a.frame(0.4);
    const snapshot = a.state().education.submission;
    if (target === "workspace") { a.close(); notify(); }
    else if (target === "document") { a.root.ownerDocument.hidden = true; for (const listener of a.visibility) listener(); }
    else motion.set(true);
    a.commitAnimation();
    expect(a.state().education).toMatchObject({ stage: "review", feedback: "reverse", submission: snapshot });
    expect(feedbackArrow(a)).toMatchObject({ start: { x: 5, y: 2 }, vector: { x: -4, y: 0 } });
    a.reopen(); a.root.ownerDocument.hidden = false; motion.set(false); a.commitAnimation();
    expect(a.state().education.submission).toBe(snapshot); expect(a.playback.play).toHaveBeenCalledOnce();
    if (typeof cleanup === "function") cleanup();
  });
  it("keeps A clear of the vertical reveal and memoizes A/B/O positions independently of playback frames", () => {
    motionEnvironment(); const a = activity(); a.solve(); a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    const markers = () => nodes(field(a).children, PointMarker).filter(point => point.label);
    const initial = markers();
    expect(initial.find(point => point.label === "A")).toMatchObject({ position: { x: -2, y: -2 } });
    const positions = initial.map(point => point.labelPosition);
    vi.mocked(displacementLabelPlacement).mockClear();
    for (const progress of [0, 0.1, 0.5, 0.9, 1]) {
      a.frame(progress);
      expect(markers().map(point => point.labelPosition)).toEqual(positions);
      expect(markers()[0].labelPosition).toBe(positions[0]);
      expect(feedbackArrow(a).start).toEqual({ x: -2, y: -2 });
    }
    expect(displacementLabelPlacement).not.toHaveBeenCalled();
    expect(feedbackArrow(a).vector).toEqual({ x: 0, y: 5 });
    expect(a.state().position).toEqual({ x: -2, y: 3 });
  });
  it("shows the equivalent final scene immediately under reduced motion without playing", () => {
    motionEnvironment(true); const a = activity(); a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    expect(a.playback.play).not.toHaveBeenCalled(); expect(a.playback.seek).toHaveBeenCalledWith(1);
    expect(feedbackArrow(a).vector).toEqual({ x: 4, y: 0 }); expect(a.html()).toContain(DISCOVER_EXPLANATION);
  });
  it("settles dynamically enabled reduced motion and never auto-resumes when the preference is removed", () => {
    const motion = motionEnvironment(); const a = activity(); a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    a.frame(0.3); motion.set(true); expect(feedbackArrow(a).vector).toEqual({ x: 4, y: 0 });
    motion.set(false); a.commitAnimation(); expect(a.playback.play).toHaveBeenCalledOnce();
    const late = [...motion.changes][0]; a.unmountAnimation(); expect(motion.changes.size).toBe(0);
    expect(a.playback.pause).toHaveBeenCalledOnce(); a.playback.seek.mockClear(); late(); expect(a.playback.seek).not.toHaveBeenCalled();
  });
  it("settles to a static final scene if automatic playback APIs are unavailable", () => {
    vi.stubGlobal("window", {}); const a = activity(); a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    expect(a.playback.play).not.toHaveBeenCalled(); expect(feedbackArrow(a).vector).toEqual({ x: 4, y: 0 });
  });
  it("cancels the reveal on reset, ignores obsolete callbacks and starts later runs independently", () => {
    const motion = motionEnvironment(); const a = activity(); a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    a.frame(0.4); const late = [...motion.changes][0]; a.click("Start over"); a.commitAnimation();
    expect(a.playback.pause).toHaveBeenCalledOnce(); expect(feedbackArrow(a)).toBeUndefined();
    expect(a.state().education).toMatchObject({ challengeIndex: 0, stage: "move" });
    expect(motion.changes.size).toBe(0); a.playback.seek.mockClear(); late(); expect(a.playback.seek).not.toHaveBeenCalled();
    a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    expect(a.playback.play).toHaveBeenCalledTimes(2);
    a.frame(1); a.commitAnimation();
    const proceed = nodes(a.tree(), "button").find(button => button.children === "Continue").onClick;
    a.click("Continue"); a.commitAnimation(); a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    const resets = a.playback.reset.mock.calls.length; proceed();
    expect(a.playback.reset).toHaveBeenCalledTimes(resets);
    expect(a.state().education).toMatchObject({ challengeIndex: 1, stage: "revealing" });
    a.frame(1); expect(feedbackArrow(a)).toMatchObject({ start: { x: -2, y: -2 }, vector: { x: 0, y: 5 } });
  });
  it.each(["workspace", "document"])("settles an interrupted %s reveal and preserves state on return", target => {
    motionEnvironment(); const a = activity(); a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    let notify = () => {};
    vi.stubGlobal("MutationObserver", class { constructor(callback: () => void) { notify = callback; } observe() {} disconnect() {} });
    const cleanup = a.visibilityEffect()(); a.frame(0.4); const saved = a.state();
    if (target === "workspace") { a.close(); notify(); }
    else { a.root.ownerDocument.hidden = true; for (const listener of a.visibility) listener(); }
    expect(a.playback.seek).toHaveBeenCalledWith(1); expect(a.state()).toBe(saved);
    a.reopen(); a.root.ownerDocument.hidden = false; a.commitAnimation();
    expect(feedbackArrow(a).vector).toEqual({ x: 4, y: 0 }); expect(a.playback.play).toHaveBeenCalledOnce();
    if (typeof cleanup === "function") cleanup();
    expect(a.visibility.size).toBe(0); a.playback.seek.mockClear(); a.close(); notify(); expect(a.playback.seek).not.toHaveBeenCalled();
  });
  it("settles rather than replays on effect reconnection and removes the preference listener on unmount", () => {
    const motion = motionEnvironment(); const a = activity(); a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    a.frame(0.4); a.reconnectAnimation();
    expect(a.playback.play).toHaveBeenCalledOnce(); expect(feedbackArrow(a).vector).toEqual({ x: 4, y: 0 });
    expect(motion.changes.size).toBe(1); a.unmountAnimation(); expect(motion.changes.size).toBe(0);
  });
  it("waits for the horizontal reveal before presenting feedback and explicit Continue", () => {
    motionEnvironment();
    const a = activity(); a.identify(); a.choose("forward"); a.click("Check");
    a.commitAnimation();
    expect(a.html()).not.toContain(DISCOVER_EXPLANATION);
    expect(a.html()).toContain('data-status="none"');
    expect(a.html()).not.toContain(">Continue</button>");
    const arrow = nodes(field(a).children, VectorArrow).find(arrow => arrow.color !== "inherit");
    expect(arrow.start).toEqual({ x: 1, y: 2 }); expect(arrow.vector).toEqual({ x: 0, y: 0 });
    a.frame(1); a.commitAnimation();
    expect(a.html()).toContain(DISCOVER_EXPLANATION);
    expect(a.html()).toContain("A → B joins the initial and final positions.");
    expect(a.html()).toContain('data-status="correct"');
    expect(nodes(a.tree(), "button").filter(button => button["data-arrow-choice"]).every(button => button.disabled)).toBe(true);
    expect(a.state().education.challengeIndex).toBe(0);
    expect(a.primary.focus).toHaveBeenCalledWith({ preventScroll: true });
    a.click("Continue"); expect(a.state().education.challengeIndex).toBe(1);
    expect(a.state().position).toEqual({ x: -2, y: -2 });
    expect(a.html()).toContain("Move the blue point from the new start A to B.");
    a.tree(); expect(a.point.focus).toHaveBeenCalledWith({ preventScroll: true });
  });
  it("opens the concise concept only after four challenges and explicit Continue, preserving progress", () => {
    let lesson = vectorExploreReducer(createVectorExploreState(), { type: "completion", activityId: "movement", run: 0, completed: true });
    lesson = vectorExploreReducer(lesson, { type: "advance", activityId: "movement", run: 0 });
    const a = activity({ onCompletionChange: (completed, completedExperiences) => { lesson = vectorExploreReducer(lesson, { type: "completion", activityId: "A1", run: 0, completed, completedExperiences }); } });
    a.report(); expect(vectorExploreProgress(lesson)).toEqual({ value: 1, max: 13 });
    for (let i = 0; i < 4; i++) { a.solve(); a.report(); expect(vectorExploreProgress(lesson).value).toBe(i + 2); }
    expect(a.state().education.stage).toBe("explain");
    expect(a.state().education.challengeIndex).toBe(3);
    expect(a.html()).toContain('data-status="correct"');
    expect(a.html()).toContain("Returning from B to A");
    expect(a.html()).not.toContain("Discover displacement</h3>");
    expect(a.html()).toContain(">Continue</button>"); expect(a.html()).not.toContain(">Check</button>");
    expect(a.concept()).toBeUndefined();
    a.click("Continue"); a.report();
    expect(a.state().education.stage).toBe("concept");
    expect(vi.mocked(useDirectionalKeyboard).mock.calls.at(-1)![0].enabled).toBe(false);
    expect(a.html()).toContain("A vector is a move, not a place.");
    expect(a.html()).not.toContain("data-arrow-choice");
    expect(a.html()).not.toContain(">Check</button>"); expect(a.html()).not.toContain(">Continue</button>");
    expect(vectorExploreProgress(lesson)).toEqual({ value: 5, max: 13 });
    expect(a.concept().onContinue).toBeUndefined();
    expect(lesson.activeIndex).toBe(1); // Not lesson completion.
    expect(a.html()).not.toContain("Start over"); // ConceptStep has only curriculum continuation.
    expect(vectorExploreProgress(lesson)).toEqual({ value: 5, max: 13 });
  });
  it("cannot open the concept early or use a stale final Continue to skip it", () => {
    const a = activity();
    for (let i = 0; i < 3; i++) { expect(a.concept()).toBeUndefined(); a.solve(); }
    expect(a.concept()).toBeUndefined(); a.identify(); a.choose("reverse");
    expect(a.concept()).toBeUndefined(); a.click("Check"); a.commitAnimation();
    expect(a.state().education.stage).toBe("explain"); expect(a.concept()).toBeUndefined();
    const proceed = nodes(a.tree(), "button").find(button => button.children === "Continue").onClick;
    proceed(); a.commitAnimation(); const saved = a.state(); proceed();
    expect(a.state()).toBe(saved); expect(a.concept()).toBeDefined();
    a.close(); expect(a.concept().canInteract()).toBe(false); expect(a.state()).toBe(saved);
    a.reopen(); expect(a.concept().canInteract()).toBe(true); expect(a.state()).toBe(saved);
  });
  it("passes a future usable next-activity action only through the concept continuation", () => {
    const next = vi.fn(), a = activity({ onContinue: next });
    a.solve(); a.solve(); a.solve(); a.solve(); expect(next).not.toHaveBeenCalled();
    a.click("Continue"); expect(next).not.toHaveBeenCalled();
    expect(a.concept().onContinue).toBe(next); expect(a.state().education.stage).toBe("concept");
  });
  it("preserves state on Close/reopen, rejects inactive actions and cancels capture on hidden ancestors", () => {
    const a = activity(); a.drag(2, 2); a.click("Check");
    let notify = () => {};
    const disconnect = vi.fn(), observe = vi.fn();
    vi.stubGlobal("MutationObserver", class { constructor(callback: () => void) { notify = callback; } observe = observe; disconnect = disconnect; });
    const cleanup = a.visibilityEffect()(); a.cancel.mockClear(); const saved = a.state();
    a.close(); notify(); expect(a.cancel).toHaveBeenCalledOnce();
    a.drag(5, 2); a.key("ArrowRight"); a.click("Check"); a.click("Start over"); expect(a.state()).toBe(saved);
    a.reopen(); a.tree(); expect(a.state()).toBe(saved);
    a.root.ownerDocument.hidden = true; a.drag(5, 2); expect(a.state()).toBe(saved);
    a.root.ownerDocument.hidden = false; a.drag(5, 2); a.click("Check");
    expect(a.state().education.stage).toBe("arrived");
    if (typeof cleanup === "function") cleanup(); expect(disconnect).toHaveBeenCalledOnce(); expect(observe).toHaveBeenCalled();
  });
  it("ignores repeated and stale rendered actions instead of skipping or returning to a completed challenge", () => {
    const a = activity(); a.drag(5, 2);
    const check = nodes(a.tree(), "button").find(button => button.children === "Check").onClick;
    check(); check(); expect(a.state().education.stage).toBe("arrived");
    const proceed = nodes(a.tree(), "button").find(button => button.children === "Continue").onClick;
    proceed(); proceed(); expect(a.state().education.stage).toBe("identify");
    a.choose("forward"); a.click("Check"); proceed(); expect(a.state().education.stage).toBe("revealing");
    expect(a.state().education.challengeIndex).toBe(0);
    a.frame(1); a.commitAnimation();
    const next = nodes(a.tree(), "button").find(button => button.children === "Continue").onClick;
    next(); next(); check(); proceed(); expect(a.state().education.challengeIndex).toBe(1);
    expect(a.state().education.stage).toBe("move");
    expect(a.state().position).toEqual({ x: -2, y: -2 });
    a.tree(); a.tree(); expect(a.state().education.challengeIndex).toBe(1);
  });
  it("preserves a later successful step across workspace close/reopen without resetting its challenge", () => {
    const a = activity(); a.solve(); a.arrive();
    const saved = a.state(); expect(saved.education.challengeIndex).toBe(1);
    const proceed = nodes(a.tree(), "button").find(button => button.children === "Continue").onClick;
    a.close(); proceed(); a.click("Start over"); expect(a.state()).toBe(saved);
    a.reopen(); expect(a.state()).toBe(saved);
    a.click("Continue"); a.choose("forward"); a.click("Check");
    expect(a.state().education).toMatchObject({ challengeIndex: 1, stage: "revealing", feedback: null });
    a.frame(1); a.commitAnimation();
    a.click("Continue"); expect(a.state().education.challengeIndex).toBe(2);
  });
  it("keeps independent instances' help and instruction identifiers unique during server rendering", () => {
    const html = renderToStaticMarkup(<><DiscoverDisplacementActivity /><DiscoverDisplacementActivity /></>);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const match of html.matchAll(/aria-describedby="([^"]+)"/g)) for (const id of match[1].split(" ")) expect(ids).toContain(id);
  });
  it.each([
    [0, { x: 1, y: 2 }, { x: 5, y: 2 }, "forward"],
    [1, { x: -2, y: -2 }, { x: -2, y: 3 }, "forward"],
    [2, { x: -2, y: 2 }, { x: 2, y: -1 }, "forward"],
    [3, { x: -2, y: 2 }, { x: 2, y: -1 }, "reverse"],
  ] as const)("animates each submitted answer in experience %s without early evaluation or endpoint substitution", (index, A, B, correctId) => {
    motionEnvironment(); const a = activity();
    for (let i = 0; i < index; i++) a.solve();
    a.identify();
    if (index === 3) {
      expect(a.html()).toContain("Which arrow takes you back from B to A?");
      expect(a.html()).toContain("discover-reference");
      const points = nodes(field(a).children, PointMarker);
      expect(points.find(p => p.label === "A").color).toBe("horizontal");
      expect(points.find(p => p.label === "B").color).toBe("inherit");
    }
    const options = index === 3 ? ["forward", "origin", "reverse"] as const : ["reverse", "origin", "forward"] as const;
    for (const id of options) {
      a.choose(id); a.click("Check"); a.commitAnimation();
      const submitted = a.state().education.submission!;
      const start = id === "forward" ? A : id === "reverse" ? B : { x: 0, y: 0 };
      const end = id === "forward" ? B : id === "reverse" ? A : index === 3 ? { x: -4, y: 3 } : { x: B.x - A.x, y: B.y - A.y };
      expect(submitted.arrow).toEqual({ id, start, end });
      expect(a.state().education.feedback).toBeNull();
      const plane = nodes(field(a).children, CartesianPlane)[0];
      const axisMarkup = renderToStaticMarkup(<CartesianPlane {...plane} />);
      const numbers = [...axisMarkup.matchAll(/<text\b([^>]*)>([^<]+)<\/text>/g)].map(([, attrs, text]) => {
        const x = Number(attrs.match(/\bx="([^"]+)"/)![1]), y = Number(attrs.match(/\by="([^"]+)"/)![1]);
        const width = text.length * 11, anchor = attrs.match(/text-anchor="([^"]+)"/)?.[1];
        const left = x - (anchor === "middle" ? width / 2 : anchor === "end" ? width : 0);
        return { left, right: left + width, top: y - 18, bottom: y + 5 };
      });
      for (const point of nodes(field(a).children, PointMarker).filter(p => p.label)) {
        const { u, v } = point.labelPosition;
        const box = { left: u - 10, right: u + 10, top: v - 21, bottom: v + 5 };
        expect(box.left >= 4 && box.right <= 452 && box.top >= 4 && box.bottom <= 452).toBe(true);
        expect(numbers.some(n => box.left <= n.right && box.right >= n.left && box.top <= n.bottom && box.bottom >= n.top)).toBe(false);
        expect(box.left <= 228 && box.right >= 228 && box.bottom >= 24 && box.top <= 432).toBe(false);
        expect(box.top <= 228 && box.bottom >= 228 && box.right >= 24 && box.left <= 432).toBe(false);
      }
      a.frame(0.5); a.commitAnimation();
      expect(feedbackArrow(a)).toMatchObject({ start, vector: { x: (end.x - start.x) / 2, y: (end.y - start.y) / 2 } });
      expect(a.state().education.feedback).toBeNull();
      a.frame(1); a.commitAnimation();
      expect(feedbackArrow(a)).toMatchObject({ start, vector: { x: end.x - start.x, y: end.y - start.y } });
      expect(a.state().education.stage).toBe(id === correctId ? "explain" : "review");
      if (id !== correctId) { const result = a.state(); a.choose(correctId); expect(a.state()).toBe(result); a.click("Try again"); }
    }
  });
});
