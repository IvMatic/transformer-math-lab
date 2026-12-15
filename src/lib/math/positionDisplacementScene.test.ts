import { describe, expect, it } from "vitest";
import { positionDisplacementScene as scene } from "./positionDisplacementScene";
const A = Object.freeze({ x: -2, y: 3 }), B = Object.freeze({ x: 1, y: 1 });
describe("Shared position/displacement scene", () => {
  it("begins at A, moves directly to B, then reveals the directed arrow", () => {
    expect(scene(A,B,0)).toMatchObject({point:A,showArrow:false,showNotation:false,phase:"movement"});
    expect(scene(A,B,0.125).point).toEqual({x:-0.5,y:2});
    expect(scene(A,B,0.25)).toMatchObject({point:B,showArrow:true,arrow:{start:A,vector:{x:0,y:-0}}});
    expect(scene(A,B,0.325).arrow.vector.x).toBeCloseTo(1.5,12);
    expect(scene(A,B,0.4)).toMatchObject({showNotation:true,arrow:{start:A,end:B,vector:{x:3,y:-2}}});
  });
  it("reveals coordinate differences (3,0), (0,−2), then the complete ordered pair", () => {
    const horizontal=scene(A,B,0.6),vertical=scene(A,B,0.8),final=scene(A,B,1);
    expect(horizontal.construction.horizontal).toMatchObject({start:A,end:{x:1,y:3},progress:1});
    expect(vertical.construction.vertical).toMatchObject({start:{x:1,y:3},end:B,progress:1});
    expect(final).toMatchObject({phase:"notation",showPair:true,point:B,vector:{x:3,y:-2}});
    expect(final.construction.resultant).toMatchObject({start:A,end:B,progress:1});
    // The moving point follows the direct displacement, never the guides.
    for(let i=25;i<=100;i++) expect(scene(A,B,i/100).point).toEqual(B);
  });
  it.each([0.25,0.4,0.6,0.8])("keeps point/arrow motion continuous across boundary %s",u=>{
    const a=scene(A,B,u-1e-10),b=scene(A,B,u+1e-10);
    for(const k of ['x','y'] as const){expect(a.point[k]).toBeCloseTo(b.point[k],7);expect(a.arrow.end[k]).toBeCloseTo(b.arrow.end[k],7);}
  });
  it.each([{x:-3,y:2},{x:3,y:-2},{x:0,y:4},{x:-4,y:0},{x:0,y:0},{x:1.5,y:-0.5}])("preserves signed, zero and fractional geometry %o",v=>{
    const final=scene({x:0,y:0},v,1);
    expect(final.point).toEqual(v);expect(final.arrow.end).toEqual(v);expect(final.vector).toEqual(v);
  });
  it("clamps finite progress, returns independent endpoint copies and is deterministic",()=>{
    expect(scene(A,B,-10)).toEqual(scene(A,B,0));expect(scene(A,B,10)).toEqual(scene(A,B,1));
    expect(scene(A,B,0.8)).toEqual(scene(A,B,0.8));
    const out=scene(A,B,1);out.start.x=9;out.end.y=9;
    expect(A).toEqual({x:-2,y:3});expect(B).toEqual({x:1,y:1});
  });
  it.each([NaN,Infinity,-Infinity])("rejects nonfinite inputs %s",n=>{
    expect(()=>scene(A,B,n)).toThrow(RangeError);expect(()=>scene({x:n,y:0},B,0)).toThrow(RangeError);expect(()=>scene(A,{x:0,y:n},1)).toThrow(RangeError);
  });
});
