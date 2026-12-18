import type { ExploreStep } from "../../../lib/activities/exploreLessonSpec";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useCallback, useEffect, useId, useRef, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import ExploreActionBar from "../../learning/ExploreActionBar";
import VectorArrow from "../../visualization/VectorArrow";
import DisplacementConceptFigure from "./DisplacementConceptFigure";
import PositionDisplacementFigure from "./PositionDisplacementFigure";
import FreeVectorConceptFigure from "./FreeVectorConceptFigure";
import { positionDisplacementScene } from "../../../lib/math/positionDisplacementScene";
import { displacementConceptScene, freeVectorConceptScene } from "../../../lib/activities/displacementConcept";
import ExploreConceptText from "./ExploreConceptText";
import DisplacementConceptExplanation, { DISPLACEMENT_DISCOVERY_DURATION_MS } from "./DisplacementConceptExplanation";
vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useEffect: vi.fn(actual.useEffect), useId: vi.fn(actual.useId), useCallback: vi.fn(actual.useCallback), useRef: vi.fn(actual.useRef) };
});
vi.mock("../../../hooks/useAnimationPlayback", async original => {
  const actual = await original<typeof import("../../../hooks/useAnimationPlayback")>();
  return { ...actual, useAnimationPlayback: vi.fn(actual.useAnimationPlayback) };
});
afterEach(() => { for (const hook of [useEffect, useId, useCallback, useRef, useAnimationPlayback]) vi.mocked(hook).mockReset(); vi.unstubAllGlobals(); });
function nodes(tree: ReactNode, type: unknown): any[] {
  if (Array.isArray(tree)) return tree.flatMap(item => nodes(item, type));
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  if (tree.type === type) return [tree.props];
  if (tree.type === ExploreActivityLayout) return nodes(ExploreActivityLayout(tree.props as Parameters<typeof ExploreActivityLayout>[0]), type);
  if (tree.type === ExploreConceptText) return nodes(ExploreConceptText(tree.props as Parameters<typeof ExploreConceptText>[0]), type);
  if (tree.type === PositionDisplacementFigure) return nodes(PositionDisplacementFigure(tree.props as Parameters<typeof PositionDisplacementFigure>[0]), type);
  if (tree.type === ExploreActionBar) return nodes(ExploreActionBar(tree.props as Parameters<typeof ExploreActionBar>[0]), type);
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type)];
}
// Controlled lifecycle/SSR contracts, not actual DOM, browser scheduling or AT.
function illustration({ reduced = false, hidden = false, mediaAvailable = true, configuration = undefined as Extract<ExploreStep, { type: "position-discovery" }> } = {}) {
  let position = 0, status: "paused" | "playing" | "completed" = "paused", active = true;
  let effect: () => void | (() => void) = () => {}, cleanup: void | (() => void);
  const documentEvents = new Set<() => void>(), motionEvents = new Set<() => void>(), mutations = new Set<() => void>();
  const motion = { matches: reduced, addEventListener: (_: string, fn: () => void) => motionEvents.add(fn), removeEventListener: (_: string, fn: () => void) => motionEvents.delete(fn) };
  const doc = { hidden, defaultView: mediaAvailable ? { matchMedia: () => motion, requestAnimationFrame: vi.fn(), cancelAnimationFrame: vi.fn() } : {}, addEventListener: (_: string, fn: () => void) => documentEvents.add(fn), removeEventListener: (_: string, fn: () => void) => documentEvents.delete(fn) };
  const dialog = { open: true };
  const node = { isConnected: true, ownerDocument: doc, parentElement: null, closest: (selector: string) => selector === "dialog" ? dialog : active ? null : {} };
  vi.stubGlobal("MutationObserver", class { callback: () => void; constructor(fn: () => void) { this.callback = fn; } observe() { mutations.add(this.callback); } disconnect() { mutations.delete(this.callback); } });
  const onContinue = vi.fn();
  const player = { containerRef: vi.fn(), play: vi.fn(() => { status = "playing"; }), pause: vi.fn(() => { status = "paused"; }),
    replay: vi.fn(), resume: vi.fn(), reset: vi.fn(), seek: vi.fn((u: number) => { position = u; status = u === 1 ? "completed" : "paused"; }) };
  vi.mocked(useAnimationPlayback).mockImplementation(() => ({ ...player, position, status }));
  vi.mocked(useId).mockReturnValue("concept-test"); vi.mocked(useCallback).mockImplementation(fn => fn);
  vi.mocked(useRef).mockReturnValue({ current: node });
  vi.mocked(useEffect).mockImplementation(fn => { effect = fn; });
  const tree = () => DisplacementConceptExplanation({ canInteract: () => active && !doc.hidden && dialog.open, onContinue, configuration });
  return { tree, player, onContinue, motion, doc, dialog, node, documentEvents, motionEvents, mutations,
    html: () => renderToStaticMarkup(tree()),
    frame(u: number) { position = u; status = "playing"; },
    close() { active = false; dialog.open = false; for (const fn of mutations) fn(); },
    reopen() { active = true; dialog.open = true; for (const fn of mutations) fn(); },
    commit() { tree(); cleanup = effect(); },
    unmount() { if (typeof cleanup === "function") cleanup(); },
    continue() { nodes(tree(), "button").find(b => b.children === "Continue").onClick(); },
  };
}
describe("Group A displacement discovery", () => {
  it("uses constant speed for point/arrow/components and preserves the independent reading hold",()=>{
    const unitMs=250,movementMs=250*Math.sqrt(13),holdStart=2*movementMs+5*unitMs;
    expect(DISPLACEMENT_DISCOVERY_DURATION_MS).toBeCloseTo(holdStart+1040,10);
    const a=illustration(),B={x:1,y:1};
    const frame=(ms:number)=>{a.frame(ms/DISPLACEMENT_DISCOVERY_DURATION_MS);return nodes(a.tree(),PositionDisplacementFigure)[0].scene;};
    for(const [fraction,x,y] of [[0.25,-1.25,2.5],[0.5,-0.5,2],[0.75,0.25,1.5]]){
      const point=frame(fraction*movementMs).point;expect(point.x).toBeCloseTo(x,12);expect(point.y).toBeCloseTo(y,12);
    }
    expect(frame(movementMs+1e-8)).toMatchObject({point:B,phase:'arrow'});
    expect(frame(1.5*movementMs).arrow.vector.x).toBeCloseTo(1.5,12);
    expect(frame(2*movementMs+1e-8).phase).toBe('horizontal');
    const horizontal=frame(2*movementMs+1.5*unitMs);expect(horizontal.construction.horizontal.end.x).toBeCloseTo(-0.5,12);
    const vertical=frame(2*movementMs+4*unitMs);expect(vertical.construction.vertical.end.y).toBeCloseTo(2,12);
    expect(frame(holdStart+1)).toMatchObject({point:B,showPair:true});
    expect(frame(DISPLACEMENT_DISCOVERY_DURATION_MS).point).toEqual(B);
  });
  it("preserves the earlier mathematical illustration for future curriculum reuse", () => {
    const html = renderToStaticMarkup(<DisplacementConceptFigure scene={displacementConceptScene(1)} />);
    expect(html).toContain('x1="296" y1="262" x2="160" y2="160"');
    expect(html).not.toContain('<button');
  });
  it("uses the approved concise introduction and conclusion around the unchanged figure and equation", () => {
    const a = illustration(), html = a.html();
    expect(html).toContain("A vector describes a displacement.");
    const paragraphs = nodes(a.tree(), "p").map(p => renderToStaticMarkup(<p>{p.children}</p>).replace(/<[^>]*>/g, ""));
    expect(paragraphs).toEqual([
      "Points describe positions. A displacement vector describes the change from one position to another.",
      "The vector describes a displacement of three units right and two units down. The first component represents horizontal change, and the second represents vertical change.",
    ]);
    expect(nodes(a.tree(), "h4")).toHaveLength(0);
    expect(html).not.toContain('explore-activity-hint');
    expect(html).not.toContain("One arrow, two changes");
    expect(nodes(a.tree(), "span").filter(p => p.className === "group-b-horizontal-value").map(p => p.children)).toEqual(["three units right", "horizontal change"]);
    expect(nodes(a.tree(), "span").filter(p => p.className === "group-b-vertical-value").map(p => p.children)).toEqual(["two units down", "vertical change"]);
    expect(html).toContain('\\overrightarrow{AB}=(3,-2)');
    expect(nodes(a.tree(), "svg")).toHaveLength(1);
    expect(nodes(a.tree(), "button").map(b => b.children)).toEqual(["Replay", "Continue"]);
    for (const text of ['aria-pressed', 'Start over', 'Play', 'type="range"', 'type="number"']) expect(html).not.toContain(text);
    expect(html).toContain('explore-action-bar'); expect(html).toContain('viewBox="0 0 456 456"');
  });
  it("renders three equal translated vectors at exact source coordinates without nested viewports", () => {
    const html = renderToStaticMarkup(<FreeVectorConceptFigure scene={freeVectorConceptScene(1)} />);
    expect(html.match(/<svg/g)).toHaveLength(1);
    for (const line of ['x1="58" y1="398" x2="228" y2="296"', 'x1="160" y1="262" x2="330" y2="160"', 'x1="228" y1="160" x2="398" y2="58"']) expect(html).toContain(line);
    expect(html).toContain('five units right and three units up');
    expect(html).not.toContain('cartesian-plane-axis-arrowhead');
  });
  it("starts automatically once and uses the existing playback adapter with the distance-based staged duration", () => {
    const a = illustration(); a.commit(); expect(a.player.play).toHaveBeenCalledOnce();
    expect(vi.mocked(useAnimationPlayback).mock.calls.at(-1)![0]).toEqual({ durationMs: DISPLACEMENT_DISCOVERY_DURATION_MS, maxFrameMs: 100 });
    a.frame(0); expect(nodes(a.tree(), VectorArrow)).toHaveLength(0);
    a.frame(0.4); expect(nodes(a.tree(), VectorArrow)).toHaveLength(1);
    a.frame(1); expect(nodes(a.tree(), VectorArrow)).toHaveLength(1);
    a.tree(); expect(a.player.play).toHaveBeenCalledOnce();
    expect(a.html()).toContain('role="status" aria-live="polite" aria-atomic="true"></div>'); // Empty: no frame announcements.
  });
  it("forwards the committed container ref and never starts server-side effects", () => {
    const a = illustration(); const ref = nodes(a.tree(), "div")[0].ref;
    ref(a.node); expect(a.player.containerRef).toHaveBeenCalledWith(a.node);
    expect(a.player.play).not.toHaveBeenCalled();
    ref(null); expect(a.player.containerRef).toHaveBeenCalledWith(null);
  });
  it("settles hidden/closed interruption to complete geometry without automatic resume", () => {
    const a = illustration(); a.commit(); a.frame(0.3); a.close();
    expect(a.player.pause).toHaveBeenCalled(); expect(a.player.seek).toHaveBeenCalledWith(1);
    expect(nodes(a.tree(), VectorArrow)).toHaveLength(1);
    a.continue(); expect(a.onContinue).not.toHaveBeenCalled();
    a.reopen(); expect(a.player.play).toHaveBeenCalledOnce(); a.continue(); expect(a.onContinue).toHaveBeenCalledOnce();
  });
  it("settles document hiding and does not resume when visibility returns", () => {
    const a = illustration(); a.commit(); a.frame(0.2); a.doc.hidden = true;
    for (const fn of a.documentEvents) fn(); expect(a.player.seek).toHaveBeenCalledWith(1);
    a.doc.hidden = false; for (const fn of a.documentEvents) fn(); expect(a.player.play).toHaveBeenCalledOnce();
  });
  it.each([{ reduced: true }, { hidden: true }, { mediaAvailable: false }])("uses a complete non-animated scene when blocked: %j", options => {
    const a = illustration(options); a.commit(); expect(a.player.play).not.toHaveBeenCalled(); expect(a.player.seek).toHaveBeenCalledWith(1);
    expect(nodes(a.tree(), VectorArrow)).toHaveLength(1);
  });
  it("handles dynamic reduced motion without replaying on preference removal", () => {
    const a = illustration(); a.commit(); a.frame(0.1); a.motion.matches = true;
    for (const fn of a.motionEvents) fn(); expect(a.player.seek).toHaveBeenCalledWith(1);
    a.motion.matches = false; for (const fn of a.motionEvents) fn(); expect(a.player.play).toHaveBeenCalledOnce();
  });
  it("cleans up listeners and rejects late callbacks during unmount/effect replay", () => {
    const a = illustration(); a.commit(); const late = [...a.mutations, ...a.documentEvents, ...a.motionEvents];
    a.unmount(); expect(a.mutations.size + a.documentEvents.size + a.motionEvents.size).toBe(0);
    a.player.seek.mockClear(); a.doc.hidden = true; for (const fn of late) fn(); expect(a.player.seek).not.toHaveBeenCalled();
    a.doc.hidden = false; a.commit(); expect(a.mutations.size).toBe(1); a.unmount(); expect(a.mutations.size).toBe(0);
  });
  it("renders exact v2.2 geometry and progressive AB/pair notation as HTML and MathML", () => {
    const A={x:-2,y:3},B={x:1,y:1};
    const early=renderToStaticMarkup(<PositionDisplacementFigure scene={positionDisplacementScene(A,B,0.3)} />);
    expect(early).not.toContain('katex-mathml');
    const directed=renderToStaticMarkup(<PositionDisplacementFigure scene={positionDisplacementScene(A,B,0.4)} />);
    expect(directed).toContain('\\overrightarrow{AB}');expect(directed).toContain('<math');
    const final=renderToStaticMarkup(<PositionDisplacementFigure scene={positionDisplacementScene(A,B,1)} />);
    expect(final).toContain('x1="160" y1="126" x2="262" y2="194"');
    expect(final).toContain('group-b-horizontal-value');expect(final).toContain('group-b-vertical-value');
    expect(final).toContain('>+3</text>');expect(final).toContain('>−2</text>');
    expect(final).toContain('\\overrightarrow{AB}=(3,-2)');expect(final).not.toContain('katex-error');
    expect(final).not.toContain('position-reverse-arrow');expect(final).not.toContain('marker-start');
  });
  it("replays only through the existing adapter and rejects hidden activation",()=>{
    const a=illustration();a.commit();a.frame(1);
    nodes(a.tree(),'button').find(b=>b.children==='Replay').onClick();expect(a.player.replay).toHaveBeenCalledOnce();
    a.close();nodes(a.tree(),'button').find(b=>b.children==='Replay').onClick();expect(a.player.replay).toHaveBeenCalledOnce();
  });
  it("has a reusable renderer without Explore controls and does not invent a direction for zero displacement", () => {
    const point = { x: 0, y: 0 };
    const html = renderToStaticMarkup(<PositionDisplacementFigure scene={positionDisplacementScene(point, point, 1)} />);
    expect(html).toContain('vector-arrow-point'); expect(html).not.toContain('vector-arrow-line');
    expect(html).not.toContain('<button'); expect(html).not.toContain('explore-action-bar');
  });
  it("retains adaptive point labels within the viewport throughout the concept stages", () => {
    const A = { x: 1, y: 1 }, B = { x: 5, y: 4 };
    for (const u of [0, 0.15, 0.3, 0.55, 0.7, 0.85, 1]) {
      const figure = PositionDisplacementFigure({ scene: positionDisplacementScene(A, B, u) });
      // Point labels are explicit shared-renderer props; text boxes include all labels.
      const collect = (node: any): any[] => Array.isArray(node) ? node.flatMap(collect) : isValidElement<any>(node)
        ? [...(node.props.labelPosition ? [node.props.labelPosition] : []), ...collect(node.props.children)] : [];
      const labels = collect(figure); expect(labels).toHaveLength(3);
      for (const p of labels) { expect(p.u).toBeGreaterThan(14); expect(p.u).toBeLessThan(442); expect(p.v).toBeGreaterThan(25); expect(p.v).toBeLessThan(447); }
    }
  });
  it("does not invent a continuation when no curriculum successor is supplied", () => {
    illustration(); const html = renderToStaticMarkup(<DisplacementConceptExplanation canInteract={() => true} />);
    expect(html).not.toContain('explore-action-bar'); expect(html).not.toContain('Lesson complete');
  });
});

it.each([{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 0, y: -2 }, { x: -1, y: 2 }])("derives configured concept timing and handles zero phases safely for %j", vector => {
  const configuration = { type: "position-discovery", start: { x: 0, y: 0 }, target: vector, question: "Configured discovery" } as Extract<ExploreStep, { type: "position-discovery" }>;
  const a = illustration({ configuration }); a.tree();
  const duration = 500 * Math.hypot(vector.x, vector.y) + 250 * (Math.abs(vector.x) + Math.abs(vector.y)) + 1040;
  expect(vi.mocked(useAnimationPlayback).mock.calls.at(-1)![0].durationMs).toBeCloseTo(duration, 10);
  for (const u of [0, 0.25, 0.5, 0.75, 1]) {
    a.frame(u);
    const scene = nodes(a.tree(), PositionDisplacementFigure)[0].scene;
    expect(Number.isFinite(scene.point.x) && Number.isFinite(scene.point.y)).toBe(true);
    expect(scene.vector).toEqual(vector);
  }
  expect(nodes(a.tree(), PositionDisplacementFigure)[0].scene.point).toEqual(vector);
});
