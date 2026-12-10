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
import VectorArrow from "../../visualization/VectorArrow";
import PointMarker from "../../visualization/PointMarker";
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
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  if (tree.type === ExploreActivityLayout) return nodes(ExploreActivityLayout(tree.props as Parameters<typeof ExploreActivityLayout>[0]), type);
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type)];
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
      : state.education.stage === "concept" && !props.onContinue ? null : primary };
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
    click(label: string) { nodes(tree(), "button").find(button => button.children === label).onClick(); },
    choose(arrowId: DiscoverArrowId) { nodes(tree(), "button").find(button => button["data-arrow-choice"] === arrowId).onClick(); },
    drag(x: number, y: number) { tree(); vi.mocked(useCoordinateDrag).mock.calls.at(-1)![0].onChange({ x, y }); },
    key(key: string) { tree(); const options = vi.mocked(useDirectionalKeyboard).mock.calls.at(-1)![0]; options.onMove(directionalDisplacement(directionForKey(key)!, options.step!)); },
    arrive() { const end = DISCOVER_CHALLENGES[state.education.challengeIndex].end; this.drag(end.x, end.y); this.click("Check"); },
    identify() { this.arrive(); this.click("Continue"); },
    solve() { this.identify(); this.choose("forward"); this.click("Check"); if (state.education.challengeIndex < 2) this.click("Continue"); },
    report() { tree(); effects[0](); },
    visibilityEffect() { tree(); return effects[1]; },
    concept() { return nodes(tree(), DisplacementConceptExplanation)[0]; },
    commitAnimation() {
      tree(); const deps = effectDeps[2];
      if (animationDeps && deps?.every((value, i) => Object.is(value, animationDeps![i]))) return;
      if (typeof animationCleanup === "function") animationCleanup();
      animationDeps = deps; animationCleanup = effects[2]();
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
function feedbackArrow(a: ReturnType<typeof activity>) {
  return nodes(nodes(a.tree(), "svg")[0].children, VectorArrow)[0];
}

describe("Discover displacement activity", () => {
  it("server-renders only the first movement task with no revealed arrow or numerical calculation", () => {
    const html = renderToStaticMarkup(<DiscoverDisplacementActivity />);
    expect(html).toContain('data-activity-id="EDU016-A1" data-challenge-id="A1-C1"');
    expect(html).toContain("Now move the blue point from the marked start A to B.");
    expect(html).not.toContain("How can we describe"); expect(html).not.toContain("Challenge 1 of 3");
    expect(html).toContain('viewBox="0 0 420 360" preserveAspectRatio="xMidYMid meet"');
    expect(html).toContain("cartesian-plane-grid"); expect(html).not.toContain('class="cartesian-plane-axis"');
    expect(html).toContain('>A</text>'); expect(html).toContain('>B</text>');
    for (const absent of ["vector-arrow", "data-arrow-choice", ">Continue</button>", "data-directional-controls", "type=\"number\"", "magnitude", "katex"]) expect(html).not.toContain(absent);
    expect(html).toContain(">Start over</button>"); expect(html).toContain(">Check</button>");
  });
  it.each(["mouse", "touch"])("keeps the native SVG binding and parent hit-area filter for %s", pointerType => {
    const a = activity(), svg = nodes(a.tree(), "svg")[0];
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
    expect(a.html()).toContain('data-status="correct"'); expect(a.html()).toContain("Correct.");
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
    expect(nodes(nodes(tree, "svg")[0].children, VectorArrow)).toHaveLength(0);
    expect(a.choice.focus).toHaveBeenCalledWith({ preventScroll: true });
    const retained = a.state(); a.drag(0, 0); a.key("ArrowLeft"); expect(a.state()).toBe(retained);
  });
  it("gives contextual retries without revealing an answer and preserves A/B positions", () => {
    const a = activity(); a.identify(); a.choose("reverse"); a.click("Check");
    expect(a.html()).toContain("Which position did you start from, and which did you finish at?");
    expect(a.html()).toContain("Incorrect."); expect(a.html()).not.toContain(">Continue</button>");
    expect(nodes(a.tree(), "button").filter(button => button["data-arrow-choice"])).toHaveLength(3);
    expect(nodes(nodes(a.tree(), "svg")[0].children, VectorArrow)).toHaveLength(0);
    a.choose("origin"); expect(a.state().education.feedback).toBeNull(); a.click("Check"); expect(a.html()).toContain("The origin is not where you started.");
    expect(a.html()).toContain("same free vector"); expect(a.state().position).toEqual({ x: 5, y: 2 });
  });
  it("requires selection followed by Check and never starts the reveal for empty or incorrect submissions", () => {
    motionEnvironment(); const a = activity(); a.identify(); a.commitAnimation();
    a.click("Check"); expect(a.html()).toContain("Select an arrow, then check your answer.");
    a.choose("forward"); a.commitAnimation();
    expect(a.state().education).toMatchObject({ stage: "identify", feedback: null });
    expect(feedbackArrow(a)).toBeUndefined(); expect(a.playback.play).not.toHaveBeenCalled();
    a.choose("reverse"); a.click("Check"); a.commitAnimation();
    expect(a.html()).toContain('data-status="incorrect"');
    expect(a.html()).toContain(">Check</button>"); expect(feedbackArrow(a)).toBeUndefined();
    expect(a.playback.play).not.toHaveBeenCalled();
    a.choose("forward"); a.click("Check"); a.commitAnimation();
    expect(a.playback.play).toHaveBeenCalledOnce(); expect(a.html()).toContain('data-status="correct"');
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
    expect(a.state().education).toMatchObject({ challengeIndex: 0, stage: "explain", feedback: "correct" });
    expect(a.html()).toContain("Which arrow joins the actual start A to the actual finish B?");
    expect(a.html()).toContain(DISCOVER_EXPLANATION); expect(a.html()).toContain(">Continue</button>");
    expect(nodes(a.tree(), "button").filter(button => button["data-arrow-choice"])).toHaveLength(3);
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
  it("keeps A clear of the vertical reveal and memoizes A/B/O positions independently of playback frames", () => {
    motionEnvironment(); const a = activity(); a.solve(); a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    const markers = () => nodes(nodes(a.tree(), "svg")[0].children, PointMarker).filter(point => point.label);
    const initial = markers();
    expect(initial.find(point => point.label === "A")).toMatchObject({ position: { x: 3, y: 1 }, labelPosition: { u: 255.5, v: 233 } });
    const positions = initial.map(point => point.labelPosition);
    vi.mocked(displacementLabelPlacement).mockClear();
    for (const progress of [0, 0.1, 0.5, 0.9, 1]) {
      a.frame(progress);
      expect(markers().map(point => point.labelPosition)).toEqual(positions);
      expect(markers()[0].labelPosition).toBe(positions[0]);
      expect(feedbackArrow(a).start).toEqual({ x: 3, y: 1 });
    }
    expect(displacementLabelPlacement).not.toHaveBeenCalled();
    expect(feedbackArrow(a).vector).toEqual({ x: 0, y: 3 });
    expect(a.state().position).toEqual({ x: 3, y: 4 });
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
    const proceed = nodes(a.tree(), "button").find(button => button.children === "Continue").onClick;
    a.click("Continue"); a.commitAnimation(); a.identify(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    const resets = a.playback.reset.mock.calls.length; proceed();
    expect(a.playback.reset).toHaveBeenCalledTimes(resets);
    expect(a.state().education).toMatchObject({ challengeIndex: 1, stage: "explain" });
    a.frame(1); expect(feedbackArrow(a)).toMatchObject({ start: { x: 3, y: 1 }, vector: { x: 0, y: 3 } });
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
  it("reveals the exact displacement and explanation immediately after a correct arrow, then waits for Continue", () => {
    const a = activity(); a.identify(); a.choose("forward"); a.click("Check");
    expect(a.html()).toContain(DISCOVER_EXPLANATION);
    expect(a.html()).toContain("A → B joins the initial and final positions.");
    expect(a.html()).toContain('data-status="correct"');
    expect(nodes(a.tree(), "button").filter(button => button["data-arrow-choice"]).every(button => button.disabled)).toBe(true);
    const arrow = nodes(nodes(a.tree(), "svg")[0].children, VectorArrow)[0];
    expect(arrow.start).toEqual({ x: 1, y: 2 }); expect(arrow.vector).toEqual({ x: 0, y: 0 });
    expect(a.state().education.challengeIndex).toBe(0);
    expect(a.primary.focus).toHaveBeenCalledWith({ preventScroll: true });
    a.click("Continue"); expect(a.state().education.challengeIndex).toBe(1);
    expect(a.state().position).toEqual({ x: 3, y: 1 });
    expect(a.html()).toContain("Move the blue point from the new start A to B.");
    a.tree(); expect(a.point.focus).toHaveBeenCalledWith({ preventScroll: true });
  });
  it("opens the concept only after three challenges and explicit Continue, preserving progress and reset semantics", () => {
    let lesson = vectorExploreReducer(createVectorExploreState(), { type: "completion", activityId: "movement", run: 0, completed: true });
    lesson = vectorExploreReducer(lesson, { type: "advance", activityId: "movement", run: 0 });
    const a = activity({ onCompletionChange: completed => { lesson = vectorExploreReducer(lesson, { type: "completion", activityId: "A1", run: 0, completed }); } });
    a.report(); expect(vectorExploreProgress(lesson)).toEqual({ value: 1, max: 5 });
    for (let i = 0; i < 3; i++) { a.solve(); a.report(); expect(vectorExploreProgress(lesson).value).toBe(i < 2 ? 1 : 2); }
    expect(a.state().education.stage).toBe("explain");
    expect(a.state().education.challengeIndex).toBe(2);
    expect(a.html()).toContain('data-status="correct"');
    expect(a.html()).toContain(DISCOVER_EXPLANATION); expect(a.html()).toContain("A → B");
    expect(a.html()).not.toContain("Discover displacement</h3>");
    expect(a.html()).toContain(">Continue</button>"); expect(a.html()).not.toContain(">Check</button>");
    expect(a.concept()).toBeUndefined();
    a.click("Continue"); a.report();
    expect(a.state().education.stage).toBe("concept");
    expect(vi.mocked(useDirectionalKeyboard).mock.calls.at(-1)![0].enabled).toBe(false);
    expect(a.html()).toContain("What is displacement?");
    expect(a.html()).not.toContain("data-arrow-choice");
    expect(a.html()).not.toContain(">Check</button>"); expect(a.html()).not.toContain(">Continue</button>");
    expect(vectorExploreProgress(lesson)).toEqual({ value: 2, max: 5 });
    expect(a.concept().onContinue).toBeUndefined();
    expect(lesson.activeIndex).toBe(1); // Not lesson completion.
    const concept = a.concept(); concept.onReset(); a.report();
    expect(concept.canInteract()).toBe(false); // Obsolete illustration/action callbacks cannot act after reset.
    expect(a.state().position).toEqual({ x: 1, y: 2 }); expect(a.state().education.stage).toBe("move");
    expect(vi.mocked(useDirectionalKeyboard).mock.calls.at(-1)![0].enabled).toBe(true);
    expect(vectorExploreProgress(lesson)).toEqual({ value: 1, max: 5 });
  });
  it("cannot open the concept early or use a stale final Continue to skip it", () => {
    const a = activity();
    for (let i = 0; i < 2; i++) { expect(a.concept()).toBeUndefined(); a.solve(); }
    expect(a.concept()).toBeUndefined(); a.identify(); a.choose("forward");
    expect(a.concept()).toBeUndefined(); a.click("Check"); a.commitAnimation();
    expect(a.state().education.stage).toBe("explain"); expect(a.concept()).toBeUndefined();
    const proceed = nodes(a.tree(), "button").find(button => button.children === "Continue").onClick;
    proceed(); a.commitAnimation(); const saved = a.state(); proceed();
    expect(a.state()).toBe(saved); expect(a.concept()).toBeDefined();
    a.close(); expect(a.concept().canInteract()).toBe(false); a.concept().onReset(); expect(a.state()).toBe(saved);
    a.reopen(); expect(a.concept().canInteract()).toBe(true); expect(a.state()).toBe(saved);
  });
  it("passes a future usable next-activity action only through the concept continuation", () => {
    const next = vi.fn(), a = activity({ onContinue: next });
    a.solve(); a.solve(); a.solve(); expect(next).not.toHaveBeenCalled();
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
    a.choose("forward"); a.click("Check"); proceed(); expect(a.state().education.stage).toBe("explain");
    expect(a.state().education.challengeIndex).toBe(0);
    const next = nodes(a.tree(), "button").find(button => button.children === "Continue").onClick;
    next(); next(); check(); proceed(); expect(a.state().education.challengeIndex).toBe(1);
    expect(a.state().education.stage).toBe("move");
    expect(a.state().position).toEqual({ x: 3, y: 1 });
    a.tree(); a.tree(); expect(a.state().education.challengeIndex).toBe(1);
  });
  it("preserves a later successful step across workspace close/reopen without resetting its challenge", () => {
    const a = activity(); a.solve(); a.arrive();
    const saved = a.state(); expect(saved.education.challengeIndex).toBe(1);
    const proceed = nodes(a.tree(), "button").find(button => button.children === "Continue").onClick;
    a.close(); proceed(); a.click("Start over"); expect(a.state()).toBe(saved);
    a.reopen(); expect(a.state()).toBe(saved);
    a.click("Continue"); a.choose("forward"); a.click("Check");
    expect(a.state().education).toMatchObject({ challengeIndex: 1, stage: "explain", feedback: "correct" });
    a.click("Continue"); expect(a.state().education.challengeIndex).toBe(2);
  });
  it("keeps independent instances' help and instruction identifiers unique during server rendering", () => {
    const html = renderToStaticMarkup(<><DiscoverDisplacementActivity /><DiscoverDisplacementActivity /></>);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const match of html.matchAll(/aria-describedby="([^"]+)"/g)) for (const id of match[1].split(" ")) expect(ids).toContain(id);
  });
});
