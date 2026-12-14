import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useCallback, useEffect, useId, useLayoutEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import {
  createDisplacementPrediction, displacementPredictionReducer,
  type PredictionAction, type PredictionArrowId,
} from "../../../lib/activities/displacementPrediction";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import ExploreActionBar from "../../learning/ExploreActionBar";
import ExploreArrowPreview from "../../learning/ExploreArrowPreview";
import { ExploreResetButton, ExploreChoiceTile } from "../../learning/ExploreInputs";
import VectorArrow from "../../visualization/VectorArrow";
import PointMarker from "../../visualization/PointMarker";
import CartesianPlane from "../../visualization/CartesianPlane";
import { mathToSvg } from "../../../lib/math/coordinates";
import { displacementLabelPlacement } from "./displacementLabelPlacement";
import DiscoverDisplacementActivity from "./DiscoverDisplacementActivity";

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
afterEach(() => {
  for (const hook of [useCallback, useId, useReducer, useRef, useEffect, useLayoutEffect, useMemo, useAnimationPlayback, displacementLabelPlacement]) vi.mocked(hook).mockReset();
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
  let state = createDisplacementPrediction(props.direction), hidden = false, open = true, id = 0;
  let effects: (() => void | (() => void))[] = [];
  let effectDeps: (readonly unknown[] | undefined)[] = [], animationDeps: readonly unknown[] | undefined;
  let animationCleanup: void | (() => void), position = 0;
  let memoDeps: readonly unknown[] | undefined, memoValue: unknown;
  const visibility = new Set<() => void>();
  const playback = { containerRef: vi.fn(), play: vi.fn(), pause: vi.fn(), reset: vi.fn(() => { position = 0; }),
    seek: vi.fn((value: number) => { position = value; }), resume: vi.fn(), replay: vi.fn() };
  const choice = { focus: vi.fn() }, primary = { focus: vi.fn() }, heading = { focus: vi.fn() };
  const root = { isConnected: true, ownerDocument: { hidden: false,
      addEventListener: (_: string, callback: () => void) => visibility.add(callback),
      removeEventListener: (_: string, callback: () => void) => visibility.delete(callback) }, parentElement: { parentElement: null },
    closest: (selector: string) => selector === "dialog" ? { open, querySelector: () => heading } : hidden ? {} : null,
    querySelector: (selector: string) => selector === "[data-arrow-choice]" ? choice
      : state.stage === "animating" ? null : primary };
  const refs = [{ current: root }, { current: { stage: "predict", run: 0 } }, { current: null }];
  vi.mocked(useCallback).mockImplementation(callback => callback);
  vi.mocked(useMemo).mockImplementation((factory, deps) => {
    if (!memoDeps || !deps.every((value, i) => Object.is(value, memoDeps![i]))) { memoValue = factory(); memoDeps = deps; }
    return memoValue;
  });
  vi.mocked(useAnimationPlayback).mockImplementation(() => ({ ...playback, position, status: position === 1 ? "completed" : "paused" }));
  function tree() {
    let index = 0;
    const layout: (() => unknown)[] = [];
    effects = []; effectDeps = [];
    vi.mocked(useId).mockImplementation(() => `discover-test-${id++}`);
    vi.mocked(useReducer).mockImplementation((() => [state, (action: PredictionAction) => { state = displacementPredictionReducer(state, action); }]) as typeof useReducer);
    vi.mocked(useRef).mockImplementation((() => refs[index++]) as typeof useRef);
    vi.mocked(useEffect).mockImplementation((effect, deps) => { effects.push(effect); effectDeps.push(deps); });
    vi.mocked(useLayoutEffect).mockImplementation(effect => { layout.push(effect); });
    const result = DiscoverDisplacementActivity(props);
    for (const effect of layout) effect();
    return result;
  }
  return { tree, root, choice, primary, heading, playback, visibility, state: () => state,
    html: () => renderToStaticMarkup(tree()),
    click(label: string) {
      const button = nodes(tree(), "button").find(button => button["aria-label"] === label || button.children === label);
      if (!button.disabled) button.onClick();
    },
    choose(arrowId: PredictionArrowId) { nodes(tree(), "button").find(button => button["data-arrow-choice"] === arrowId).onClick(); },
    report() { tree(); effects[0](); },
    visibilityEffect() { tree(); return effects[1]; },
    completionEffect() { tree(); return effects[3]; },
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
  return nodes(a.tree(), "svg")[0];
}
function feedbackArrow(a: ReturnType<typeof activity>) {
  return nodes(field(a).children, VectorArrow).find(arrow => arrow.color !== "inherit");
}

describe("Group A arrow prediction presentation", () => {
  it("server-renders the approved question, plane and three choices without a revealed answer", () => {
    const html = renderToStaticMarkup(<DiscoverDisplacementActivity />);
    expect(html).toContain("Which arrow represents the change from A to B?");
    expect(html).toContain('viewBox="0 0 456 456"'); expect(html).toContain('cartesian-plane-axis-arrowhead');
    expect(html.match(/data-arrow-choice=/g)).toHaveLength(3);
    for (const label of [">A</text>", ">B</text>", ">O</text>", ">x</text>", ">y</text>"]) expect(html).toContain(label);
    expect(html).toContain('aria-label="Arrow 3: O to B"'); expect(html).toContain('data-status="none"');
    expect(feedbackArrow(activity())).toBeUndefined();
  });
  it("uses native named choice buttons, disabled empty Check, accessible reset and one selection", () => {
    const a = activity(); const check = nodes(a.tree(), "button").find(b => b.children === "Check"); expect(check.disabled).toBe(true);
    a.choose("origin"); const choices = nodes(a.tree(), "button").filter(b => b["data-arrow-choice"]);
    expect(choices.map(b => b.type)).toEqual(["button", "button", "button"]);
    expect(choices.filter(b => b["aria-pressed"])).toHaveLength(1);
    expect(a.state().submission).toBeNull(); expect(a.html()).not.toContain('data-status="incorrect"');
  });
  it.each(["outward", "return"] as const)("shares a tightly framed, equally scaled set of %s previews", direction => {
    const a = activity({ direction });
    const previews = nodes(a.tree(), ExploreArrowPreview);
    expect(previews).toHaveLength(3);
    expect(previews.map(p => p.viewBox)).toEqual(["208 72 210 176", "208 72 210 176", "208 72 210 176"]);
    expect(previews.every(p => p.coordinates === previews[0].coordinates)).toBe(true);
    expect(previews.map(p => [p.start, p.end])).toEqual([
      [{ x: 1, y: 1 }, { x: 5, y: 4 }], [{ x: 5, y: 4 }, { x: 1, y: 1 }], [{ x: 0, y: 0 }, { x: 5, y: 4 }],
    ]);
    expect(previews.every(p => p.points === previews[0].points)).toBe(true);
    for (const preview of previews) {
      expect(preview.points).toEqual([
        { id: "initial", role: "initial", position: direction === "return" ? { x: 5, y: 4 } : { x: 1, y: 1 }, className: "discover-initial", color: "inherit" },
        { id: "destination", role: "destination", position: direction === "return" ? { x: 1, y: 1 } : { x: 5, y: 4 }, className: "discover-destination", color: "horizontal" },
        { id: "origin", role: "origin", position: { x: 0, y: 0 }, className: "discover-initial", color: "inherit", radius: 6 },
      ]);
    }
    const lengths = previews.map(p => Math.hypot(p.end.x - p.start.x, p.end.y - p.start.y));
    expect(lengths).toEqual([5, 5, Math.sqrt(41)]);
    const html = a.html();
    for (const caption of ["A → B", "B → A", "O → B"]) expect(html).toContain(`<span>${caption}</span>`);
  });
  it.each(["outward", "return"] as const)("enables %s Check for any selected arrow and disables it again on reset", direction => {
    const a = activity({ direction });
    const check = () => nodes(a.tree(), "button").find(button => button.children === "Check");
    expect(check().disabled).toBe(true); a.click("Check"); expect(a.state().submission).toBeNull();
    for (const id of ["forward", "reverse", "origin"] as const) {
      a.choose(id); expect(check().disabled).toBe(false);
      expect(a.state().submission).toBeNull(); expect(a.state().stage).toBe("predict");
    }
    a.click("Start over"); expect(check().disabled).toBe(true);
  });
  it.each([
    ["outward", "forward", { x: 1, y: 1 }, { x: 4, y: 3 }, true],
    ["outward", "reverse", { x: 5, y: 4 }, { x: -4, y: -3 }, false],
    ["outward", "origin", { x: 0, y: 0 }, { x: 5, y: 4 }, false],
    ["return", "forward", { x: 1, y: 1 }, { x: 4, y: 3 }, false],
    ["return", "reverse", { x: 5, y: 4 }, { x: -4, y: -3 }, true],
    ["return", "origin", { x: 0, y: 0 }, { x: 5, y: 4 }, false],
  ] as const)("animates actual %s / %s after Check and delays evaluation", (direction, id, start, vector, correct) => {
    motionEnvironment(); const onCompletionChange = vi.fn(), a = activity({ direction, onCompletionChange, onContinue: vi.fn() });
    a.choose(id); expect(feedbackArrow(a)).toBeUndefined(); a.click("Check"); a.commitAnimation();
    expect(a.playback.play).toHaveBeenCalledOnce(); expect(a.state().stage).toBe("animating");
    const submitted = a.state().submission;
    expect(nodes(a.tree(), "button").find(b => b.children === "Check").disabled).toBe(true);
    a.click("Check"); expect(a.state().submission).toBe(submitted);
    a.frame(0.5); a.commitAnimation();
    expect(feedbackArrow(a)).toMatchObject({ start, vector: { x: vector.x / 2, y: vector.y / 2 } });
    expect(a.html()).not.toContain('data-status="correct"'); expect(a.html()).not.toContain('data-status="incorrect"');
    expect(nodes(a.tree(), "button").filter(b => b["data-arrow-choice"]).every(b => b.disabled)).toBe(true);
    a.frame(1); a.commitAnimation(); a.report();
    expect(onCompletionChange).toHaveBeenLastCalledWith(correct);
    expect(feedbackArrow(a)).toMatchObject({ start, vector });
    expect(a.html()).toContain(`data-status="${correct ? "correct" : "incorrect"}"`);
    expect(a.html()).toContain(correct ? '>Continue</button>' : '>Try again</button>');
    expect(vi.mocked(useAnimationPlayback).mock.calls.at(-1)![0]).toEqual({ durationMs: 700, maxFrameMs: 100 });
  });
  it("retains wrong geometry until retry, selection on retry, and clears feedback before a fresh submission", () => {
    motionEnvironment(); const a = activity(); a.choose("origin"); a.click("Check"); a.commitAnimation(); a.frame(1); a.commitAnimation();
    expect(feedbackArrow(a)).toMatchObject({ start: { x: 0, y: 0 }, vector: { x: 5, y: 4 } });
    expect(a.html()).toContain("different displacement"); a.click("Try again");
    expect(a.state().selection).toBe("origin"); expect(feedbackArrow(a)).toBeUndefined();
    expect(nodes(a.tree(), "button").find(b => b.children === "Check").disabled).toBe(false);
    expect(a.html()).not.toContain("different displacement"); a.choose("forward"); a.click("Check");
    expect(a.state().submission!.id).toBe(2);
  });
  it("reset during animation rejects stale finish/Check callbacks and clears the scene", () => {
    motionEnvironment(); const a = activity(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    const finish = a.completionEffect(); a.frame(1); const late = a.completionEffect();
    a.click("Start over"); late(); finish();
    expect(a.state()).toMatchObject({ run: 1, stage: "predict", selection: null, submission: null });
    expect(feedbackArrow(a)).toBeUndefined();
  });
  it("ignores hidden/background choice/reset/Continue actions and retains state across close/reopen", () => {
    const next = vi.fn(), a = activity({ onContinue: next }); a.choose("forward"); const before = a.state();
    a.close(); a.choose("reverse"); a.click("Start over"); expect(a.state()).toBe(before);
    a.reopen(); expect(a.state()).toBe(before); a.root.ownerDocument.hidden = true;
    a.click("Check"); expect(a.state()).toBe(before); expect(next).not.toHaveBeenCalled();
  });
  it("settles both correct and wrong reduced-motion submissions to their own complete scenes", () => {
    motionEnvironment(true); const a = activity(); a.choose("reverse"); a.click("Check"); a.commitAnimation();
    expect(a.playback.play).not.toHaveBeenCalled(); expect(a.playback.seek).toHaveBeenCalledWith(1);
    expect(a.state().stage).toBe("evaluated"); expect(feedbackArrow(a).vector).toEqual({ x: -4, y: -3 });
  });
  it("settles to a static result when motion/frame APIs are unavailable", () => {
    const a = activity(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    expect(a.playback.play).not.toHaveBeenCalled(); expect(a.playback.seek).toHaveBeenCalledWith(1);
    expect(a.state().stage).toBe("evaluated");
  });
  it("handles dynamic reduced motion and disposes media listeners/late callbacks", () => {
    const env = motionEnvironment(), a = activity(); a.choose("forward"); a.click("Check"); a.commitAnimation();
    env.set(true); a.commitAnimation(); expect(a.state().stage).toBe("evaluated");
    const late = [...env.changes]; a.unmountAnimation(); expect(env.changes.size).toBe(0);
    a.playback.seek.mockClear(); for (const fn of late) fn(); expect(a.playback.seek).not.toHaveBeenCalled();
  });
  it("settles visibility interruption without replay, and cleans observer/document listeners", () => {
    motionEnvironment(); const a = activity(); a.choose("origin"); a.click("Check"); a.commitAnimation();
    let notify = () => {}; const disconnect = vi.fn();
    vi.stubGlobal("MutationObserver", class { constructor(fn: () => void) { notify = fn; } observe() {} disconnect = disconnect; });
    const cleanup = a.visibilityEffect()!(); a.close(); notify(); a.commitAnimation();
    expect(a.playback.seek).toHaveBeenCalledWith(1); expect(a.state().stage).toBe("evaluated");
    a.reopen(); a.commitAnimation(); expect(a.playback.play).toHaveBeenCalledOnce();
    if (typeof cleanup === "function") cleanup(); expect(disconnect).toHaveBeenCalled(); expect(a.visibility.size).toBe(0);
  });
  it("effect replay settles instead of duplicating playback and ignores late completion after reset", () => {
    motionEnvironment(); const a = activity(); a.choose("forward"); a.click("Check"); a.commitAnimation(); a.reconnectAnimation();
    expect(a.playback.play).toHaveBeenCalledOnce(); expect(a.playback.seek).toHaveBeenCalledWith(1);
    a.commitAnimation(); expect(a.state().stage).toBe("evaluated");
  });
  it("reserves the complete submitted geometry for stable adaptive labels", () => {
    motionEnvironment(); const a = activity(); a.choose("origin"); a.click("Check"); a.commitAnimation();
    vi.mocked(displacementLabelPlacement).mockClear(); a.frame(0.2); a.frame(0.8);
    expect(displacementLabelPlacement).not.toHaveBeenCalled();
    const plane = nodes(field(a).children, CartesianPlane)[0];
    expect(plane.coordinates).toEqual({ originX: 228, originY: 228, scale: 34 });
    expect(mathToSvg({ x: 5, y: 4 }, plane.coordinates)).toEqual({ u: 398, v: 92 });
    for (const marker of nodes(field(a).children, PointMarker).filter(p => p.label)) {
      expect(marker.labelPosition.u).toBeGreaterThan(4); expect(marker.labelPosition.u).toBeLessThan(452);
      expect(marker.labelPosition.v).toBeGreaterThan(4); expect(marker.labelPosition.v).toBeLessThan(452);
    }
  });
});
