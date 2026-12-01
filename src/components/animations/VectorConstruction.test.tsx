import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useEffect, useId, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useAnimationPlayback, type AnimationPlayback } from "../../hooks/useAnimationPlayback";
import { createPlaybackState, playbackReducer, type PlaybackAction } from "../../lib/animation/playback";
import { vectorConstructionScene } from "../../lib/math/vectorConstruction";
import VectorConstruction from "./VectorConstruction";

vi.mock("react", async (original) => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useId: vi.fn(actual.useId), useEffect: vi.fn(actual.useEffect) };
});
vi.mock("../../hooks/useAnimationPlayback", async (original) => {
  const actual = await original<typeof import("../../hooks/useAnimationPlayback")>();
  return { ...actual, useAnimationPlayback: vi.fn(actual.useAnimationPlayback) };
});
vi.mock("../../lib/math/vectorConstruction", async (original) => {
  const actual = await original<typeof import("../../lib/math/vectorConstruction")>();
  return { ...actual, vectorConstructionScene: vi.fn(actual.vectorConstructionScene) };
});
afterEach(() => {
  vi.mocked(useId).mockReset();
  vi.mocked(useEffect).mockReset();
  vi.mocked(useAnimationPlayback).mockReset();
  vi.mocked(vectorConstructionScene).mockReset();
});

const config = { durationMs: 4500, maxFrameMs: 100 };
interface ElementProps {
  children?: ReactNode; type?: string; value?: number; disabled?: boolean;
  onClick?: () => void; onChange?: (event: { target: { value: string } }) => void;
  ref?: (node: HTMLElement | null) => void;
}
function elements(node: ReactNode, type: string): ElementProps[] {
  if (Array.isArray(node)) return node.flatMap((child) => elements(child, type));
  if (!isValidElement<ElementProps>(node)) return [];
  return [...(node.type === type ? [node.props] : []), ...elements(node.props.children, type)];
}

// Component wiring boundary: real scene and reducer, mocked playback hook. This
// does not establish hydration, RAF timing, native slider behavior or real reduced
// motion. The adapter's controlled-browser suite tests those lifecycle contracts.
function experiment(reducedMotion = false, vector = { x: 3, y: 2 }) {
  let state = createPlaybackState();
  const containerRef = vi.fn();
  const send = (action: PlaybackAction) => { state = playbackReducer(state, action, config); };
  const controls = {
    containerRef,
    play: vi.fn(() => { if (!reducedMotion) send({ type: "play" }); }),
    pause: vi.fn(() => send({ type: "pause" })),
    resume: vi.fn(() => { if (!reducedMotion) send({ type: "resume" }); }),
    reset: vi.fn(() => send({ type: "reset" })),
    replay: vi.fn(() => send({ type: reducedMotion ? "reset" : "replay" })),
    seek: vi.fn((position: number) => send({ type: "seek", position })),
  };
  vi.mocked(useId).mockReturnValue("construction-test");
  vi.mocked(useEffect).mockImplementation(() => {});
  vi.mocked(useAnimationPlayback).mockImplementation(() => ({ ...state, ...controls }));
  function tree() { return VectorConstruction({ vector }); }
  function button(label: string) { return elements(tree(), "button").find((item) => item.children === label)!; }
  return { tree, controls, button,
    html: () => renderToStaticMarkup(tree()),
    click(label: string) { const b = button(label); if (!b.disabled) b.onClick!(); },
    seek(position: number) { elements(tree(), "input")[0].onChange!({ target: { value: String(position) } }); },
    advance(elapsedMs: number) { send({ type: "advance", elapsedMs }); },
    state: () => state,
  };
}

function snapshot(position: number) {
  const e = experiment(); e.seek(position); return e.html();
}

describe("Composed VectorConstruction", () => {
  it("uses the authoritative scene, legacy timing configuration and container ref", () => {
    const e = experiment();
    const tree = e.tree();
    expect(useAnimationPlayback).toHaveBeenCalledWith(config);
    expect(vectorConstructionScene).toHaveBeenCalledWith({ x: 3, y: 2 }, 0);
    expect(tree.props.ref).toBe(e.controls.containerRef);
    const root = {} as HTMLElement; tree.props.ref(root);
    expect(e.controls.containerRef).toHaveBeenCalledWith(root);
    e.seek(0.5); e.tree();
    expect(vectorConstructionScene).toHaveBeenLastCalledWith({ x: 3, y: 2 }, 1.5);
  });

  it.each([
    [0, 1, 110, 200, "Initial"],
    [1 / 3, 2, 200, 200, "Horizontal component"],
    [2 / 3, 3, 200, 140, "Vertical component"],
    [1, 4, 200, 140, "Resultant"],
  ])("renders normalized boundary %s with the original stage semantics", (position, stage, x, y, title) => {
    const html = snapshot(position as number);
    expect(html).toContain(`Step ${stage} of 4`);
    expect(html).toContain(`<h4 class="vc-stage">${title}</h4>`);
    expect(html).toContain(`class="point-marker-dot" cx="${x}" cy="${y}" r="4.5"`);
    expect(html).toContain('class="cartesian-plane"');
    expect(html).toContain('viewBox="0 0 340 280" preserveAspectRatio="xMidYMid meet"');
    expect((html.match(/<svg/g) ?? [])).toHaveLength(1);
    expect((html.match(/class="vector-arrow-line"/g) ?? [])).toHaveLength(position === 1 ? 1 : 0);
  });

  it.each([[1 / 6, 155, 200], [0.5, 200, 170], [5 / 6, 200, 140]])(
    "renders the component path at intermediate position %s", (position, x, y) => {
      const html = snapshot(position);
      expect(html).toContain(`class="point-marker-dot" cx="${x}" cy="${y}"`);
      if (position === 5 / 6) expect(html).toContain('x1="110" y1="200" x2="155" y2="170"');
    }
  );

  it("omits unrevealed zero-length segments and never invents initial arrowheads or duplicate points", () => {
    const html = snapshot(0);
    expect(html).not.toContain('class="vc-horizontal-line"');
    expect(html).not.toContain('class="vc-vertical-line"');
    expect(html).not.toContain('<marker');
    expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(1);
    const horizontal = snapshot(1 / 3);
    expect(horizontal).toContain('class="vc-horizontal-line"');
    expect(horizontal).not.toContain('class="vc-vertical-line"');
    expect(horizontal).not.toContain('<marker');
    expect(snapshot(2 / 3)).not.toContain('<marker');
  });

  it("gracefully renders a degenerate scene without duplicate zero-vector points", () => {
    const e = experiment(false, { x: 0, y: 0 }); e.seek(1);
    const html = e.html();
    expect(html).not.toContain('class="vc-horizontal-line"');
    expect(html).not.toContain('class="vc-vertical-line"');
    expect(html).not.toContain('<marker');
    expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(1);
  });

  it("preserves component labels and final mathematical resultant geometry", () => {
    const html = snapshot(1);
    expect(html).toContain('x1="110" y1="200" x2="200" y2="140"');
    expect(html).toContain('>+3</text>'); expect(html).toContain('>+2</text>');
    expect(html).toContain('>(3, 2)</text>');
    expect(html).toContain('Vector v equals (3, 2)');
  });

  it("wires Play, Pause, Replay and Reset through the playback adapter", () => {
    const e = experiment();
    e.click("Play"); expect(e.controls.play).toHaveBeenCalledOnce();
    expect(e.state().status).toBe("playing");
    e.advance(100); e.click("Pause");
    expect(e.controls.pause).toHaveBeenCalledOnce(); expect(e.state().status).toBe("paused");
    e.seek(1); e.click("Replay");
    expect(e.controls.replay).toHaveBeenCalledOnce(); expect(e.state()).toEqual({ position: 0, status: "playing" });
    e.advance(100); e.click("Reset");
    expect(e.controls.reset).toHaveBeenCalledOnce(); expect(e.state()).toEqual(createPlaybackState());
  });

  it("supports manual stage navigation, continuous seeking and boundary disabling", () => {
    const e = experiment();
    expect(e.button("← Previous").disabled).toBe(true);
    for (const p of [1 / 3, 2 / 3, 1]) {
      e.click("Next step →"); expect(e.state().position).toBe(p);
    }
    expect(e.button("Next step →").disabled).toBe(true);
    e.click("← Previous"); expect(e.state().position).toBe(2 / 3);
    e.seek(0.5); expect(e.state()).toEqual({ position: 0.5, status: "paused" });
    e.click("← Previous"); expect(e.state().position).toBe(1 / 3);
    e.seek(0.5); e.click("Next step →"); expect(e.state().position).toBe(2 / 3);
  });

  it("retains manual controls when the adapter suppresses playback for reduced motion", () => {
    const e = experiment(true);
    e.click("Play"); expect(e.state().status).toBe("paused");
    e.click("Next step →"); expect(e.state().position).toBe(1 / 3);
    e.seek(0.5); expect(e.state().position).toBe(0.5);
    e.seek(1); e.click("Replay"); expect(e.state()).toEqual(createPlaybackState());
    e.click("Next step →"); e.click("Reset"); expect(e.state().position).toBe(0);
    expect(e.html()).toContain('With reduced motion enabled, use these manual controls.');
  });

  it("uses labeled native controls without frame-by-frame live announcements", () => {
    const html = snapshot(0.5);
    expect(html).toContain('type="range" min="0" max="1" step="any"');
    expect(html).toContain('Construction timeline');
    expect(html).toContain('aria-valuetext="Step 3 of 4: Vertical component"');
    expect(html).not.toContain('aria-live'); expect(html).not.toContain('role="status"');
  });

  it("renders supplied signed parameters without carrying a fixed lesson example", () => {
    const e = experiment(false, { x: -2, y: -1 }); e.seek(1);
    expect(e.html()).toContain('Vector v equals (-2, -1)');
    expect(e.html()).toContain('>(-2, -1)</text>');
    expect(e.html()).toContain('>-2</text>'); expect(e.html()).toContain('>-1</text>');
    expect(e.html()).not.toContain('Move three units');
    expect(vectorConstructionScene).toHaveBeenLastCalledWith({ x: -2, y: -1 }, 3);
  });

  it("pauses on parameter changes while preserving the normalized timeline", () => {
    const e = experiment(); e.seek(0.5); e.click("Play");
    let effect: (() => void | (() => void)) | undefined;
    vi.mocked(useEffect).mockImplementation(callback => { effect = callback; });
    e.tree(); effect!();
    expect(e.controls.pause).toHaveBeenCalled();
    expect(e.state()).toEqual({ position: 0.5, status: "paused" });
  });

  it("server-renders the real adapter paused and gives instances unique control IDs", () => {
    const html = renderToStaticMarkup(<><VectorConstruction vector={{ x: 3, y: 2 }} /><VectorConstruction vector={{ x: 3, y: 2 }} /></>);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(html).toContain('>Play</button>'); expect(html).toContain('value="0"');
  });
});
