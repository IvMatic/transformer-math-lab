import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useMemo, useEffect, useId, useLayoutEffect, useReducer, useRef, useState, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useExploreReveal } from "../../../hooks/useExploreReveal";
import { useDisplacementPreview } from "../../../hooks/useDisplacementPreview";
import { createGroupBState, groupBReducer, type GroupBAction, type GroupBKind } from "../../../lib/activities/vectorComponents";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import ExploreActionBar from "../../learning/ExploreActionBar";
import { ExploreChoiceTile, ExploreComponentSlots, ExploreNumberTiles, ExploreResetButton } from "../../learning/ExploreInputs";
import { COMPONENT_PLANE, EquivalentDisplacementFigure, ComponentPredictionFigure, DestinationFigure, SignedVectorsFigure, SIGNED_CANDIDATE_CLASSES } from "./GroupBFigures";
import { HORIZONTAL_DISPLACEMENT, VERTICAL_DISPLACEMENT, BOTH_COMPONENTS_DISPLACEMENT, REVERSE_DISPLACEMENT, MULTIPLE_POINTS_DISPLACEMENT, type DisplacementActivityConfig } from "../../../lib/activities/displacementActivity";
import { mathToSvg } from "../../../lib/math/coordinates";
import StructuredExploreLesson, { StructuredExploreActivity } from "./StructuredExploreLesson";
import VectorLessonWorkspaces from "./VectorLessonWorkspaces";
import { GroupBChallenge, ComponentsConceptExplanation } from "./GroupBActivities";
import ordinaryAddition from "../../../dev/fixtures/vector-addition-ordinary.json";
import cancellationAddition from "../../../dev/fixtures/vector-addition-cancellation.json";
import { validateExploreLesson } from "../../../lib/activities/validateExploreLesson";
import { additionActivityConfiguration } from "../../../lib/activities/vectorAdditionActivity";
import { VectorAdditionPrediction } from "./VectorAdditionActivities";
import VectorAdditionFigure from "./VectorAdditionFigure";
vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useMemo: vi.fn(actual.useMemo), useId: vi.fn(actual.useId), useEffect: vi.fn(actual.useEffect), useLayoutEffect: vi.fn(actual.useLayoutEffect), useReducer: vi.fn(actual.useReducer), useRef: vi.fn(actual.useRef), useState: vi.fn(actual.useState) };
});
vi.mock("../../../hooks/useExploreReveal", () => ({ useExploreReveal: vi.fn() }));
vi.mock("../../../hooks/useDisplacementPreview", async original => ({ ...await original<typeof import("../../../hooks/useDisplacementPreview")>(), useDisplacementPreview: vi.fn() }));
afterEach(() => { for(const hook of [useMemo,useId,useEffect,useLayoutEffect,useReducer,useRef,useState,useExploreReveal,useDisplacementPreview]) vi.mocked(hook).mockReset(); });
function nodes(tree: ReactNode, type: unknown): any[] {
  if(Array.isArray(tree)) return tree.flatMap(n=>nodes(n,type));
  if(!isValidElement<{children?:ReactNode}>(tree)) return [];
  if(tree.type===type) return [tree.props];
  const expand = [ExploreActivityLayout,ExploreActionBar,ExploreChoiceTile,ExploreComponentSlots,ExploreNumberTiles,ExploreResetButton,ComponentPredictionFigure,DestinationFigure,SignedVectorsFigure];
  if(expand.includes(tree.type as any)) return nodes((tree.type as any)(tree.props),type);
  return nodes(tree.props.children,type);
}
// Controlled reducer/hook contracts, not actual DOM, Pointer Events or focus integration.
function activity(kind:GroupBKind, configuration?: DisplacementActivityConfig, entry?: (props: Parameters<typeof ComponentsConceptExplanation>[0]) => React.JSX.Element) {
  let state=createGroupBState(kind, configuration), active=true, position=0, settled=false;
  const refs:any[]=[]; let effects:(()=>unknown)[]=[];
  let shownPreview: {x:number;y:number}|undefined;
  const previewPause=vi.fn();
  const completion=vi.fn(),next=vi.fn(),focus=vi.fn(),pause=vi.fn(),reset=vi.fn(()=>{position=0;settled=false;});
  const element={querySelector:()=>({focus}),closest:()=>({querySelector:()=>({focus})})};
  function tree() {
    let index=0;effects=[];const layouts:(()=>unknown)[]=[];
    vi.mocked(useId).mockReturnValue('group-b-test');
    vi.mocked(useRef).mockImplementation(((initial:unknown)=>refs[index++]??={current:initial}) as typeof useRef);
    vi.mocked(useReducer).mockImplementation((()=>[state,(action:GroupBAction)=>{state=groupBReducer(state,action,configuration);}]) as typeof useReducer);
    vi.mocked(useEffect).mockImplementation(effect=>{effects.push(effect);});
    vi.mocked(useLayoutEffect).mockImplementation(effect=>{layouts.push(effect);});
    vi.mocked(useExploreReveal).mockReturnValue({ref:vi.fn(),active:()=>active,position,status:position===1?'completed':'playing',settled,reset,pause});
    vi.mocked(useDisplacementPreview).mockImplementation(props=>({ref:props.baseRef,pause:previewPause,preview:props.enabled&&!props.suspended&&props.vector?{from:{x:0,y:0},to:props.vector,vector:shownPreview??props.vector}:undefined}));
    const callbacks={onCompletionChange:completion,onContinue:next};
    const result=GroupBChallenge(entry ? entry(callbacks).props : {kind,configuration,...callbacks});
    refs[2].current=element; for(const effect of layouts) effect(); return result;
  }
  return {tree,state:()=>state,completion,next,focus,pause,reset,previewPause,preview(vector:{x:number;y:number}){shownPreview=vector;},
    html:()=>renderToStaticMarkup(tree()),
    click(label:string) {const button=nodes(tree(),'button').find(b=>b['aria-label']===label||b.children===label); if(!button) throw Error(`Missing ${label}`);if(!button.disabled)button.onClick();},
    number(n:number) {const control=nodes(tree(),ExploreNumberTiles)[0];const button=nodes(ExploreNumberTiles(control),'button').find(b=>b.children===n);if(!button.disabled)button.onClick();},
    slot(index:0|1) {nodes(tree(),ExploreComponentSlots)[0].onActivate(index);},
    toggle(id:string){nodes(tree(),SignedVectorsFigure)[0].onSelect(id);},
    destination(id:string){nodes(tree(),DestinationFigure)[0].onSelect(id);},
    check:()=>nodes(tree(),'button').find(b=>b.children==='Check'),
    finish(){position=1;settled=true;tree();effects[1]();tree();effects[0]();},
    hide(){active=false;},show(){active=true;},
  };
}

describe("Addition reuses the actual numerical challenge composition", () => {
  function addition(cancel = false) {
    const result = validateExploreLesson(cancel ? cancellationAddition : ordinaryAddition);
    if (!result.valid) throw Error(JSON.stringify(result.issues));
    const step = result.lesson.steps[cancel ? 1 : 0];
    if (step.type !== "vector-addition-prediction") throw Error("Missing addition step");
    vi.mocked(useMemo).mockImplementation(factory => factory());
    return activity("components", additionActivityConfiguration(step), callbacks => VectorAdditionPrediction({ ...callbacks, onCompletionChange: callbacks.onCompletionChange!, step }));
  }
  it("shows independently configured seven-choice strips, previews exact values and captures Check mid-preview", () => {
    const a = addition(); expect(a.check().disabled).toBe(true);
    const choices = () => nodes(a.tree(), ExploreNumberTiles)[0].values;
    expect(choices()).toEqual([0,1,2,3,4,5,6]); a.number(6);
    expect(choices()).toEqual([-3,-2,-1,0,1,2,3]); a.number(-3);
    a.preview({x:1.5,y:-0.75});
    expect(nodes(a.tree(), VectorAdditionFigure)[0]).toMatchObject({ submitted: false, prediction: {x:6,y:-3}, preview: {vector:{x:1.5,y:-0.75}} });
    a.click("Check"); expect(a.state().submission).toMatchObject({ vector:{x:6,y:-3}, end:{x:6,y:-3}, correct:false });
    expect(a.previewPause).toHaveBeenCalledOnce(); expect(a.html()).toContain('data-status="none"');
    a.click("Check"); a.finish(); expect(a.html()).toContain('data-status="incorrect"');
    a.click("Try again"); expect(a.state().draft).toMatchObject({values:[6,-3]});
    expect(nodes(a.tree(), VectorAdditionFigure)[0].submitted).toBe(false);
    a.slot(0); a.number(5); a.slot(1); a.number(2); a.click("Check"); a.tree();
    expect(vi.mocked(useExploreReveal).mock.calls.at(-1)![1]).toBeCloseTo(Math.sqrt(29)*250);
    a.finish(); expect(a.html()).toContain('data-status="correct"'); a.click("Continue"); expect(a.next).toHaveBeenCalledOnce();
  });
  it("retains cancellation targets and uses a static zero submission, without suppressing reference addends", () => {
    const a = addition(true); a.number(0); expect(a.check().disabled).toBe(true); a.number(0);
    a.click("Check"); a.tree(); expect(vi.mocked(useExploreReveal).mock.calls.at(-1)![2]).toBe(true);
    a.finish(); const html = a.html();
    expect(html).toContain('data-addend="u"'); expect(html).toContain('data-addend="v"'); expect(html).toContain('data-resolution="zero"');
    expect(html).toContain('data-status="correct"');
    a.click("Start over"); expect(a.check().disabled).toBe(true);
  });
  it("preserves addition state on close/reopen and rejects hidden and stale event handlers", () => {
    const a = addition(); a.number(6); a.number(3);
    const old = a.check().onClick, before = a.state();
    a.hide(); a.click("Check"); a.click("Start over"); expect(a.state()).toBe(before);
    a.show(); a.click("Check"); a.click("Start over"); a.tree(); old(); a.finish();
    expect(a.state().submission).toBeNull(); expect(a.check().disabled).toBe(true);
    expect(a.previewPause).toHaveBeenCalled(); expect(a.pause).toHaveBeenCalled();
  });
});
describe('Group B challenges',()=>{
  it.each(['components','signed','destination'] as const)('starts %s with disabled Check and no submitted geometry',kind=>{
    const a=activity(kind);expect(a.check().disabled).toBe(true);a.click('Check');expect(a.state().submission).toBeNull();
    expect(a.html()).toContain('data-status="none"');expect(a.html()).not.toContain('katex-error');
  });
  it('distinguishes unanswered and zero, never moving geometry during draft edits',()=>{
    const a=activity('components');a.number(0);expect(a.check().disabled).toBe(true);
    a.number(0);expect(a.check().disabled).toBe(false);expect(a.state().draft).toMatchObject({values:[0,0]});
    expect(nodes(a.tree(),ComponentPredictionFigure)[0].submission).toBeNull();
    expect(a.html()).not.toContain('Submitted endpoint');expect(a.html()).toContain('Horizontal component: 0');
    a.slot(0);a.number(4);a.slot(1);a.number(3);expect(a.state().draft).toMatchObject({values:[4,3]});
  });
  it('delays correct feedback, locks controls, and exposes Continue only after completion',()=>{
    const a=activity('components');a.number(4);a.number(3);a.click('Check');
    expect(a.check().disabled).toBe(true);const submitted=a.state().submission;
    a.click('Check');a.number(-6);expect(a.state().submission).toBe(submitted);
    expect(a.html()).not.toContain('data-status="correct"');a.finish();
    expect(a.html()).toContain('data-status="correct"');expect(a.html()).toContain('Submitted endpoint: (5, 4)');
    expect(a.completion).toHaveBeenLastCalledWith(true);expect(a.next).not.toHaveBeenCalled();
    a.click('Continue');expect(a.next).toHaveBeenCalledOnce();
  });
  it('settles a submitted zero change as a static point at A, without inventing direction',()=>{
    const a=activity('components');a.number(0);a.number(0);a.click('Check');a.tree();
    expect(vi.mocked(useExploreReveal).mock.calls.at(-1)![2]).toBe(true);
    a.finish();expect(a.html()).toContain('Submitted endpoint: (1, 1)');
    expect(a.html()).toContain('vector-arrow-point');
    expect(a.html().match(/class="vector-arrow-line"/g)).toHaveLength(1); // Only the orange reference; the submitted zero change stays a point.
    expect(a.state().submission?.correct).toBe(false);
  });
  it('preserves wrong boundary geometry and both selections until retry, then allows correction',()=>{
    const a=activity('components');a.number(-6);a.number(6);a.click('Check');a.finish();
    expect(a.html()).toContain('Submitted endpoint: (-5, 7)');expect(a.html()).toContain('data-status="incorrect"');
    a.click('Try again');expect(a.state().draft).toMatchObject({values:[-6,6]});expect(a.check().disabled).toBe(false);
    expect(nodes(a.tree(),ComponentPredictionFigure)[0].submission).toBeNull();expect(a.html()).not.toContain('Submitted endpoint');
    a.slot(0);a.number(4);a.slot(1);a.number(3);a.click('Check');a.finish();expect(a.state().submission?.correct).toBe(true);
    a.click('Start over');expect(a.state()).toEqual({...createGroupBState('components'),run:1});expect(a.check().disabled).toBe(true);
  });
  it('provides equivalent direct arrow and native button multi-selection',()=>{
    const a=activity('signed');a.toggle('left-four');expect(a.check().disabled).toBe(false);
    a.click('Vector 4: (-2, 0)');expect(a.state().draft).toMatchObject({selected:['left-four','left-two']});
    const group=nodes(a.tree(),'g').find(g=>g['aria-label']==='Vector 4: (-2, 0)');const preventDefault=vi.fn();
    group.onKeyDown({key:' ',preventDefault});expect(preventDefault).toHaveBeenCalledOnce();
    expect(a.state().draft).toMatchObject({selected:['left-four']});
    a.toggle('left-two');a.click('Check');a.finish();expect(a.state().submission?.correct).toBe(true);expect(a.html()).toContain('not equal');
  });
  it('matches each native answer tile to its numbered arrow color without changing selection semantics',()=>{
    const a=activity('signed');
    const tiles=()=>nodes(a.tree(),'button').filter(b=>b['data-group-b-choice']);
    tiles().forEach((tile,i)=>expect(tile.className).toContain(SIGNED_CANDIDATE_CLASSES[i]));
    a.toggle('left-four');a.toggle('left-two');
    expect(tiles().filter(t=>t['aria-pressed']).map(t=>t['data-group-b-choice'])).toEqual(['left-four','left-two']);
    tiles().forEach((tile,i)=>expect(tile.className).toContain(SIGNED_CANDIDATE_CLASSES[i]));
    a.click('Check');a.finish();expect(a.state().submission?.correct).toBe(true);
  });
  it('uses the selected destination rather than the reference endpoint and retains it on retry',()=>{
    const a=activity('destination');a.destination('too-far');expect(a.check().disabled).toBe(false);expect(a.state().submission).toBeNull();
    expect(nodes(a.tree(),DestinationFigure)[0].submission).toBeNull();a.click('Check');
    expect(a.state().submission).toMatchObject({vector:{x:6,y:-4},end:{x:3,y:-1}});a.finish();
    expect(a.html()).toContain('Submitted endpoint: (3, -1)');expect(a.html()).toContain('Orange dashed arrow');
    a.click('Try again');expect(a.state().draft).toMatchObject({selected:'too-far'});
    a.click('Destination 1: (0, 1)');a.click('Check');
    expect(nodes(a.tree(),DestinationFigure)[0].evaluated).toBe(false);
    a.finish();expect(a.state().submission?.correct).toBe(true);
    expect(nodes(a.tree(),DestinationFigure)[0].evaluated).toBe(true);
    expect(a.html()).toContain('katex-mathml');
  });
  it.each(['components','signed','destination'] as const)('preserves %s on close/reopen and rejects hidden/reset/late handlers',kind=>{
    const a=activity(kind);if(kind==='components'){a.number(4);a.number(3);}else if(kind==='signed')a.toggle('left-four');else a.destination('too-far');
    const before=a.state(),oldCheck=a.check().onClick;a.hide();a.click('Check');a.click('Start over');expect(a.state()).toBe(before);
    a.show();a.click('Check');a.click('Start over');a.tree();oldCheck();expect(a.state().submission).toBeNull();
    a.finish();expect(a.state().stage).toBe('predict');expect(a.check().disabled).toBe(true);
  });
  it('keeps every component prediction inside a fixed equal-scale plane',()=>{
    const {coordinates,domain}=COMPONENT_PLANE;expect(domain).toEqual({xMin:-6,xMax:8,yMin:-6,yMax:8});
    for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++){
      const p=mathToSvg({x:1+x,y:1+y},coordinates);expect(p.u).toBeGreaterThan(32);expect(p.u).toBeLessThan(424);expect(p.v).toBeGreaterThan(32);expect(p.v).toBeLessThan(424);
    }
    const o=mathToSvg({x:0,y:0},coordinates),x=mathToSvg({x:1,y:0},coordinates),y=mathToSvg({x:0,y:1},coordinates);
    expect(x.u-o.u).toBe(o.v-y.v);
  });
});

describe('Second conceptual discovery',()=>{
  function expectDiscoveryTiming(token:string){
    const args=vi.mocked(useExploreReveal).mock.calls.at(-1)!;
    expect(args[0]).toBe(token);expect(args[1]).toBeCloseTo(250*Math.sqrt(13),10);
  }

  function concept(position=1,playing=false) {
    let active=true,replay=0;const next=vi.fn(),report=vi.fn(),pause=vi.fn();
    vi.mocked(useState).mockImplementation(()=>[replay,(fn:any)=>{replay=fn(replay);}] as any);
    vi.mocked(useExploreReveal).mockReturnValue({ref:vi.fn(),active:()=>active,position,status:playing?'playing':'completed',settled:true,reset:vi.fn(),pause});
    vi.mocked(useEffect).mockImplementation(effect=>{effect();});vi.mocked(useId).mockReturnValue('concept');
    const tree=()=>ComponentsConceptExplanation({onCompletionChange:report,onContinue:next});
    return {tree,next,report,pause,hide(){active=false;}};
  }
  it('uses one central plane, ordered/column notation, no assessment, and an explicit Continue',()=>{
    const a=concept();const html=renderToStaticMarkup(a.tree());
    expect(html).toContain('Two numbers. One vector.');expect(html.match(/class="free-vector-concept-figure/g)).toHaveLength(1);
    expect(html).toContain('katex-mathml');expect(html).not.toContain('katex-error');expect(html).not.toContain('>Check</button>');
    expect(html).not.toContain('type="range"');expect(a.report).toHaveBeenCalledWith(true);expect(a.next).not.toHaveBeenCalled();
    nodes(a.tree(),'button').find(b=>b.children==='Continue').onClick();expect(a.next).toHaveBeenCalledOnce();
    a.hide();nodes(a.tree(),'button').find(b=>b.children==='Continue').onClick();expect(a.next).toHaveBeenCalledOnce();
  });
  it('uses only two short paragraphs, one equation, and a complete static final scene',()=>{
    const a=concept(0,false),html=renderToStaticMarkup(a.tree());
    expect(nodes(a.tree(),'p')).toHaveLength(2);expect(nodes(a.tree(),'h4')).toHaveLength(0);
    expect(html.match(/class="katex-mathml"/g)).toHaveLength(1);
    expect(html).toContain('same free vector');expect(html).toContain('independently of their starting positions');
    const figure=nodes(a.tree(),EquivalentDisplacementFigure)[0];
    expect(figure.scene.position).toBe(1);expect(figure.scene.representatives.map((p:any)=>p.point)).toEqual([{x:-5,y:4},{x:-2,y:5},{x:0,y:0}]);
  });
  it('replays through a fresh shared reveal token, preserves Continue and rejects hidden activation',()=>{
    const a=concept();a.tree();expectDiscoveryTiming('components-discovery-0');
    nodes(a.tree(),'button').find(b=>b.children==='Replay').onClick();a.tree();expectDiscoveryTiming('components-discovery-1');
    a.hide();nodes(a.tree(),'button').find(b=>b.children==='Replay').onClick();a.tree();expectDiscoveryTiming('components-discovery-1');
  });
  it.each([0,0.25,0.5,0.75,1])('keeps one simultaneous animation without unrelated explanations at %s',u=>{
    const a=concept(u,true),html=renderToStaticMarkup(a.tree());
    expect(nodes(a.tree(),EquivalentDisplacementFigure)[0].scene.position).toBe(u);
    for(const text of ['fractional','zero vector','Reverse','magenta','slate','concept-caption','>Check</button>'])expect(html).not.toContain(text);
    expectDiscoveryTiming('components-discovery-0');
  });
});


describe('v2.2 configured displacement interactions (mocked React lifecycle)',()=>{
  it.each([HORIZONTAL_DISPLACEMENT,VERTICAL_DISPLACEMENT])('keeps $id incomplete until input, with fixed zero and a neutral live preview',config=>{
    const a=activity('components',config);
    expect(a.check().disabled).toBe(true);expect(a.html()).toContain('(fixed)');
    const slots=nodes(a.tree(),ExploreComponentSlots)[0];
    expect(slots.format).toBe('pair');expect(slots.fixed).toEqual(config.components.map(c=>c.kind==='fixed'));
    expect(nodes(a.tree(),ExploreNumberTiles)[0].values).toEqual([-3,-2,-1,0,1,2,3]);
    const fixed=config.components[0].kind==='fixed'?0:1;
    const before=a.state();a.slot(fixed);expect(a.state()).toBe(before);
    a.number(0);expect(a.check().disabled).toBe(false);expect(a.state().submission).toBeNull();
    expect(a.html()).toContain('Preview only');expect(a.html()).toContain('Initial points remain stationary until Check');
    expect(a.html()).toContain('data-status="none"');expect(a.html()).not.toContain('Submitted endpoint');
    a.number(3);expect(nodes(a.tree(),ComponentPredictionFigure)[0].values).toEqual(fixed===0?[0,3]:[3,0]);
    expect(a.html()).toContain('data-status="none"');
  });
  it.each([HORIZONTAL_DISPLACEMENT,VERTICAL_DISPLACEMENT])('submits, delays evaluation and preserves correction/reset for $id',config=>{
    const a=activity('components',config);a.number(1);a.click('Check');
    const submitted=a.state().submission;expect(submitted?.correct).toBe(false);expect(a.check().disabled).toBe(true);
    expect(a.html()).toContain('data-status="none"');a.number(3);a.click('Check');expect(a.state().submission).toBe(submitted);
    a.finish();expect(a.html()).toContain('data-status="incorrect"');expect(a.html()).toContain('Your prediction');
    a.click('Try again');expect(a.state().submission).toBeNull();expect(a.html()).toContain('Preview only');
    expect(a.state().draft).toMatchObject({values:config===HORIZONTAL_DISPLACEMENT?[1,0]:[0,1]});
    a.number(config===HORIZONTAL_DISPLACEMENT?3:-2);a.click('Check');a.finish();
    expect(a.html()).toContain('data-status="correct"');a.click('Continue');expect(a.next).toHaveBeenCalledOnce();
    a.click('Start over');expect(a.check().disabled).toBe(true);expect(a.html()).not.toContain('Preview only');
    expect(a.state().draft).toMatchObject({values:config===HORIZONTAL_DISPLACEMENT?[null,0]:[0,null]});
  });
  it.each([HORIZONTAL_DISPLACEMENT,VERTICAL_DISPLACEMENT])('retains $id across closing and rejects interrupted/reset submissions',config=>{
    const a=activity('components',config);a.number(-3);a.click('Check');const before=a.state();
    a.hide();a.click('Start over');expect(a.state()).toBe(before);
    a.show();expect(a.state()).toBe(before);a.click('Start over');a.finish();
    expect(a.state().stage).toBe('predict');expect(a.check().disabled).toBe(true);expect(a.state().submission).toBeNull();
  });
});


describe('v2.2 Steps 5–7 shared controls and lifecycle (mocked React)',()=>{
  const cases=[
    {config:BOTH_COMPONENTS_DISPLACEMENT,answer:[3,2]},
    {config:REVERSE_DISPLACEMENT,answer:[-3,-2]},
    {config:MULTIPLE_POINTS_DISPLACEMENT,answer:[-2,3]},
  ];
  it.each(cases)('$config.id shares column controls, complete-only previews and readable submitted values',({config,answer})=>{
    const a=activity('components',config);
    expect(a.check().disabled).toBe(true);expect(a.html()).not.toContain('fixed at zero');
    const slotProps=()=>nodes(a.tree(),ExploreComponentSlots)[0];
    expect(slotProps().format).toBe('column');expect(slotProps().fixed).toEqual([false,false]);
    expect(slotProps().label).toBe('Displacement column: horizontal change above vertical change');
    const numberProps=()=>nodes(a.tree(),ExploreNumberTiles)[0];
    expect(numberProps().values).toEqual([-3,-2,-1,0,1,2,3]);
    a.number(0);expect(a.check().disabled).toBe(true);expect(a.html()).not.toContain('Preview only');
    expect(slotProps().values).toEqual([0,null]);expect(slotProps().activeIndex).toBe(1);
    a.number(0);expect(a.check().disabled).toBe(false);expect(a.html()).toContain('Preview only');
    a.slot(0);a.number(answer[0]);a.slot(1);a.number(answer[1]);
    const before=vi.mocked(useExploreReveal).mock.calls.length;a.tree();
    expect(vi.mocked(useExploreReveal).mock.calls.length-before).toBe(1); // One timeline for every pair.
    a.click('Check');const submitted=a.state().submission;a.tree();
    expect(vi.mocked(useExploreReveal).mock.calls.at(-1)![0]).toBe(`${config.id}:0:1`);
    expect(a.html()).toContain('data-status="none"');expect(a.check().disabled).toBe(true);
    expect(slotProps().values).toEqual(answer);expect(slotProps().disabled).toBe(true);
    expect(numberProps().disabled).toBe(true);expect(numberProps().value).toBe(answer[1]);
    a.number(-3);a.click('Check');expect(a.state().submission).toBe(submitted);
    a.finish();expect(a.html()).toContain('data-status="correct"');expect(slotProps().values).toEqual(answer);
    expect(a.next).not.toHaveBeenCalled();a.click('Continue');expect(a.next).toHaveBeenCalledOnce();
  });
  it.each(cases)('$config.id retains incorrect results, values on retry and safely resets/interrupts',({config})=>{
    const a=activity('components',config);a.number(1);a.number(1);a.click('Check');
    const submitted=a.state().submission!;expect(submitted.correct).toBe(false);
    a.finish();expect(a.html()).toContain('data-status="incorrect"');
    if(config===MULTIPLE_POINTS_DISPLACEMENT){
      expect(a.html()).toContain('aria-label="Submitted endpoints"');
      expect(a.html()).toContain('Point 1: (-2, 2)');expect(a.html()).toContain('Point 2: (1, 3)');expect(a.html()).toContain('Point 3: (3, -2)');
    }
    a.click('Try again');expect(a.state().draft).toMatchObject({values:[1,1]});expect(a.state().submission).toBeNull();
    expect(a.html()).not.toContain('Submitted endpoint');expect(a.html()).toContain('Preview only');
    a.slot(0);a.number(-3);expect(a.state().draft).toMatchObject({values:[-3,1]});
    a.slot(1);a.number(2);expect(a.state().draft).toMatchObject({values:[-3,2]});
    a.click('Check');const current=a.state();a.hide();a.click('Start over');expect(a.state()).toBe(current);
    a.show();expect(a.state()).toBe(current);a.click('Start over');a.finish();
    expect(a.state().submission).toBeNull();expect(a.state().draft).toMatchObject({values:[null,null]});expect(a.check().disabled).toBe(true);
  });
  it.each(cases)('$config.id settles submitted zero displacement through the shared static-result policy',({config})=>{
    const a=activity('components',config);a.number(0);a.number(0);a.click('Check');a.tree();
    expect(vi.mocked(useExploreReveal).mock.calls.at(-1)).toEqual([`${config.id}:0:1`,1,true]);
    a.finish();expect(a.html()).not.toContain('vector-arrow-line');expect(a.html()).toContain('data-status="incorrect"');
    expect(a.html().match(/class="vector-arrow-point"/g)).toHaveLength(config.pairs.length);
  });
  it.each(cases)('$config.id uses one animated preview and captures the numerical answer during rapid retargeting',({config,answer})=>{
    const a=activity('components',config);a.number(0);
    expect(vi.mocked(useDisplacementPreview).mock.calls.at(-1)?.[0].vector??null).toBeNull();
    a.slot(0);a.number(answer[0]);a.slot(1);a.number(answer[1]);
    a.preview({x:0.75,y:-0.5});
    const before=vi.mocked(useDisplacementPreview).mock.calls.length;
    const figure=nodes(a.tree(),ComponentPredictionFigure)[0];
    expect(vi.mocked(useDisplacementPreview).mock.calls.length-before).toBe(1);
    expect(vi.mocked(useDisplacementPreview).mock.calls.at(-1)![0]).toMatchObject({enabled:true,suspended:false,vector:{x:answer[0],y:answer[1]}});
    expect(figure.preview.vector).toEqual({x:0.75,y:-0.5});expect(a.state().submission).toBeNull();
    expect(a.html()).toContain('data-status="none"');
    a.click('Check');expect(a.previewPause).toHaveBeenCalledOnce();
    expect(a.state().submission).toMatchObject({vector:{x:answer[0],y:answer[1]},correct:true});
    expect(nodes(a.tree(),ComponentPredictionFigure)[0].preview).toBeUndefined();
    expect(a.html()).toContain('data-status="none"');
    a.finish();expect(a.html()).toContain('data-status="correct"');
  });
});


it.each([HORIZONTAL_DISPLACEMENT,VERTICAL_DISPLACEMENT])('Check captures the selected value during a partial $id preview and reset cancels both phases',config=>{
  const a=activity('components',config);
  a.number(3);a.preview(config===HORIZONTAL_DISPLACEMENT?{x:0.6,y:0}:{x:0,y:0.6});
  const figure=nodes(a.tree(),ComponentPredictionFigure)[0];expect(figure.preview.vector).toEqual(config===HORIZONTAL_DISPLACEMENT?{x:0.6,y:0}:{x:0,y:0.6});
  expect(a.state().submission).toBeNull();expect(a.html()).toContain('data-status="none"');
  a.click('Check');expect(a.previewPause).toHaveBeenCalledOnce();
  expect(a.state().submission).toMatchObject({vector:config===HORIZONTAL_DISPLACEMENT?{x:3,y:0}:{x:0,y:3}});
  expect(nodes(a.tree(),ComponentPredictionFigure)[0].preview).toBeUndefined();
  expect(a.html()).toContain('data-status="none"');
  a.click('Start over');expect(a.previewPause).toHaveBeenCalledTimes(2);expect(a.pause).toHaveBeenCalled();expect(a.reset).toHaveBeenCalled();
  a.finish();expect(a.state().submission).toBeNull();expect(a.check().disabled).toBe(true);
});


it.each([
  {step:2,id:'horizontal-displacement',config:HORIZONTAL_DISPLACEMENT},
  {step:3,id:'vertical-displacement',config:VERTICAL_DISPLACEMENT},
  {step:5,id:'both-components',config:BOTH_COMPONENTS_DISPLACEMENT},
  {step:6,id:'reverse-displacement',config:REVERSE_DISPLACEMENT},
  {step:7,id:'multiple-point-displacement',config:MULTIPLE_POINTS_DISPLACEMENT},
] as const)('Step $step: actual lesson entry enables shared preview and submits with the shared movement timing',({id,config})=>{
  vi.mocked(useMemo).mockImplementation(factory => factory());
  const structured=StructuredExploreLesson(VectorLessonWorkspaces({}).props);
  const lesson=structured.props.lesson;
  const step=lesson.steps.find((step:any)=>step.id===id);
  const entry=(callbacks:any)=>StructuredExploreActivity({step,lesson,...callbacks});
  expect(entry({}).type).toBe(GroupBChallenge);expect(entry({}).props.configuration).toMatchObject(config);
  const a=activity('components',config,entry);
  for(const index of [0,1] as const)if(config.components[index].kind==='editable'){a.slot(index);a.number(1);}
  a.tree();
  expect(vi.mocked(useDisplacementPreview).mock.calls.at(-1)![0]).toMatchObject({enabled:true,suspended:false,vector:expect.any(Object)});

  a.click('Check');a.tree();
  const submitted=a.state().submission;
  if(!submitted || submitted.kind==='signed')throw Error('Expected captured displacement');
  const args=vi.mocked(useExploreReveal).mock.calls.at(-1)!;
  expect(args[0]).toBe(`${config.id}:0:1`);expect(args[2]).toBe(false);
  expect(args[1]).toBeCloseTo(Math.hypot(submitted.vector.x,submitted.vector.y)*250,10);
  expect(vi.mocked(useDisplacementPreview).mock.calls.at(-1)![0].suspended).toBe(true);
});

it.each([HORIZONTAL_DISPLACEMENT,VERTICAL_DISPLACEMENT,BOTH_COMPONENTS_DISPLACEMENT,REVERSE_DISPLACEMENT,MULTIPLE_POINTS_DISPLACEMENT])('Check timing follows every permitted submitted displacement in $id',config=>{
  const xs=config.components[0].kind==='fixed'?[config.components[0].value]:[-3,-2,-1,0,1,2,3];
  const ys=config.components[1].kind==='fixed'?[config.components[1].value]:[-3,-2,-1,0,1,2,3];
  for(const x of xs)for(const y of ys){
    const a=activity('components',config);
    for(const [index,value] of [[0,x],[1,y]] as const)if(config.components[index].kind==='editable'){a.slot(index);a.number(value);}
    a.click('Check');a.tree();const args=vi.mocked(useExploreReveal).mock.calls.at(-1)!;
    const expected=Math.hypot(x,y)*250;
    expect(args[1]).toBeCloseTo(expected || 1,10);expect(args[2]).toBe(expected===0);
    // One captured vector supplies timing for all three Step 7 points.
    if(config.pairs.length===3)expect(a.state().submission).toMatchObject({vector:{x,y},positions:expect.any(Array)});
  }
});
