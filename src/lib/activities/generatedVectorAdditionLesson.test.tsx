import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import candidate from "../../dev/fixtures/vector-addition-beginner-v1.json";
import { validateExploreLesson } from "./validateExploreLesson";
import type { AdditionPredictionStep } from "./exploreLessonSpec";
import { additionActivityConfiguration } from "./vectorAdditionActivity";
import { additionDiscoveryReferences } from "./validateVectorAddition";
import { createGroupBState, evaluateGroupB, groupBFeedback, groupBReady, groupBReducer, type GroupBCommand } from "./vectorComponents";
import { createVectorExploreState, vectorExploreProgress, vectorExploreReducer } from "./vectorExploreSequence";
import { additionMovementPoint, vectorAdditionScene } from "../math/vectorAdditionScene";
import { mathematicalMovementDuration } from "../animation/mathematicalTiming";
import { additionDiscoveryFrame, additionDiscoveryTimeline } from "../animation/vectorAdditionPlayback";
import { vectorAdditionLayout, ADDITION_PLANE } from "../visualization/vectorAdditionLayout";
import StructuredExploreLesson, { StructuredExploreActivity } from "../../components/lessons/vectors/StructuredExploreLesson";
import { VectorAdditionPrediction, VectorAdditionDiscovery } from "../../components/lessons/vectors/VectorAdditionActivities";

const validation = validateExploreLesson(candidate);
if (!validation.valid) throw Error(JSON.stringify(validation.issues, null, 2));
const lesson = validation.lesson;

// Hand-calculated examples, independent of production scene/evaluation functions.
const examples = [
  { index: 0, id: "horizontal-addition", A: [0,0], B: [1,0], C: [3,0], D: [2,0], r: [3,0], xs: [-2,-1,0,1,2,3,4], ys: [0], wrong: [-2,0] },
  { index: 1, id: "perpendicular-addition", A: [0,0], B: [2,0], C: [2,2], D: [0,2], r: [2,2], xs: [-3,-2,-1,0,1,2,3], ys: [-3,-2,-1,0,1,2,3], wrong: [0,0] },
  { index: 2, id: "combined-components", A: [0,0], B: [2,1], C: [3,1], D: [1,0], r: [3,1], xs: [-2,-1,0,1,2,3,4], ys: [-3,-2,-1,0,1,2,3], wrong: [0,0] },
  { index: 4, id: "larger-resultant", A: [0,0], B: [3,1], C: [5,3], D: [2,2], r: [5,3], xs: [-1,0,2,3,4,5,6], ys: [-2,-1,0,1,2,3,4], wrong: [0,0] },
  { index: 5, id: "signed-addition", A: [-1,1], B: [1,2], C: [0,-1], D: [-2,-2], r: [1,-2], xs: [-3,-2,-1,0,1,2,3], ys: [-3,-2,-1,0,1,2,3], wrong: [0,0] },
  { index: 6, id: "reversed-order", A: [-1,1], B: [-2,-2], C: [0,-1], D: [1,2], r: [1,-2], xs: [-3,-2,-1,0,1,2,3], ys: [-3,-2,-1,0,1,2,3], wrong: [0,0] },
  { index: 7, id: "opposite-vectors", A: [1,1], B: [3,2], C: [1,1], D: [-1,0], r: [0,0], xs: [-3,-2,-1,0,1,2,3], ys: [-3,-2,-1,0,1,2,3], wrong: [1,0] },
];
const point = (p: readonly number[]) => ({ x: p[0], y: p[1] });
const steps = new Map(lesson.steps.filter((step): step is AdditionPredictionStep => step.type === "vector-addition-prediction").map(step => [step.id, step]));
const configs = new Map([...steps].map(([id, step]) => [id, additionActivityConfiguration(step)]));
const submissions = examples.flatMap(example => example.xs.flatMap(x => example.ys.map(y => ({ ...example, x, y }))));
function mapped(index: number) {
  let element: ReactElement<any> | undefined;
  function Capture() {
    element = StructuredExploreActivity({ step: lesson.steps[index], lesson, onCompletionChange() {}, onContinue() {} });
    return element;
  }
  const html = renderToStaticMarkup(<Capture />);
  if (!element) throw Error("Missing activity");
  return { element, html };
}

describe("Verbatim externally generated addition lesson", () => {
  it("passes the unchanged validator without repairs and retains supplied bytes", () => {
    expect(lesson).toEqual(candidate); expect(lesson.steps).toHaveLength(9);
    const hash = (path: string) => createHash("sha256").update(readFileSync(new URL(path, import.meta.url))).digest("hex");
    expect(hash("../../dev/fixtures/vector-addition-beginner-v1.json")).toBe("f214b38441da4aaebfd36e7f53c3bfa79533e67da5c09e34fd19a2063eabee51");
    expect(hash("../../content/explore/linear-algebra/vectors.json")).toBe("5090dd6738f179feb49be32fb4dad08c3642ad0662a1048914e37edf3c65105e");
    expect(hash("../../content/explore/linear-algebra/vectors-beginner-v1.json")).toBe("59f113c7f7466f8c302800484d641ec9a41a231d0e0fc6a380ed418a9c4d42a2");
    expect(validation.warnings).toHaveLength(11);
    expect(validation.warnings.every(w => w.code === "visual-readiness")).toBe(true);
  });
  it("mounts only through the explicit development-preview admission boundary", () => {
    const html = renderToStaticMarkup(<StructuredExploreLesson specification={candidate} developmentPreview />);
    expect(html).toContain('value="0" max="9"'); expect(html).toContain(candidate.steps[0].question);
    expect(html).toContain('data-addend="u"'); expect(html).toContain('data-addend="v"');
    expect(html).toMatch(/class="explore-activity-primary"[^>]*disabled=""[^>]*>Check/);
    expect(renderToStaticMarkup(<StructuredExploreLesson specification={candidate} />)).toContain("visual-readiness clearance");
  });
  it.each([0,1,2,3,4,5,6,7,8])("renders step %i with its exact question and existing activity family", index => {
    const step = lesson.steps[index], { element, html } = mapped(index);
    expect(element.type).toBe(step.type === "vector-addition-prediction" ? VectorAdditionPrediction : VectorAdditionDiscovery);
    expect(element.props.step).toBe(step); expect(html).toContain(step.question);
    expect(html.match(/<svg class="discover-field/g)).toHaveLength(1);
    if (step.type === "vector-addition-prediction") {
      expect(html).toContain(step.hint); expect(html).toContain('>Check</button>');
      expect(html).not.toContain('>Continue</button>'); expect(html).not.toContain('Submitted endpoint');
    } else {
      expect(html).not.toContain('>Check</button>'); expect(html).toContain('>Replay</button>'); expect(html).toContain('>Continue</button>');
      expect(html).toContain('katex-mathml'); expect(html).not.toContain('katex-error');
    }
  });
  it.each(examples)("independently verifies both construction orders and the derived answer for $id", expected => {
    const step = steps.get(expected.id)!;
    const scene = vectorAdditionScene(step), config = configs.get(expected.id)!;
    expect(scene.A).toEqual(point(expected.A)); expect(scene.B).toEqual(point(expected.B)); expect(scene.C).toEqual(point(expected.C));
    expect(scene.reversedIntermediate).toEqual(point(expected.D)); expect(scene.reversed[1].end).toEqual(point(expected.C));
    expect(scene.resultant).toEqual(point(expected.r));
    expect(config.pairs[0]).toMatchObject({ start: point(expected.A), target: point(expected.C) });
    expect(config.components).toBe(step.answer.components);
    expect(step.answer.components.map(c => c.kind === "fixed" ? [c.value] : c.choices)).toEqual([expected.xs, expected.ys]);
  });
  it("binds discoveries to the supplied earlier examples, not learner attempts", () => {
    const first = lesson.steps[3], last = lesson.steps[8];
    if (first.type !== "vector-addition-discovery" || last.type !== "vector-addition-discovery") throw Error("Missing discoveries");
    expect(additionDiscoveryReferences(first, lesson.steps.slice(0,3))).toEqual({ ordinary: steps.get("combined-components"), cancellation: undefined });
    expect(additionDiscoveryReferences(last, lesson.steps.slice(0,8))).toEqual({ ordinary: steps.get("signed-addition"), cancellation: steps.get("opposite-vectors") });
    expect(mapped(3).html.replace(/<[^>]*>/g, "")).toContain("(2, 1) + (1, 0) = (3, 1)");
    expect(mapped(8).html).toContain("real-number addition is commutative");
  });
  it("keeps cancellation movement on the common timeline even when the final resultant is zero", () => {
    const original = vectorAdditionScene(steps.get("signed-addition")!), cancellation = vectorAdditionScene(steps.get("opposite-vectors")!);
    const timeline = additionDiscoveryTimeline(original, cancellation);
    const outward = timeline.phases.find(p => p.scene === cancellation && p.kind === "first")!;
    const returning = timeline.phases.find(p => p.scene === cancellation && p.kind === "second")!;
    expect(outward.durationMs).toBeCloseTo(Math.sqrt(5)*250,10); expect(returning.durationMs).toBeCloseTo(Math.sqrt(5)*250,10);
    expect(timeline.phases.some(p => p.scene === original && p.order === "vu")).toBe(true);
    expect(timeline.phases.some(p => p.scene === cancellation && p.kind === "resultant")).toBe(false);
    expect(additionDiscoveryFrame(timeline,1).point).toEqual({x:1,y:1});
    expect(mapped(8).html).toContain('data-resolution="zero"');
  });
  it("requires explicit progression through the exact nine steps before Explore-only completion", () => {
    expect(lesson.steps.map(step => step.id)).toEqual(["horizontal-addition","perpendicular-addition","combined-components","addition-discovery","larger-resultant","signed-addition","reversed-order","opposite-vectors","addition-properties-discovery"]);
    let state = createVectorExploreState();
    for (const [index,step] of lesson.steps.entries()) {
      expect(state.finished).toBe(false); expect(state.activeIndex).toBe(index);
      const action = { activityId:step.id, run:state.run };
      expect(vectorExploreReducer(state,{...action,type:"advance"},lesson.steps)).toBe(state);
      state = vectorExploreReducer(state,{...action,type:"completion",completed:true},lesson.steps);
      expect(state.finished).toBe(false); expect(vectorExploreProgress(state,lesson.steps)).toEqual({value:index+1,max:9});
      state = vectorExploreReducer(state,{...action,type:"advance"},lesson.steps);
    }
    expect(state.finished).toBe(true); expect(vectorExploreProgress(state,lesson.steps)).toEqual({value:9,max:9});
  });
});

describe("Exhaustive numerical consequences and retained interaction lifecycle", () => {
  it("covers all 301 permitted submissions across seven predictions", () => { expect(submissions).toHaveLength(301); });
  it.each(submissions)("$id: submitted ($x,$y) has its actual endpoint", ({ id,A,r,x,y }) => {
    const config = configs.get(id)!;
    const result = evaluateGroupB({kind:"components",values:[x,y],active:0},config);
    if (result.kind === "signed") throw Error("Wrong family");
    expect(result.vector).toEqual({x,y}); expect(result.end).toEqual({x:A[0]+x,y:A[1]+y});
    expect(result.correct).toBe(x===r[0]&&y===r[1]); expect(Object.isFrozen(result.vector)).toBe(true);
    expect(mathematicalMovementDuration(result.vector)).toBeCloseTo(Math.hypot(x,y)*250,10);
    expect(additionMovementPoint(result.start,result.end,0)).toEqual(point(A));
    expect(additionMovementPoint(result.start,result.end,0.5)).toEqual({x:A[0]+x/2,y:A[1]+y/2});
    expect(additionMovementPoint(result.start,result.end,1)).toEqual(result.end);
    expect(result.end.x).toBeGreaterThanOrEqual(-7); expect(result.end.x).toBeLessThanOrEqual(7);
    expect(result.end.y).toBeGreaterThanOrEqual(-7); expect(result.end.y).toBeLessThanOrEqual(7);
    expect(ADDITION_PLANE.domain).toEqual({xMin:-8,xMax:8,yMin:-8,yMax:8});
  });
  it.each(examples)("$id retains immutable submission, delayed feedback, retry, reset and stale-event guards", ({id,r,wrong}) => {
    const config = configs.get(id)!; let state = createGroupBState("components",config);
    const send = (command:GroupBCommand) => { state = groupBReducer(state,{...command,run:state.run,stage:state.stage},config); };
    const select = (values:readonly number[]) => { for (const index of [0,1] as const) if(config.components[index].kind==="editable") { send({type:"slot",index}); send({type:"component",value:values[index]}); } };
    expect(groupBReady(state.draft,config)).toBe(false); select(wrong); expect(groupBReady(state.draft,config)).toBe(true);
    expect(state.submission).toBeNull(); send({type:"check"}); const captured=state.submission!, run=state.run;
    expect(captured.correct).toBe(false); expect(groupBFeedback(state,config)).toBeNull();
    send({type:"check"}); send({type:"component",value:0}); expect(state.submission).toBe(captured);
    send({type:"finish",id:captured.id+1}); expect(state.stage).toBe("animating");
    send({type:"finish",id:captured.id}); expect(state.stage).toBe("evaluated");
    expect(groupBFeedback(state,config)).toContain("Your prediction");
    send({type:"retry"}); expect(state.draft).toMatchObject({values:wrong}); expect(state.submission).toBeNull();
    select(r); send({type:"check"}); const correct=state.submission!;
    send({type:"finish",id:captured.id}); expect(state.stage).toBe("animating");
    expect(correct.correct).toBe(true); send({type:"finish",id:correct.id}); expect(groupBFeedback(state,config)).toBe(config.correctMessage);
    send({type:"reset"}); expect(state.draft).toMatchObject({values:config.components.map(c=>c.kind==="fixed"?0:null)});
    expect(state.submission).toBeNull(); expect(groupBReducer(state,{type:"finish",id:correct.id,run,stage:"animating"},config)).toBe(state);
  });
});

const S = [-3,-2,-1,0,1,2,3];
const grid = (xs:readonly number[],ys:readonly number[]) => xs.flatMap(x=>ys.map(y=>[x,y]));
// Explicit regression record for the existing conservative solver, not a claim
// of physical-browser overlap or clearance of animated retargeting sweeps.
const warningCases: Record<string,{ base:string[]; labels:Record<string,number[][]> }> = {
  "horizontal-addition": { base:[], labels:{u:[[0,0],[1,0]]} },
  "perpendicular-addition": { base:["u"], labels:{
    u:[...grid([-3,-2,-1,0],S),...grid([1],[0,1,2,3]),...grid([2],[-2,0,1,2,3]),...grid([3],[-3,0,1,2,3])], v:[[2,3]],
  } },
  "combined-components": { base:[], labels:{u:[[0,1],[0,2],[1,0],[1,1],[1,2],[1,3],[2,1],[2,3],[3,2],[3,3],[4,2],[4,3]],v:[[4,1]]} },
  "larger-resultant": { base:[], labels:{} },
  "signed-addition": { base:[], labels:{v:[[1,-2],[2,-2],[2,-1],[3,-2]]} },
  "reversed-order": { base:[], labels:{u:[[-3,0],[-3,1],[-2,-1],[-2,0],[-2,1],[-1,-1],[-1,0],[0,-2],[0,-1],[0,0]],O:[[3,1]]} },
  "opposite-vectors": { base:["v"], labels:{v:grid(S,S),u:[[-1,1],[-1,3],[0,1],[0,2],[0,3],[1,0],[1,1],[1,2],[2,0]]} },
};
describe("Exact outstanding mathematical-layout warnings", () => {
  it.each(examples)("records every warned prediction in $id separately from mathematical validity", ({id,xs,ys}) => {
    const scene=vectorAdditionScene(steps.get(id)!);
    expect(vectorAdditionLayout(scene).labels.filter(l=>l.fallback).map(l=>l.id)).toEqual(warningCases[id].base);
    const actual:Record<string,string[]>={};
    for(const x of xs)for(const y of ys)for(const label of vectorAdditionLayout(scene,{order:"uv",prediction:{x,y}}).labels.filter(l=>l.fallback)) {
      (actual[label.id]??=[]).push(`${x},${y}`);
    }
    const expected=Object.fromEntries(Object.entries(warningCases[id].labels).map(([label,values])=>[label,values.map(v=>v.join(",")).sort()]));
    for(const values of Object.values(actual))values.sort(); expect(actual).toEqual(expected);
  });
  it("records the final cancellation discovery's v warning while both ordinary orders remain clear", () => {
    const head=vectorAdditionScene(steps.get("combined-components")!), ordinary=vectorAdditionScene(steps.get("signed-addition")!), cancellation=vectorAdditionScene(steps.get("opposite-vectors")!);
    expect(vectorAdditionLayout(head,{resultant:true}).warnings).toEqual([]);
    expect(vectorAdditionLayout(ordinary,{order:"uv",resultant:true}).warnings).toEqual([]);
    expect(vectorAdditionLayout(ordinary,{order:"vu",resultant:true}).warnings).toEqual([]);
    expect(vectorAdditionLayout(cancellation,{order:"uv",resultant:true}).labels.filter(l=>l.fallback).map(l=>l.id)).toEqual(["v"]);
  });
});
