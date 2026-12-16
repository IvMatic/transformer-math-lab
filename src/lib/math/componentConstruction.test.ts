import { describe, expect, it } from "vitest";
import { displacementBetween } from "./displacement";
import { mathematicalMovementDuration } from "../animation/mathematicalTiming";
import { componentConstructionScene as scene, componentsConceptScene as concept, equivalentDisplacementScene as equivalent } from "./componentConstruction";

describe("Translated component construction", () => {
  it("constructs actual submitted signed changes horizontally then vertically and reveals their resultant", () => {
    const start = {x:1,y:1}, vector = {x:-6,y:6};
    expect(scene(start,vector,0).point).toEqual(start);
    expect(scene(start,vector,1/6).point).toEqual({x:-2,y:1});
    expect(scene(start,vector,1/3).point).toEqual({x:-5,y:1});
    expect(scene(start,vector,0.5).point).toEqual({x:-5,y:4});
    const end = scene(start,vector,1); expect(end.point).toEqual({x:-5,y:7});
    expect(end.resultant).toMatchObject({start,end:{x:-5,y:7},progress:1});
  });
  it("exhaustively preserves every permitted endpoint and component corner", () => {
    for(let x=-6;x<=6;x++) for(let y=-6;y<=6;y++) {
      const s=scene({x:1,y:1},{x,y},1);
      expect(s.horizontal.end).toEqual({x:1+x,y:1}); expect(s.vertical.end).toEqual({x:1+x,y:1+y});
      expect(s.resultant.end).toEqual({x:1+x,y:1+y});
    }
  });
  it.each([{x:0,y:4},{x:-4,y:0},{x:0,y:0}])("handles zero component geometry %o without inventing motion", vector => {
    const s=scene({x:1,y:1},vector,0.25);
    if(vector.x===0) expect(s.point.x).toBe(1);
    if(vector.y===0) expect(s.point.y).toBe(1);
    expect(scene({x:1,y:1},vector,1).point).toEqual({x:1+vector.x,y:1+vector.y});
  });
  it.each([1/3,2/3])("is continuous at stage boundary %s", u => {
    const a=scene({x:1,y:1},{x:4,y:3},u-1e-10),b=scene({x:1,y:1},{x:4,y:3},u+1e-10);
    expect(a.point.x).toBeCloseTo(b.point.x,7);expect(a.point.y).toBeCloseTo(b.point.y,7);
  });
  it("clamps finite progress, validates invalid input and is deterministic without mutation", () => {
    const start=Object.freeze({x:1,y:1}),v=Object.freeze({x:3,y:-2});
    expect(scene(start,v,-1)).toEqual(scene(start,v,0));expect(scene(start,v,2)).toEqual(scene(start,v,1));
    expect(scene(start,v,0.5)).toEqual(scene(start,v,0.5)); expect(start).toEqual({x:1,y:1});
    for(const n of [NaN,Infinity,-Infinity]) {
      expect(()=>scene(start,v,n)).toThrow(RangeError);expect(()=>scene({x:n,y:0},v,0)).toThrow(RangeError);expect(()=>scene(start,{x:n,y:0},0)).toThrow(RangeError);
    }
    expect(()=>scene({x:Number.MAX_VALUE,y:0},{x:Number.MAX_VALUE,y:0},0)).toThrow(RangeError);
  });
  it("connects all v2.2 examples progressively and settles to three equivalent arrows", () => {
    expect(concept(0)).toMatchObject({phase:"displacement",start:{x:-3,y:1},vector:{x:-2,y:3},arrowProgress:0});
    expect(concept(0.25).showGuides).toBe(true);expect(concept(0.35).showNotation).toBe(true);
    const t=concept(0.53);expect(t.showTranslation).toBe(true);expect(t.translationProgress).toBe(1);
    expect(t.familiar).toEqual([{start:{x:-3,y:1},end:{x:-5,y:4}},{start:{x:0,y:2},end:{x:-2,y:5}},{start:{x:2,y:-3},end:{x:0,y:0}}]);
    for(const p of t.familiar)expect({x:p.end.x-p.start.x,y:p.end.y-p.start.y}).toEqual({x:-2,y:3});
    const reverse=concept(0.65);expect(reverse.reverse).toMatchObject({start:{x:-5,y:4},end:{x:-3,y:1},vector:{x:2,y:-3}});
    expect(concept(0.71)).toMatchObject({phase:"horizontal-only",vector:{x:-2,y:0}});
    expect(concept(0.76)).toMatchObject({phase:"vertical-only",vector:{x:0,y:3}});
    expect(concept(0.82)).toMatchObject({phase:"zero-vector",vector:{x:0,y:0}});
    expect(concept(0.93)).toMatchObject({phase:"fractional",vector:{x:1.5,y:-0.5},arrowProgress:1});
    expect(concept(1)).toMatchObject({phase:"summary",showTranslation:true,translationProgress:1,vector:{x:-2,y:3}});
  });
  it("keeps all concept geometry in the fixed equal-scale domain and never combines unrelated properties",()=>{
    for(let i=0;i<=1000;i++){
      const s=concept(i/1000);
      for(const p of [s.start,s.construction.horizontal.end,s.construction.vertical.end,...s.familiar.flatMap(p=>[p.start,p.end])]){
        expect(Math.abs(p.x)).toBeLessThanOrEqual(6);expect(Math.abs(p.y)).toBeLessThanOrEqual(6);
      }
      if(s.showReverse)expect(s.showTranslation).toBe(false);
      if(s.phase==='zero-vector'){expect(s.showTranslation).toBe(false);expect(s.showReverse).toBe(false);expect(s.construction.point).toEqual({x:0,y:0});}
    }
  });
  it("clamps, rejects nonfinite progress and returns deterministic independent scenes",()=>{
    expect(concept(-1)).toEqual(concept(0));expect(concept(2)).toEqual(concept(1));expect(concept(0.53)).toEqual(concept(0.53));
    for(const n of [NaN,Infinity,-Infinity])expect(()=>concept(n)).toThrow(RangeError);
    const s=concept(1);s.familiar[0].start.x=99;expect(concept(1).familiar[0].start).toEqual({x:-3,y:1});
  });
});

describe("One simultaneous equivalent displacement",()=>{
  const starts=[{x:-3,y:1},{x:0,y:2},{x:2,y:-3}],targets=[{x:-5,y:4},{x:-2,y:5},{x:0,y:0}];
  it.each([0,0.25,0.5,0.75,1])("moves all three points with one position %s",u=>{
    const s=equivalent(u);expect(s.vector).toEqual({x:-2,y:3});expect(s.position).toBe(u);
    expect(s.representatives.map(p=>p.start)).toEqual(starts);expect(s.representatives.map(p=>p.target)).toEqual(targets);
    expect(s.representatives.map(p=>p.point)).toEqual(starts.map(p=>({x:p.x-2*u,y:p.y+3*u})));
    for(const p of s.representatives){expect(p.arrow.end).toEqual(p.point);expect(p.arrow.vector.x).toBeCloseTo(-2*u,14);expect(p.arrow.vector.y).toBeCloseTo(3*u,14);}
  });
  it("clamps, rejects nonfinite inputs and returns deterministic independent geometry",()=>{
    expect(equivalent(-1)).toEqual(equivalent(0));expect(equivalent(2)).toEqual(equivalent(1));expect(equivalent(0.5)).toEqual(equivalent(0.5));
    for(const n of [NaN,Infinity,-Infinity])expect(()=>equivalent(n)).toThrow(RangeError);
    const s=equivalent(1);s.representatives[0].start.x=99;s.representatives[0].target.y=99;
    expect(equivalent(1).representatives[0]).toMatchObject({start:starts[0],target:targets[0],point:targets[0]});
    expect(concept(1).familiar[0]).toEqual({start:starts[0],end:targets[0]});
  });
});

describe("Configurable textbook representatives", () => {
  it("keeps the approved Explore family unchanged when no configuration is supplied", () => {
    const scene = equivalent(1);
    expect(scene.vector).toEqual({ x: -2, y: 3 });
    expect(scene.representatives.map(p => [p.start, p.target])).toEqual([
      [{ x: -3, y: 1 }, { x: -5, y: 4 }], [{ x: 0, y: 2 }, { x: -2, y: 5 }], [{ x: 2, y: -3 }, { x: 0, y: 0 }],
    ]);
  });
  it("all editable half-unit vectors fit the shared plane and have identical motion", () => {
    for (let x = -3; x <= 3; x += 0.5) for (let y = -3; y <= 3; y += 0.5) {
      const vector = Object.freeze({ x, y });
      const starts = [{ x: -3, y: 1 }, { x: 0, y: 2 }, { x: 3, y: -3 }] as const;
      const scene = equivalent(0.5, { vector, starts });
      for (let i = 0; i < 3; i++) {
        const p = scene.representatives[i];
        expect(p.target).toEqual({ x: starts[i].x + x, y: starts[i].y + y });
        expect(p.point).toEqual({ x: starts[i].x + x / 2, y: starts[i].y + y / 2 });
        expect(displacementBetween(p.start, p.target)).toEqual(vector);
        expect(Math.max(Math.abs(p.target.x), Math.abs(p.target.y))).toBeLessThanOrEqual(6);
      }
      expect(mathematicalMovementDuration(scene.vector)).toBe(Math.hypot(x, y) * 250);
    }
  });
  it("translating a representative preserves the vector, including zero and fractional cases", () => {
    for (const vector of [{ x: 0, y: 0 }, { x: 1.5, y: -0.5 }, { x: 2, y: -3 }]) {
      const scene = equivalent(1, { vector, starts: [{ x: 0, y: 0 }, { x: 1, y: 2 }, { x: -2, y: -1 }] });
      for (const p of scene.representatives) expect(displacementBetween(p.start, p.target)).toEqual(vector);
      scene.vector.x = 100;
      expect(vector.x).not.toBe(100);
    }
    expect(() => equivalent(1, { vector: { x: NaN, y: 0 } })).toThrow(RangeError);
  });
});
