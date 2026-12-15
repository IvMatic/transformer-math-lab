import { describe, expect, it } from "vitest";
import { componentConstructionScene as scene, componentsConceptScene as concept } from "./componentConstruction";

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
  it("connects (3,−2), translation, signed/zero examples and a complete static summary", () => {
    expect(concept(0)).toMatchObject({phase:"displacement",vector:{x:3,y:-2},arrowProgress:0});
    expect(concept(0.3).showGuides).toBe(true);expect(concept(0.5).showNotation).toBe(true);
    const t=concept(0.75);expect(t.translatedStart).toEqual({x:-3,y:3});expect(t.vector).toEqual({x:3,y:-2});
    expect(concept(0.85)).toMatchObject({phase:"zero-component",vector:{x:-2,y:0}});
    expect(concept(0.95)).toMatchObject({phase:"zero-vector",vector:{x:0,y:0}});
    expect(concept(1)).toMatchObject({phase:"summary",showTranslation:true,vector:{x:3,y:-2}});
    expect(()=>concept(NaN)).toThrow(RangeError);
  });
});
