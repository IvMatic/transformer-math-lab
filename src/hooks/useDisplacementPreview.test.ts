import { afterEach, describe, expect, it, vi } from "vitest";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { useAnimationPlayback } from "./useAnimationPlayback";
import { useDisplacementPreview } from "./useDisplacementPreview";
import { MATHEMATICAL_MOVEMENT_SPEED as speed } from "../lib/animation/mathematicalTiming";
import { createPlaybackState, playbackReducer } from "../lib/animation/playback";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useCallback: vi.fn(actual.useCallback), useLayoutEffect: vi.fn(actual.useLayoutEffect), useRef: vi.fn(actual.useRef), useState: vi.fn(actual.useState) };
});
vi.mock("./useAnimationPlayback", () => ({ useAnimationPlayback: vi.fn() }));
afterEach(() => { for (const hook of [useCallback,useLayoutEffect,useRef,useState,useAnimationPlayback]) vi.mocked(hook).mockReset(); vi.unstubAllGlobals(); });
function closeVector(actual: {x:number;y:number}|undefined, expected: {x:number;y:number}) {
  expect(actual!.x).toBeCloseTo(expected.x,12);expect(actual!.y).toBeCloseTo(expected.y,12);
}

// Controlled React commits/browser boundaries, using the real pure playback
// reducer and supplied elapsed milliseconds. This is not a native RAF/DOM mount.
function harness({ reduced = false, available = true } = {}) {
  let vector: {x:number;y:number} | null = null, enabled = true, suspended = false, run = 0;
  let hidden = false, connected = true, version = 0;
  let player = createPlaybackState(), transition: unknown = null;
  const refs: any[] = [], callbacks: any[] = [], prior: any[] = [];
  let effects: {fn:()=>unknown;deps:readonly unknown[]|undefined}[] = [];
  const visibility = new Set<()=>void>(), media = new Set<()=>void>(), mutations = new Set<()=>void>();
  const motion = {matches:reduced,addEventListener:(_:string,fn:()=>void)=>media.add(fn),removeEventListener:(_:string,fn:()=>void)=>media.delete(fn)};
  const doc = {hidden:false,defaultView:available?{matchMedia:()=>motion,requestAnimationFrame:vi.fn(),cancelAnimationFrame:vi.fn()}:{},addEventListener:(_:string,fn:()=>void)=>visibility.add(fn),removeEventListener:(_:string,fn:()=>void)=>visibility.delete(fn)};
  const node = {ownerDocument:doc,parentElement:null};
  let config = {durationMs:1,maxFrameMs:100};
  const update = (action: Parameters<typeof playbackReducer>[1]) => {player=playbackReducer(player,action,config);version++;};
  const playback = {containerRef:vi.fn(),pause:vi.fn(()=>update({type:"pause"})),replay:vi.fn(()=>update({type:"replay"})),reset:vi.fn(()=>update({type:"reset"})),seek:vi.fn((position:number)=>update({type:"seek",position})),play:vi.fn(),resume:vi.fn()};
  const baseRef = vi.fn(),active = () => !hidden && connected && !doc.hidden;
  function render() {
    let refIndex=0,callbackIndex=0;effects=[];
    vi.stubGlobal("MutationObserver",class {fn:()=>void;constructor(fn:()=>void){this.fn=fn;}observe(){mutations.add(this.fn);}disconnect(){mutations.delete(this.fn);}});
    vi.mocked(useRef).mockImplementation(((initial:unknown)=>refs[refIndex++]??={current:initial}) as typeof useRef);
    vi.mocked(useState).mockImplementation((()=>[transition,(next:unknown)=>{transition=next;version++;}]) as typeof useState);
    vi.mocked(useCallback).mockImplementation(((fn:unknown,deps:readonly unknown[])=>{const index=callbackIndex++,old=callbacks[index];if(!old||!deps.every((d,i)=>Object.is(d,old.deps[i])))callbacks[index]={fn,deps};return callbacks[index].fn;}) as typeof useCallback);
    vi.mocked(useLayoutEffect).mockImplementation((fn,deps)=>{effects.push({fn,deps});});
    vi.mocked(useAnimationPlayback).mockImplementation(next=>{
      // Model the real adapter: changed config pauses before the caller starts it.
      useLayoutEffect(()=>{config={durationMs:next.durationMs,maxFrameMs:next.maxFrameMs!};playback.pause();},[next.durationMs,next.maxFrameMs]);
      return {...playback,...player};
    });
    return useDisplacementPreview({vector,enabled,suspended,run,active,baseRef});
  }
  function commit() {
    let result=render(),cycles=0,before:number;
    do {
      before=version;result=render();
      effects.forEach(({fn,deps},i)=>{
        if(!prior[i]||!deps||!deps.every((d,j)=>Object.is(d,prior[i].deps?.[j]))){
          prior[i]?.cleanup?.();prior[i]={deps,cleanup:fn()};
        }
      });
      if(++cycles>10)throw Error("Unexpected layout effect loop");
    } while(version!==before);
    return result;
  }
  const first=render();first.ref(node as unknown as HTMLDivElement);commit();
  return {render,commit,playback,baseRef,doc,media,mutations,visibility,duration:()=>config.durationMs,
    select(next:{x:number;y:number}|null){vector=next;return commit();},
    frame(elapsedMs:number){
      // Supply real capped frames: one long advance would intentionally discard
      // time beyond 100ms. Commit each frame so retargeting uses the displayed value.
      let result=commit();
      for(let remaining=elapsedMs;remaining>0;){const step=Math.min(100,remaining);update({type:"advance",elapsedMs:step});result=commit();remaining-=step;}
      return result;
    },
    suspend(value:boolean){suspended=value;return commit();},
    reset(){run++;vector=null;return commit();},
    enable(value:boolean){enabled=value;return commit();},
    reduced(value:boolean){motion.matches=value;for(const fn of media)fn();return commit();},
    close(){hidden=true;for(const fn of mutations)fn();return commit();},
    open(){hidden=false;return commit();},
    background(){doc.hidden=true;for(const fn of visibility)fn();return commit();},
    foreground(){doc.hidden=false;return commit();},
    reconnect(){for(const old of prior)old?.cleanup?.();prior.length=0;return commit();},
    unmount(){for(const old of prior)old?.cleanup?.();},
  };
}

describe("Retargetable displacement preview through shared playback",()=>{
  it("starts at zero with a distance-based duration, including after the adapter pauses for reconfiguration",()=>{
    const h=harness();expect(h.commit().preview).toBeUndefined();
    expect(h.select({x:3,y:0}).preview?.vector).toEqual({x:0,y:0});
    closeVector(h.frame(h.duration()/4).preview?.vector,{x:0.75,y:0});
    closeVector(h.frame(h.duration()/4).preview?.vector,{x:1.5,y:0});
    closeVector(h.frame(h.duration()/4).preview?.vector,{x:2.25,y:0});
    expect(h.frame(h.duration()/4).preview?.vector).toEqual({x:3,y:0});
    expect(h.playback.replay).toHaveBeenCalledOnce();
    expect(h.duration()).toBeCloseTo(3000/speed,10);
    expect(vi.mocked(useAnimationPlayback).mock.calls.at(-1)![0]).toEqual({durationMs:h.duration(),maxFrameMs:100});
    h.unmount();
  });
  it("retargets rapid selections from the last displayed displacement without a jump",()=>{
    const h=harness();h.select({x:3,y:0});h.frame(h.duration()/4);h.frame(h.duration()/4);
    const displayed=h.commit().preview!.vector;
    const next=h.select({x:-2,y:0});expect(next.preview?.from).toEqual(displayed);expect(next.preview?.vector).toEqual(displayed);
    expect(h.duration()).toBeCloseTo(1000*Math.abs(-2-displayed.x)/speed,10);
    h.frame(h.duration()/4);const middle=h.frame(h.duration()/4).preview!.vector;closeVector(middle,{x:-0.25,y:0});
    expect(h.select({x:1,y:0}).preview?.from).toEqual(middle);
    h.frame(h.duration()/4);h.frame(h.duration()/4);h.frame(h.duration()/4);expect(h.frame(h.duration()/4).preview?.vector).toEqual({x:1,y:0});
    expect(h.playback.replay).toHaveBeenCalledTimes(3);h.unmount();
  });
  it("handles negative and zero selections, same-value rerenders and suspension for Check",()=>{
    const h=harness();h.select({x:0,y:-2});h.frame(h.duration()/4);
    h.suspend(true);expect(h.commit().preview).toBeUndefined();
    expect(h.playback.seek).toHaveBeenLastCalledWith(1);
    expect(h.suspend(false).preview?.vector).toEqual({x:0,y:-2});expect(h.playback.replay).toHaveBeenCalledOnce();
    h.select({x:0,y:0});expect(h.duration()).toBeCloseTo(2000/speed,10);h.frame(h.duration()/4);closeVector(h.frame(h.duration()/4).preview?.vector,{x:0,y:-1});
    h.frame(h.duration()/4);expect(h.frame(h.duration()/4).preview?.vector).toEqual({x:0,y:0});
    h.select({x:0,y:0});expect(h.playback.replay).toHaveBeenCalledTimes(2);h.unmount();
  });
  it("clears preview on reset, cancels playback and rejects old observer callbacks",()=>{
    const h=harness();h.select({x:3,y:0});h.frame(h.duration()/4);const old=[...h.mutations,...h.media,...h.visibility];
    expect(h.reset().preview).toBeUndefined();expect(h.playback.reset).toHaveBeenCalled();
    h.playback.seek.mockClear();for(const fn of old)fn();expect(h.playback.seek).not.toHaveBeenCalled();
    expect(h.select({x:-3,y:0}).preview?.from).toEqual({x:0,y:0});h.unmount();
  });
  it.each([{reduced:true},{available:false}])("uses a complete static alternative: %j",options=>{
    const h=harness(options);expect(h.select({x:0,y:3}).preview?.vector).toEqual({x:0,y:3});
    expect(h.playback.replay).not.toHaveBeenCalled();h.unmount();
  });
  it("settles hidden/document/motion interruptions without automatically resuming",()=>{
    const h=harness();h.select({x:3,y:0});h.frame(h.duration()/4);
    expect(h.close().preview?.vector).toEqual({x:3,y:0});h.open();expect(h.playback.replay).toHaveBeenCalledOnce();
    h.select({x:-2,y:0});expect(h.background().preview?.vector).toEqual({x:-2,y:0});h.foreground();
    h.select({x:1,y:0});expect(h.reduced(true).preview?.vector).toEqual({x:1,y:0});h.reduced(false);
    expect(h.playback.replay).toHaveBeenCalledTimes(3);h.unmount();
  });
  it("keeps refs stable, settles Strict Mode effect reconnection and disposes listeners",()=>{
    const h=harness();const ref=h.select({x:3,y:0}).ref;h.frame(h.duration()/4);expect(h.commit().ref).toBe(ref);
    expect(h.reconnect().preview?.vector).toEqual({x:3,y:0});expect(h.playback.replay).toHaveBeenCalledOnce();
    expect(h.baseRef).toHaveBeenCalledOnce();expect(h.playback.containerRef).toHaveBeenCalledOnce();
    const old=[...h.mutations,...h.media,...h.visibility];h.unmount();
    expect(h.mutations.size+h.media.size+h.visibility.size).toBe(0);
    h.playback.seek.mockClear();for(const fn of old)fn();expect(h.playback.seek).not.toHaveBeenCalled();
  });
  it("does not animate when disabled",()=>{
    const h=harness();h.enable(false);expect(h.select({x:3,y:0}).preview).toBeUndefined();
    expect(h.playback.replay).not.toHaveBeenCalled();h.unmount();
  });
  it("keeps independent preview instances isolated",()=>{
    const a=harness(),b=harness();a.select({x:3,y:0});b.select({x:0,y:-2});
    a.frame(500/speed);closeVector(b.frame(500/speed).preview?.vector,{x:0,y:-0.5});
    expect(a.close().preview?.vector).toEqual({x:3,y:0});
    closeVector(b.commit().preview?.vector,{x:0,y:-0.5});
    a.unmount();b.unmount();
  });
  it("keeps an initial zero prediction static without a meaningless playback loop",()=>{
    const h=harness();expect(h.select({x:0,y:0}).preview?.vector).toEqual({x:0,y:0});
    expect(h.playback.replay).not.toHaveBeenCalled();expect(h.playback.seek).toHaveBeenLastCalledWith(1);h.unmount();
  });
  it("retargets both components from the displayed vector, including a return through zero",()=>{
    const h=harness();h.select({x:3,y:2});h.frame(h.duration()/4);
    const first=h.frame(h.duration()/4).preview!.vector;closeVector(first,{x:1.5,y:1});
    expect(h.select({x:-3,y:2}).preview?.from).toEqual(first);
    h.frame(h.duration()/4);const second=h.frame(h.duration()/4).preview!.vector;closeVector(second,{x:-0.75,y:1.5});
    expect(h.select({x:-3,y:-2}).preview?.from).toEqual(second);
    h.frame(h.duration()/4);h.frame(h.duration()/4);h.frame(h.duration()/4);expect(h.frame(h.duration()/4).preview?.vector).toEqual({x:-3,y:-2});
    h.select({x:3,y:2});h.frame(h.duration()/4);closeVector(h.frame(h.duration()/4).preview?.vector,{x:0,y:0});
    h.unmount();
  });
  it.each(['check','reset','hidden','motion','document'] as const)('safely interrupts a two-component preview: %s',interruption=>{
    const h=harness();h.select({x:-2,y:3});h.frame(h.duration()/4);
    if(interruption==='reset')expect(h.reset().preview).toBeUndefined();
    else if(interruption==='check')expect(h.suspend(true).preview).toBeUndefined();
    else {
      const state=interruption==='hidden'?h.close():interruption==='motion'?h.reduced(true):h.background();
      expect(state.preview?.vector).toEqual({x:-2,y:3});
    }
    h.unmount();expect(h.media.size+h.visibility.size+h.mutations.size).toBe(0);
  });
  it("moves equal mathematical distances over equal elapsed time for short and long previews",()=>{
    const a=harness(),b=harness();a.select({x:1,y:0});b.select({x:3,y:0});
    const first=a.frame(100).preview!.vector,second=b.frame(100).preview!.vector;
    closeVector(first,{x:speed*0.1,y:0});closeVector(second,first);
    expect(b.duration()/a.duration()).toBeCloseTo(3,12);a.unmount();b.unmount();
  });
  it("handles rapid duration changes before a first frame, then continues on the new configuration",()=>{
    const h=harness();h.select({x:1,y:0});const selected=h.select({x:-3,y:0});
    expect(selected.preview?.vector).toEqual({x:0,y:0});expect(h.duration()).toBeCloseTo(3000/speed,10);
    closeVector(h.frame(1000/speed).preview?.vector,{x:-1,y:0});
    const before=h.commit().preview!.vector;h.select({x:2,y:2});
    expect(h.commit().preview?.vector).toEqual(before);
    expect(h.duration()).toBeCloseTo(1000*Math.hypot(2-before.x,2-before.y)/speed,10);
    expect(h.frame(h.duration()).preview?.vector).toEqual({x:2,y:2});h.unmount();
  });
  it("server-renders without browser globals",async()=>{
    const actual=await vi.importActual<typeof import('react')>('react');
    vi.mocked(useCallback).mockImplementation(actual.useCallback);vi.mocked(useLayoutEffect).mockImplementation(actual.useLayoutEffect);
    vi.mocked(useRef).mockImplementation(actual.useRef);vi.mocked(useState).mockImplementation(actual.useState);
    const adapter=await vi.importActual<typeof import('./useAnimationPlayback')>('./useAnimationPlayback');
    vi.mocked(useAnimationPlayback).mockImplementation(adapter.useAnimationPlayback);
    vi.stubGlobal('window',undefined);vi.stubGlobal('document',undefined);
    const {renderToStaticMarkup}=await import('react-dom/server');
    function Example(){
      const preview=useDisplacementPreview({vector:null,enabled:true,suspended:false,run:0,active:()=>false,baseRef:()=>{}});
      return actual.createElement('div',{ref:preview.ref},'Preview');
    }
    expect(renderToStaticMarkup(actual.createElement(Example))).toBe('<div>Preview</div>');
  });
  it("retargets wider addition predictions using displayed distance and retains cleanup",()=>{
    const h=harness();h.select({x:6,y:-6});
    expect(h.duration()).toBeCloseTo(Math.hypot(6,-6)*250,10);
    closeVector(h.frame(h.duration()/2).preview?.vector,{x:3,y:-3});
    const retargeted=h.select({x:-6,y:6});
    closeVector(retargeted.preview?.from,{x:3,y:-3});
    expect(h.duration()).toBeCloseTo(Math.hypot(-9,9)*250,10);
    h.suspend(true);expect(h.commit().preview).toBeUndefined();
    h.unmount();expect(h.media.size+h.visibility.size+h.mutations.size).toBe(0);
  });
});
