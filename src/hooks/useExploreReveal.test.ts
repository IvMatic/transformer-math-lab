import { mathematicalMovementDuration } from "../lib/animation/mathematicalTiming";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { useAnimationPlayback } from "./useAnimationPlayback";
import { useExploreReveal } from "./useExploreReveal";
vi.mock("react", async original => {
  const actual=await original<typeof import('react')>();
  return {...actual,useCallback:vi.fn(actual.useCallback),useEffect:vi.fn(actual.useEffect),useLayoutEffect:vi.fn(actual.useLayoutEffect),useRef:vi.fn(actual.useRef)};
});
vi.mock('./useAnimationPlayback',()=>({useAnimationPlayback:vi.fn()}));
afterEach(()=>{for(const hook of [useCallback,useEffect,useLayoutEffect,useRef,useAnimationPlayback])vi.mocked(hook).mockReset();vi.unstubAllGlobals();});
// Controlled hook slots and browser boundaries, not a React DOM/Strict Mode mount.
function reveal({reduced=false,available=true,durationMs=900}:{reduced?:boolean;available?:boolean;durationMs?:number}={}) {
  const refs:any[]=[],callbacks:{value:any;deps:readonly unknown[]}[]=[];
  let position=0,status:'paused'|'playing'|'completed'='paused',hidden=false,open=true;
  let effect:()=>void|(()=>void),deps:readonly unknown[]|undefined,lastDeps:readonly unknown[]|undefined,cleanup:void|(()=>void);
  const visibility=new Set<()=>void>(),media=new Set<()=>void>(),mutations=new Set<()=>void>();
  const motion={matches:reduced,addEventListener:(_:string,fn:()=>void)=>media.add(fn),removeEventListener:(_:string,fn:()=>void)=>media.delete(fn)};
  const win=available?{matchMedia:()=>motion,requestAnimationFrame:vi.fn(),cancelAnimationFrame:vi.fn()}:{};
  const doc={hidden:false,defaultView:win,addEventListener:(_:string,fn:()=>void)=>visibility.add(fn),removeEventListener:(_:string,fn:()=>void)=>visibility.delete(fn)};
  const node={isConnected:true,ownerDocument:doc,parentElement:null,closest:(s:string)=>s==='dialog'?{open}:hidden?{}:null};
  const player={containerRef:vi.fn(),play:vi.fn(()=>{status='playing';}),pause:vi.fn(()=>{status='paused';}),reset:vi.fn(()=>{position=0;status='paused';}),seek:vi.fn((p:number)=>{position=p;status=p===1?'completed':'paused';}),resume:vi.fn(),replay:vi.fn()};
  let token:string|null='first',staticResult=false,result:ReturnType<typeof useExploreReveal>;
  function render(next=token,staticValue=staticResult) {
    token=next;staticResult=staticValue;let index=0,callbackIndex=0;const layouts:(()=>unknown)[]=[];
    vi.stubGlobal('MutationObserver',class {fn:()=>void;constructor(fn:()=>void){this.fn=fn;}observe(){mutations.add(this.fn);}disconnect(){mutations.delete(this.fn);}});
    vi.mocked(useRef).mockImplementation(((initial:unknown)=>refs[index++]??={current:initial}) as typeof useRef);
    vi.mocked(useCallback).mockImplementation(((fn:any,d:readonly unknown[])=>{const i=callbackIndex++,old=callbacks[i];if(!old||!d.every((v,j)=>Object.is(v,old.deps[j])))callbacks[i]={value:fn,deps:d};return callbacks[i].value;}) as typeof useCallback);
    vi.mocked(useEffect).mockImplementation((fn,d)=>{effect=fn;deps=d;});
    vi.mocked(useLayoutEffect).mockImplementation(fn=>{layouts.push(fn);});
    vi.mocked(useAnimationPlayback).mockReturnValue({...player,position,status});
    result=useExploreReveal(token,durationMs,staticResult);for(const fn of layouts)fn();return result;
  }
  function commit(){render();if(!lastDeps||!deps?.every((d,i)=>Object.is(d,lastDeps![i]))){if(typeof cleanup==='function')cleanup();lastDeps=deps;cleanup=effect();}return render();}
  render();result!.ref(node as unknown as HTMLDivElement);
  return {render,commit,player,media,mutations,visibility,motion,doc,node,
    close(){hidden=true;open=false;for(const fn of mutations)fn();},open(){hidden=false;open=true;for(const fn of mutations)fn();},
    background(){doc.hidden=true;for(const fn of visibility)fn();},foreground(){doc.hidden=false;for(const fn of visibility)fn();},
    reduced(value:boolean){motion.matches=value;for(const fn of media)fn();},
    frame(p:number){position=p;status=p===1?'completed':'playing';return render();},
    replayEffect(){if(typeof cleanup==='function')cleanup();render();cleanup=effect();return render();},
    unmount(){if(typeof cleanup==='function')cleanup();},
  };
}
describe('Authored Explore reveal lifecycle',()=>{
  it('starts once for each submission, retains one timeline, and reports settlement only at completion',()=>{
    const a=reveal();expect(a.commit().settled).toBe(false);expect(a.player.play).toHaveBeenCalledOnce();
    a.commit();a.frame(0.5);a.commit();expect(a.player.play).toHaveBeenCalledOnce();expect(a.render().settled).toBe(false);
    a.frame(1);expect(a.render().settled).toBe(true);
    expect(vi.mocked(useAnimationPlayback).mock.calls.at(-1)![0]).toEqual({durationMs:900,maxFrameMs:100});
  });
  it.each([
    {id:'horizontal-displacement',vector:{x:3,y:0}}, {id:'vertical-displacement',vector:{x:0,y:-2}},
    {id:'both-components',vector:{x:3,y:2}}, {id:'reverse-displacement',vector:{x:-3,y:-2}},
    {id:'multiple-point-displacement',vector:{x:-2,y:3}}, {id:'components-discovery',vector:{x:-2,y:3}},
  ])('forwards distance-based duration to the actual adapter for $id',({id,vector})=>{
    const a=reveal({durationMs:mathematicalMovementDuration(vector)});a.render(id);a.commit();
    const config=vi.mocked(useAnimationPlayback).mock.calls.at(-1)![0];
    expect(config.durationMs).toBeCloseTo(Math.hypot(vector.x,vector.y)*250,10);expect(config.maxFrameMs).toBe(100);
    expect(a.player.play).toHaveBeenCalledOnce();a.unmount();
  });
  it('does not accept an old completed frame as a new submission',()=>{
    const a=reveal();a.commit();a.frame(1);expect(a.render('second').settled).toBe(false);
    expect(a.commit().position).toBe(0);expect(a.render().settled).toBe(false);expect(a.player.play).toHaveBeenCalledTimes(2);
  });
  it.each([{reduced:true},{available:false}])('provides complete static geometry when animation is unavailable: %j',options=>{
    const a=reveal(options);expect(a.commit().settled).toBe(true);expect(a.player.play).not.toHaveBeenCalled();expect(a.player.seek).toHaveBeenCalledWith(1);
  });
  it.each([{reduced:true},{available:false}])('settles discovery Replay to the complete static scene when blocked: %j',options=>{
    const a=reveal(options);a.render('components-discovery-0');a.commit();
    a.render('components-discovery-1');expect(a.commit().settled).toBe(true);
    expect(a.render().position).toBe(1);expect(a.player.play).not.toHaveBeenCalled();a.unmount();
  });
  it('replays a discovery through a new token and cancels its old lifecycle',()=>{
    const a=reveal();a.render('components-discovery-0');a.commit();a.frame(0.5);
    const late=[...a.mutations,...a.media,...a.visibility];
    a.render('components-discovery-1');a.commit();expect(a.player.play).toHaveBeenCalledTimes(2);
    expect(a.render().position).toBe(0);expect(a.mutations.size).toBe(1);
    a.player.seek.mockClear();for(const fn of late)fn();expect(a.player.seek).not.toHaveBeenCalled();
    a.close();expect(a.render().position).toBe(1);a.open();a.commit();expect(a.player.play).toHaveBeenCalledTimes(2);
    a.unmount();expect(a.mutations.size+a.media.size+a.visibility.size).toBe(0);
  });
  it('settles zero-displacement submissions without arbitrary animation',()=>{
    const a=reveal();a.render('zero',true);expect(a.commit().settled).toBe(true);expect(a.player.play).not.toHaveBeenCalled();
  });
  it('settles hidden/closed interruption and never resumes automatically',()=>{
    const a=reveal();a.commit();a.frame(0.4);a.close();expect(a.render().settled).toBe(true);
    a.open();a.commit();expect(a.player.play).toHaveBeenCalledOnce();expect(a.render().position).toBe(1);
  });
  it('settles document visibility and dynamic reduced motion with no automatic resumption',()=>{
    const a=reveal();a.commit();a.background();expect(a.render().settled).toBe(true);a.foreground();a.commit();expect(a.player.play).toHaveBeenCalledOnce();
    const b=reveal();b.commit();b.reduced(true);expect(b.render().settled).toBe(true);b.reduced(false);b.commit();expect(b.player.play).toHaveBeenCalledOnce();
  });
  it('disposes observers/listeners, rejects late callbacks and resets submission identity',()=>{
    const a=reveal();a.commit();const late=[...a.mutations,...a.media,...a.visibility];
    a.render(null);a.commit();expect(a.mutations.size+a.media.size+a.visibility.size).toBe(0);a.player.seek.mockClear();
    a.doc.hidden=true;for(const fn of late)fn();expect(a.player.seek).not.toHaveBeenCalled();expect(a.render().settled).toBe(false);
    a.doc.hidden=false;a.render('next');a.commit();a.unmount();expect(a.mutations.size+a.media.size+a.visibility.size).toBe(0);
  });
  it('settles effect reconnection rather than duplicating playback',()=>{
    const a=reveal();a.commit();expect(a.replayEffect().settled).toBe(true);expect(a.player.play).toHaveBeenCalledOnce();expect(a.mutations.size).toBe(1);
  });
  it('keeps independent instances and guards disconnected or inert workspaces',()=>{
    const a=reveal(),b=reveal();a.commit();b.commit();a.close();expect(a.render().settled).toBe(true);expect(b.render().settled).toBe(false);
    b.node.isConnected=false;expect(b.render().active()).toBe(false);b.unmount();a.unmount();
  });
  it.each(['horizontal-displacement:0:1','vertical-displacement:0:1','both-components:0:1','reverse-displacement:0:1','multiple-point-displacement:0:1'])('settles configured submission %s under reduced motion and visibility interruption',token=>{
    const reduced=reveal({reduced:true});reduced.render(token);expect(reduced.commit().settled).toBe(true);
    expect(reduced.player.play).not.toHaveBeenCalled();expect(reduced.render().position).toBe(1);
    reduced.reduced(false);expect(reduced.commit().position).toBe(1);expect(reduced.player.play).not.toHaveBeenCalled();
    const interrupted=reveal();interrupted.render(token);interrupted.commit();interrupted.frame(0.5);
    interrupted.close();expect(interrupted.render().settled).toBe(true);interrupted.open();
    expect(interrupted.commit().position).toBe(1);expect(interrupted.player.play).toHaveBeenCalledOnce();
    reduced.unmount();interrupted.unmount();
  });
});
