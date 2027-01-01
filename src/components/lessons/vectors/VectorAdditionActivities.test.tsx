import { describe, expect, it, vi, afterEach } from "vitest";
import { useMemo, useEffect, useState, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ordinary from "../../../dev/fixtures/vector-addition-ordinary.json";
import cancellation from "../../../dev/fixtures/vector-addition-cancellation.json";
import { validateExploreLesson } from "../../../lib/activities/validateExploreLesson";
import { vectorAdditionScene } from "../../../lib/math/vectorAdditionScene";
import { additionDiscoveryFrame, additionDiscoveryTimeline } from "../../../lib/animation/vectorAdditionPlayback";
import { createVectorExploreState, vectorExploreReducer } from "../../../lib/activities/vectorExploreSequence";
import { useExploreReveal } from "../../../hooks/useExploreReveal";
import StructuredExploreLesson, { StructuredExploreActivity } from "./StructuredExploreLesson";
import { VectorAdditionPrediction, VectorAdditionDiscovery } from "./VectorAdditionActivities";
import VectorAdditionFigure, { AdditionEquation } from "./VectorAdditionFigure";
import type { AdditionPredictionStep } from "../../../lib/activities/exploreLessonSpec";
import * as labelPlacement from "../../../lib/visualization/labelPlacement";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useMemo: vi.fn(actual.useMemo), useEffect: vi.fn(actual.useEffect), useState: vi.fn(actual.useState) };
});
vi.mock("../../../hooks/useExploreReveal", async original => ({ ...await original<typeof import("../../../hooks/useExploreReveal")>(), useExploreReveal: vi.fn() }));
afterEach(() => { vi.restoreAllMocks(); for (const hook of [useMemo, useEffect, useState, useExploreReveal]) vi.mocked(hook).mockReset(); });
function validated(document = cancellation) {
  const result = validateExploreLesson(document); if (!result.valid) throw Error(JSON.stringify(result.issues)); return result;
}
async function realHooks() {
  const actual = await vi.importActual<typeof import("react")>("react");
    vi.mocked(useMemo).mockImplementation(actual.useMemo); vi.mocked(useEffect).mockImplementation(actual.useEffect); vi.mocked(useState).mockImplementation(actual.useState);
  const reveal = await vi.importActual<typeof import("../../../hooks/useExploreReveal")>("../../../hooks/useExploreReveal");
  vi.mocked(useExploreReveal).mockImplementation(reveal.useExploreReveal);
}
function ordinaryScene() { return vectorAdditionScene(validated(ordinary).lesson.steps[0] as AdditionPredictionStep); }

describe("Addition rendering and progression", () => {
  it("maps the two new families to stable components with validated configuration", () => {
    vi.mocked(useMemo).mockImplementation(factory => factory());
    const lesson = validated().lesson;
    const map = (i: number) => StructuredExploreActivity({ lesson, step: lesson.steps[i], onCompletionChange: vi.fn() });
    expect(map(0).type).toBe(VectorAdditionPrediction); expect(map(2).type).toBe(VectorAdditionDiscovery);
    expect(map(0).type).toBe(map(0).type); expect(map(0).props.step).toBe(lesson.steps[0]);
    expect(map(2).props.previousSteps).toEqual(lesson.steps.slice(0, 2));
  });
  it("blocks invalid mathematics before mounting addition and does not publish unresolved label warnings", async () => {
    await realHooks();
    const invalid: any = structuredClone(ordinary); invalid.steps[0].addends[0].x = 4;
    expect(renderToStaticMarkup(<StructuredExploreLesson specification={invalid} />)).toContain("specification is invalid");
    const html = renderToStaticMarkup(<StructuredExploreLesson specification={ordinary} developmentPreview />);
    expect(html).toContain('data-addend="u"'); expect(html).toContain('data-addend="v"');
    expect(html).toContain('value="0" max="2"'); expect(html).toContain('>Check</button>');
    expect(html).not.toContain('type="range"');
  });
  it("reports solver fallbacks as warnings and admits them only to the development preview", async () => {
    await realHooks();
    const place = labelPlacement.placePointLabels;
    vi.spyOn(labelPlacement, "placePointLabels").mockImplementation((requests, options) => place(requests, options).map(label => ({ ...label, fallback: true })));
    expect(validated(ordinary).warnings.length).toBeGreaterThan(0);
    const blocked = renderToStaticMarkup(<StructuredExploreLesson specification={ordinary} />);
    expect(blocked).toContain("visual-readiness clearance"); expect(blocked).not.toContain('data-addend="u"');
    expect(renderToStaticMarkup(<StructuredExploreLesson specification={ordinary} developmentPreview />)).toContain('data-addend="u"');
  });
  it("shows exact reference geometry and keeps the learner stationary during a changing preview", async () => {
    await realHooks();
    const scene = ordinaryScene();
    const html = renderToStaticMarkup(<VectorAdditionFigure scene={scene} prediction={{x:6,y:-3}} preview={{from:{x:0,y:0},to:{x:6,y:-3},vector:{x:1,y:-0.5}}} />);
    expect(html).toContain("learner point stays at A until Check"); expect(html).toContain("P (6, -3)");
    expect(html).toContain('cx="228" cy="228" r="7"');
    expect(html).toContain('x2="253.5" y2="240.75"'); // Displayed (1,-0.5), not selected (6,-3).
    expect(html).toContain('var(--math-teal)'); expect(html).toContain('var(--math-violet)');
    expect(html).not.toContain('data-status="correct"'); expect(html).not.toContain('data-status="incorrect"');
  });
  it("animates the actual wrong submission endpoint without replacing it by the target", async () => {
    await realHooks(); const scene = ordinaryScene();
    const html = renderToStaticMarkup(<VectorAdditionFigure scene={scene} prediction={{x:6,y:-3}} submitted position={0.5} />);
    expect(html).toContain('cx="304.5" cy="266.25" r="7"'); // Halfway to (6,-3).
    expect(html).toContain("Submitted displacement (6, -3) ends at P (6, -3)");
    expect(html).toContain('x2="381" y2="304.5"');
  });
  it("retains addend identities in reversed order and renders a zero resultant without an arrowhead", async () => {
    await realHooks(); const scene = ordinaryScene(), timeline = additionDiscoveryTimeline(scene);
    const reversed = { ...additionDiscoveryFrame(timeline, 1), order: "vu" as const };
    const html = renderToStaticMarkup(<VectorAdditionFigure scene={scene} frame={reversed} />);
    expect(html).toMatch(/data-addend="v"[\s\S]*var\(--math-violet\)/);
    expect(html).toMatch(/data-addend="u"[\s\S]*var\(--math-teal\)/);
    const zero = vectorAdditionScene(validated().lesson.steps[1] as AdditionPredictionStep);
    const frame = additionDiscoveryFrame(additionDiscoveryTimeline(zero), 1);
    const cancellationHtml = renderToStaticMarkup(<VectorAdditionFigure scene={zero} frame={frame} />);
    expect(cancellationHtml.match(/class="vector-arrow-head"/g)).toHaveLength(2); // Only nonzero addends.
    expect(cancellationHtml).toContain('data-resolution="zero"'); expect(cancellationHtml).toContain("A/C/O");
  });
  it("renders trusted numerical equations with MathML and no arbitrary lesson markup", async () => {
    await realHooks();
    const scene = ordinaryScene(); const html = renderToStaticMarkup(<AdditionEquation scene={scene} />);
    expect(html).toContain("katex-mathml"); expect(html).toContain("addition-u-value"); expect(html).toContain("addition-v-value");
    expect(html).not.toContain("katex-error");
  });
  it.each([ordinary, cancellation])("completes fixture $id only after every explicit Continue", document => {
    const lesson = validated(document).lesson; let state = createVectorExploreState();
    for (const [index, step] of lesson.steps.entries()) {
      expect(vectorExploreReducer(state, {type:"advance",activityId:step.id,run:0},lesson.steps)).toBe(state);
      state = vectorExploreReducer(state, {type:"completion",activityId:step.id,run:0,completed:true},lesson.steps);
      expect(state.finished).toBe(false); state = vectorExploreReducer(state, {type:"advance",activityId:step.id,run:0},lesson.steps);
      expect(state.activeIndex).toBe(index === lesson.steps.length-1 ? index : index+1);
    }
    expect(state.finished).toBe(true);
  });
});

describe("Addition discovery uses the shared automatic reveal lifecycle", () => {
  function discovery(document = cancellation) {
    const lesson = validated(document).lesson, step = lesson.steps.at(-1)!;
    if (step.type !== "vector-addition-discovery") throw Error("Missing discovery");
    let active = true, replay = 0, position = 1, status: "playing" | "completed" = "completed";
    const pause = vi.fn(), complete = vi.fn(), next = vi.fn();
    vi.mocked(useMemo).mockImplementation(factory => factory());
    vi.mocked(useState).mockImplementation(() => [replay, (fn: any) => { replay = fn(replay); }] as any);
    vi.mocked(useEffect).mockImplementation(effect => { effect(); });
    const tree = () => {
      vi.mocked(useExploreReveal).mockReturnValue({ ref:vi.fn(), active:()=>active, position, status, settled:true, pause, reset:vi.fn() });
      return VectorAdditionDiscovery({ step, previousSteps:lesson.steps.slice(0,-1), onCompletionChange:complete, onContinue:next });
    };
    return { tree, complete, next, pause, hide(){active=false;}, frame(p: number){position=p;status="playing";} };
  }
  it("keeps one plane, concise static understanding, no assessment and explicit Continue", () => {
    const a = discovery(), tree = a.tree(), html = renderToStaticMarkup(tree);
    expect(html.match(/<svg class="discover-field/g)).toHaveLength(1);
    expect(html).toContain("real-number addition is commutative"); expect(html).toContain("zero vector"); expect(html).toContain("katex-mathml");
    expect(html).not.toContain('>Check</button>'); expect(a.complete).toHaveBeenCalledWith(true); expect(a.next).not.toHaveBeenCalled();
    tree.props.children.props.primaryAction.onClick(); expect(a.next).toHaveBeenCalledOnce();
    a.hide(); a.tree().props.children.props.primaryAction.onClick(); expect(a.next).toHaveBeenCalledOnce();
  });
  it("replays with a fresh token and keeps one timeline without allowing hidden replay", () => {
    const a = discovery(), tree = a.tree();
    const first = vi.mocked(useExploreReveal).mock.calls.at(-1)!;
    expect(first[0]).toBe("same-result:0"); expect(first[1]).toBeGreaterThan(1800);
    const content = tree.props.children.props.children;
    const replay = content.props.children.at(-1) as ReactElement<any>;
    replay.props.onClick(); a.tree(); expect(vi.mocked(useExploreReveal).mock.calls.at(-1)![0]).toBe("same-result:1");
    a.hide(); replay.props.onClick(); a.tree(); expect(vi.mocked(useExploreReveal).mock.calls.at(-1)![0]).toBe("same-result:1");
    expect(first[1]).toBe(vi.mocked(useExploreReveal).mock.calls.at(-1)![1]);
  });
});
