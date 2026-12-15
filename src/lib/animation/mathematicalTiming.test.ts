import { describe, expect, it } from "vitest";
import { MATHEMATICAL_MOVEMENT_SPEED as speed, mathematicalMovementDuration as duration } from "./mathematicalTiming";
import { createPlaybackState, playbackReducer } from "./playback";
import { displacementReveal } from "../math/displacement";

describe("Constant mathematical movement speed",()=>{
  it("uses the owner-approved shared speed of 4 units/second",()=>{
    expect(speed).toBe(4.0);
    expect(duration({x:3,y:-2})).toBeCloseTo(250*Math.sqrt(13),10);
  });
  it.each([{x:3,y:0},{x:0,y:-2},{x:3,y:2},{x:-3,y:-2},{x:-2,y:3},{x:1,y:0},{x:1.5,y:-0.5}])("uses Euclidean length for %o",v=>{
    expect(duration(v)).toBeCloseTo(Math.hypot(v.x,v.y)*250,10);
    expect(duration({x:-v.x,y:-v.y})).toBe(duration(v));
  });
  it("gives short, long and diagonal moves equal distance per supplied elapsed time",()=>{
    for(const v of [{x:1,y:0},{x:3,y:0},{x:3,y:-3},{x:-2,y:3}]){
      const config={durationMs:duration(v),maxFrameMs:100};
      let state=playbackReducer(createPlaybackState(),{type:'play'},config);
      for(let i=0;i<2;i++)state=playbackReducer(state,{type:'advance',elapsedMs:100},config);
      const point=displacementReveal({x:0,y:0},v,state.position).end;
      expect(Math.hypot(point.x,point.y)).toBeCloseTo(speed*0.2,12);
    }
  });
  it("supports one configurable positive speed and skips zero without division by zero",()=>{
    expect(duration({x:3,y:4},5)).toBe(1000);expect(duration({x:3,y:4},10)).toBe(500);
    expect(duration({x:0,y:0})).toBe(0);expect(duration({x:-0,y:0})).toBe(0);
  });
  it.each([NaN,Infinity,-Infinity,0,-1])("rejects invalid speed %s even for zero",s=>{
    expect(()=>duration({x:1,y:0},s)).toThrow(RangeError);expect(()=>duration({x:0,y:0},s)).toThrow(RangeError);
  });
  it.each([NaN,Infinity,-Infinity])("rejects nonfinite component %s",n=>{
    expect(()=>duration({x:n,y:0})).toThrow(RangeError);expect(()=>duration({x:0,y:n})).toThrow(RangeError);
  });
  it("rejects unrepresentable length/duration without mutating its input",()=>{
    expect(()=>duration({x:Number.MAX_VALUE,y:Number.MAX_VALUE})).toThrow(RangeError);
    expect(()=>duration({x:Number.MAX_VALUE,y:0},Number.MIN_VALUE)).toThrow(RangeError);
    expect(()=>duration({x:Number.MIN_VALUE,y:0},Number.MAX_VALUE)).toThrow(RangeError);
    const v=Object.freeze({x:-2,y:3});expect(duration(v)).toBe(duration(v));expect(v).toEqual({x:-2,y:3});
  });
});
