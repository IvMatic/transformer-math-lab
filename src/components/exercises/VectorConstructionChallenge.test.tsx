import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useId, useReducer, useState, useRef, useEffect, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useCoordinateDrag } from "../../hooks/useCoordinateDrag";
import { createConstructionChallengeState, constructionChallengeReducer } from "../../lib/exercises/vectorConstructionChallenge";
import VectorConstructionChallenge from "./VectorConstructionChallenge";
vi.mock("react",async original=>{const actual=await original<typeof import("react")>(); return {...actual,useId:vi.fn(actual.useId),useReducer:vi.fn(actual.useReducer),useState:vi.fn(actual.useState),useRef:vi.fn(actual.useRef),useEffect:vi.fn(actual.useEffect)};});
vi.mock("../../hooks/useCoordinateDrag",async original=>{const actual=await original<typeof import("../../hooks/useCoordinateDrag")>();return {...actual,useCoordinateDrag:vi.fn(actual.useCoordinateDrag)};});
afterEach(()=>{for(const hook of [useId,useReducer,useState,useRef,useEffect,useCoordinateDrag]) vi.mocked(hook).mockReset();vi.unstubAllGlobals();});
interface Props {children?:ReactNode;type?:string;value?:string;onClick?:()=>void;onChange?:(event:{target:{value:string}})=>void;onSubmit?:(event:{preventDefault:()=>void})=>void}
function elements(node:ReactNode,type:string):Props[]{
 if(Array.isArray(node))return node.flatMap(n=>elements(n,type));
 if(!isValidElement<Props>(node))return [];
 return [...(node.type===type?[node.props]:[]),...elements(node.props.children,type)];
}
// Retained reducer/hint slots and mocked interaction boundary, not a DOM mount.
function activity(){
 let state=createConstructionChallengeState(), hint=false;
 const cancel=vi.fn();
 vi.mocked(useId).mockReturnValue("challenge-test");
 vi.mocked(useReducer).mockImplementation((()=>[state,(action:Parameters<typeof constructionChallengeReducer>[1])=>{state=constructionChallengeReducer(state,action);}]) as typeof useReducer);
 vi.mocked(useState).mockImplementation((()=>[hint,(update:(before:boolean)=>boolean)=>{hint=typeof update==="function"?update(hint):update;}]) as typeof useState);
 vi.mocked(useRef).mockReturnValue({current:null});vi.mocked(useEffect).mockImplementation(()=>{});
 vi.mocked(useCoordinateDrag).mockReturnValue({cancel,dragging:false,handlers:{} as ReturnType<typeof useCoordinateDrag>["handlers"]});
 const tree=()=>VectorConstructionChallenge();
 return {tree,state:()=>state,cancel,html:()=>renderToStaticMarkup(tree()),
  input(axis:0|1,value:string){elements(tree(),"input")[axis].onChange!({target:{value}});},
  check(){elements(tree(),"form")[0].onSubmit!({preventDefault:vi.fn()});},
  button(label:string){elements(tree(),"button").find(b=>b.children===label)!.onClick!();},
  drag(x:number,y:number){tree();vi.mocked(useCoordinateDrag).mock.calls.at(-1)![0].onChange({x,y});},
 };
}
describe("Focused construction challenge",()=>{
 it("renders a non-solution, one current arrow, native inputs and no unsolicited hint or answer feedback",()=>{
  const html=renderToStaticMarkup(<VectorConstructionChallenge/>);
  expect(html).toContain('Your vector: (1, 1).');
  expect((html.match(/class="vector-arrow-line"/g)??[])).toHaveLength(1);
  expect(html).not.toContain('dv-target');expect(html).not.toContain('Check each axis separately');
  expect(html).toContain('min="-5" max="5" step="1"');
  expect(html).toContain('>Check construction</button>');expect(html).toContain('>Show hint</button>');
  expect(html).toContain('aria-live="polite" aria-atomic="true"></div>');
 });
 it("synchronizes entry, drag geometry and feedback across unlimited checks",()=>{
  const a=activity();a.check();expect(a.html()).toContain('Not yet.');
  a.input(0,"3");a.input(1,"2");expect(a.html()).not.toContain('Not yet.');
  expect(a.html()).toContain('cx="245" cy="120"');a.check();expect(a.html()).toContain('Correct.');
  a.drag(-1.8,9);expect(a.state().inputs).toEqual({x:"-2",y:"5"});expect(a.html()).not.toContain('Correct.');
  expect(elements(a.tree(),"input").map(i=>i.value)).toEqual(["-2","5"]);
  a.check();expect(a.html()).toContain('Not yet.');expect(a.cancel).toHaveBeenCalled();
 });
 it("retains last valid geometry for invalid text and associates the input error",()=>{
  const a=activity();a.input(0,"");
  expect(a.state().vector).toEqual({x:1,y:1});expect(a.html()).toContain('aria-invalid="true"');
  expect(a.html()).toContain('The diagram keeps the last valid value.');
  a.check();expect(a.html()).toContain('Enter integer components from −5 to 5 before checking.');
  a.input(0,"-3");expect(a.html()).not.toContain('aria-invalid="true"');
 });
 it("opens hints only on request and resets vector, inputs, feedback and hint visibility",()=>{
  const a=activity();a.button("Show hint");expect(a.html()).toContain('Check each axis separately');
  expect(a.html()).toContain('aria-expanded="true"');
  a.input(0,"3");a.check();a.button("Reset");
  expect(a.state()).toEqual(createConstructionChallengeState());expect(a.html()).not.toContain('Check each axis separately');
 });
 it("renders zero as one point without a target or invented arrowhead",()=>{
  const a=activity();a.drag(0,0);const html=a.html();
  expect(html).not.toContain('<marker');expect(html).toContain('>v = 0</text>');
  expect((html.match(/class="point-marker-dot"/g)??[])).toHaveLength(1);
 });
 it("cancels hidden-phase dragging without dispatching mathematical updates and disconnects on cleanup",()=>{
  const a=activity();a.drag(2,-3);
  const parent={parentElement:null};const root={parentElement:parent,closest:vi.fn(()=>null as object|null)};
  vi.mocked(useRef).mockReturnValue({current:root});
  let effect:(()=>void|(()=>void))|undefined, notify=()=>{};
  const disconnect=vi.fn(),observe=vi.fn();
  vi.stubGlobal("MutationObserver",class{constructor(callback:()=>void){notify=callback;}observe=observe;disconnect=disconnect;});
  vi.mocked(useEffect).mockImplementation(callback=>{effect=callback;});a.tree();
  const cleanup=effect!();a.cancel.mockClear();root.closest.mockReturnValue(parent);notify();
  expect(a.cancel).toHaveBeenCalledOnce();expect(a.state().vector).toEqual({x:2,y:-3});
  expect(observe).toHaveBeenCalledWith(parent,{attributes:true,attributeFilter:["hidden"]});
  root.closest.mockReturnValue(null);notify();expect(a.state().vector).toEqual({x:2,y:-3});
  if(typeof cleanup==="function")cleanup();expect(disconnect).toHaveBeenCalledOnce();
 });
 it("assigns unique control and heading IDs to independent mounted instances",()=>{
  const html=renderToStaticMarkup(<><VectorConstructionChallenge/><VectorConstructionChallenge/></>);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);expect(new Set(ids).size).toBe(ids.length);
 });
});
