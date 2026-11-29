import { describe, expect, it } from "vitest";
import { checkVectorConstruction as check, constrainConstructionVector as constrain, parseConstructionComponent as parse,
  createConstructionChallengeState as initial, constructionChallengeReducer as reduce } from "./vectorConstructionChallenge";

describe("Vector construction challenge mathematics and state", () => {
  it("starts with the non-solution (1,1)", () => {
    expect(initial()).toEqual({ vector: { x: 1, y: 1 }, inputs: { x: "1", y: "1" }, feedback: null });
    expect(check(initial().vector).correct).toBe(false);
  });
  it.each([[3,2,true], [2,3,false], [-3,2,false], [0,0,false], [5,-5,false]])(
    "checks (%s,%s) by exact components", (x,y,correct) => {
      expect(check({x:x as number,y:y as number}).correct).toBe(correct);
    });
  it.each(["", " ", "-", "1.5", "6", "-6", "NaN", "Infinity", "1e309", "abc"])("rejects invalid entry %s", input => {
    expect(parse(input)).toBeNull();
    const before=initial(); const next=reduce(before,{type:"input",axis:"x",value:input});
    expect(next.vector).toEqual(before.vector);
    expect(next.inputs.x).toBe(input);
    expect(reduce(next,{type:"check"}).feedback?.correct).toBe(false);
  });
  it.each(["-5","0","-0","3","5"])("accepts integer entry %s", input => {
    expect(parse(input)).toBe(Number(input)||0);
    expect(reduce(initial(),{type:"input",axis:"x",value:input}).vector.x).toBe(Number(input)||0);
  });
  it("synchronizes drag and numerical entry while invalidating both correct and incorrect feedback", () => {
    let s=reduce(initial(),{type:"check"}); expect(s.feedback?.correct).toBe(false);
    s=reduce(s,{type:"input",axis:"x",value:"3"}); expect(s.feedback).toBeNull();
    s=reduce(s,{type:"input",axis:"y",value:"2"});
    s=reduce(s,{type:"check"}); expect(s.feedback?.correct).toBe(true);
    s=reduce(s,{type:"drag",vector:{x:-2.2,y:7}});
    expect(s.vector).toEqual({x:-2,y:5}); expect(s.inputs).toEqual({x:"-2",y:"5"}); expect(s.feedback).toBeNull();
    s=reduce(s,{type:"input",axis:"x",value:""});
    s=reduce(s,{type:"drag",vector:{x:3,y:2}});
    expect(s.inputs).toEqual({x:"3",y:"2"});
  });
  it("clears submitted success even for an invalid draft and resets all answer state", () => {
    const correct=reduce(reduce(initial(),{type:"drag",vector:{x:3,y:2}}),{type:"check"});
    const draft=reduce(correct,{type:"input",axis:"y",value:"2.5"});
    expect(draft.feedback).toBeNull(); expect(draft.vector).toEqual(correct.vector);
    expect(reduce(draft,{type:"check"}).feedback?.correct).toBe(false);
    expect(reduce(draft,{type:"reset"})).toEqual(initial());
  });
  it("allows unlimited checks and does not mutate prior state", () => {
    const before=initial(); Object.freeze(before.vector); Object.freeze(before.inputs); Object.freeze(before);
    let current=before;
    for(let i=0;i<20;i++) current=reduce(current,{type:"check"});
    expect(current.feedback?.correct).toBe(false); expect(before).toEqual(initial());
    expect(reduce(current,{type:"drag",vector:{x:3,y:2}}).feedback).toBeNull();
  });
  it("preserves the existing snapping/clamping policy and handles signed zero", () => {
    expect(constrain({x:-100,y:100})).toEqual({x:-5,y:5});
    expect(constrain({x:-1.5,y:2.6})).toEqual({x:-1,y:3});
    expect(Object.is(constrain({x:-0.1,y:0}).x,-0)).toBe(false);
  });
  it.each([NaN,Infinity,-Infinity])("rejects nonfinite geometry %s", x => {
    expect(()=>constrain({x,y:1})).toThrow(RangeError);
    expect(()=>check({x:1,y:x})).toThrow(RangeError);
  });
  it.each([{x:3.1,y:2},{x:6,y:2}])("rejects invalid checker input %o", v => expect(()=>check(v)).toThrow(RangeError));
});
