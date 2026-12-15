import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useEffect, useId, useLayoutEffect, useReducer, useRef, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useExploreReveal } from "../../../hooks/useExploreReveal";
import { createGroupBState, groupBReducer, type GroupBAction, type GroupBKind } from "../../../lib/activities/vectorComponents";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import ExploreActionBar from "../../learning/ExploreActionBar";
import { ExploreChoiceTile, ExploreComponentSlots, ExploreNumberTiles, ExploreResetButton } from "../../learning/ExploreInputs";
import { COMPONENT_PLANE, ComponentPredictionFigure, DestinationFigure, SignedVectorsFigure, SIGNED_CANDIDATE_CLASSES } from "./GroupBFigures";
import { mathToSvg } from "../../../lib/math/coordinates";
import { GroupBChallenge, ComponentsConceptExplanation } from "./GroupBActivities";
vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useId: vi.fn(actual.useId), useEffect: vi.fn(actual.useEffect), useLayoutEffect: vi.fn(actual.useLayoutEffect), useReducer: vi.fn(actual.useReducer), useRef: vi.fn(actual.useRef) };
});
vi.mock("../../../hooks/useExploreReveal", () => ({ useExploreReveal: vi.fn() }));
afterEach(() => { for(const hook of [useId,useEffect,useLayoutEffect,useReducer,useRef,useExploreReveal]) vi.mocked(hook).mockReset(); });
function nodes(tree: ReactNode, type: unknown): any[] {
  if(Array.isArray(tree)) return tree.flatMap(n=>nodes(n,type));
  if(!isValidElement<{children?:ReactNode}>(tree)) return [];
  if(tree.type===type) return [tree.props];
  const expand = [ExploreActivityLayout,ExploreActionBar,ExploreChoiceTile,ExploreComponentSlots,ExploreNumberTiles,ExploreResetButton,ComponentPredictionFigure,DestinationFigure,SignedVectorsFigure];
  if(expand.includes(tree.type as any)) return nodes((tree.type as any)(tree.props),type);
  return nodes(tree.props.children,type);
}
// Controlled reducer/hook contracts, not actual DOM, Pointer Events or focus integration.
function activity(kind:GroupBKind) {
  let state=createGroupBState(kind), active=true, position=0, settled=false;
  const refs:any[]=[]; let effects:(()=>unknown)[]=[];
  const completion=vi.fn(),next=vi.fn(),focus=vi.fn(),pause=vi.fn(),reset=vi.fn(()=>{position=0;settled=false;});
  const element={querySelector:()=>({focus}),closest:()=>({querySelector:()=>({focus})})};
  function tree() {
    let index=0;effects=[];const layouts:(()=>unknown)[]=[];
    vi.mocked(useId).mockReturnValue('group-b-test');
    vi.mocked(useRef).mockImplementation(((initial:unknown)=>refs[index++]??={current:initial}) as typeof useRef);
    vi.mocked(useReducer).mockImplementation((()=>[state,(action:GroupBAction)=>{state=groupBReducer(state,action);}]) as typeof useReducer);
    vi.mocked(useEffect).mockImplementation(effect=>{effects.push(effect);});
    vi.mocked(useLayoutEffect).mockImplementation(effect=>{layouts.push(effect);});
    vi.mocked(useExploreReveal).mockReturnValue({ref:vi.fn(),active:()=>active,position,status:position===1?'completed':'playing',settled,reset,pause});
    const result=GroupBChallenge({kind,onCompletionChange:completion,onContinue:next});
    refs[2].current=element; for(const effect of layouts) effect(); return result;
  }
  return {tree,state:()=>state,completion,next,focus,pause,reset,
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
  function concept(position=1,playing=false) {
    let active=true;const next=vi.fn(),report=vi.fn(),pause=vi.fn();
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
  it('renders the zero vector without an arrowhead or invented direction',()=>{
    const a=concept(0.95,true);const html=renderToStaticMarkup(a.tree());
    expect(html).toContain('vector-arrow-point');expect(html).not.toContain('vector-arrow-line');expect(html).toContain('no displacement; it has no direction');
  });
});
