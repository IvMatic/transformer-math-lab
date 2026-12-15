import { describe, expect, it } from "vitest";
import { DISPLACEMENT_VALUES, HORIZONTAL_DISPLACEMENT as H, VERTICAL_DISPLACEMENT as V, BOTH_COMPONENTS_DISPLACEMENT as B, REVERSE_DISPLACEMENT as R, MULTIPLE_POINTS_DISPLACEMENT as M, initialDisplacementValues, displacementPrediction, displacementDraftVector, interpolateDisplacementPreview, type DisplacementActivityConfig } from "./displacementActivity";
import { createGroupBState, groupBReady, groupBReducer, groupBFeedback, evaluateGroupB, type GroupBCommand, type GroupBState } from "./vectorComponents";

const send = (s: GroupBState, c: GroupBCommand, config: DisplacementActivityConfig) => groupBReducer(s, { ...c, run: s.run, stage: s.stage }, config);
describe("v2.2 lesson-local displacement configuration and lifecycle", () => {
  it("preserves authored coordinates, questions, fixed zero and deep immutable configuration", () => {
    expect(H.pairs).toEqual([{ id: "journey", start: { x: -1, y: 3 }, target: { x: 2, y: 3 } }]);
    expect(V.pairs).toEqual([{ id: "journey", start: { x: 2, y: 4 }, target: { x: 2, y: 2 } }]);
    expect(initialDisplacementValues(H)).toEqual([null, 0]); expect(initialDisplacementValues(V)).toEqual([0, null]);
    for (const config of [H,V]) {
      expect(Object.isFrozen(config)).toBe(true); expect(Object.isFrozen(config.components)).toBe(true);
      expect(Object.isFrozen(config.pairs[0].start)).toBe(true); expect(Object.isFrozen(config.pairs[0].target)).toBe(true);
      expect(Object.isFrozen(config.pairs)).toBe(true); expect(Object.isFrozen(config.pairs[0])).toBe(true);
    }
  });
  for (const config of [H,V]) it.each(DISPLACEMENT_VALUES)(`${config.id}: exact preview, submission and feedback for %s`, n => {
    const horizontal = config === H;
    let s = createGroupBState("components", config);
    expect(s.draft).toMatchObject({ active: horizontal ? 0 : 1 }); expect(groupBReady(s.draft, config)).toBe(false);
    expect(send(s, { type: "check" }, config)).toBe(s);
    s = send(s, { type: "component", value: n }, config);
    if (s.draft.kind !== "components") throw Error("Expected components");
    const expected = horizontal ? { x: n - 1, y: 3 } : { x: 2, y: n + 4 };
    const preview = displacementPrediction(config, s.draft.values)!;
    expect(preview.vector).toEqual(horizontal ? { x: n, y: 0 } : { x: 0, y: n });
    expect(preview.positions[0].end).toEqual(expected);
    expect(preview).not.toHaveProperty("correct"); expect(s.submission).toBeNull(); expect(groupBFeedback(s, config)).toBeNull();
    expect(groupBReady(s.draft, config)).toBe(true); // Includes explicit zero and wrong answers.
    s = send(s, { type: "check" }, config);
    expect(s.stage).toBe("animating"); expect(s.submission).toMatchObject({ end: expected, correct: n === (horizontal ? 3 : -2) });
    expect(s.submission).toMatchObject(preview); expect(groupBFeedback(s, config)).toBeNull();
    const snapshot = s.submission!;
    expect(Object.isFrozen(snapshot)).toBe(true); expect(Object.isFrozen(preview.positions[0].end)).toBe(true);
    expect(send(s, { type: "component", value: -n }, config)).toBe(s); expect(send(s, { type: "check" }, config)).toBe(s);
    expect(send(s, { type: "finish", id: 99 }, config)).toBe(s);
    s = send(s, { type: "finish", id: snapshot.id }, config); expect(s.submission).toBe(snapshot);
    expect(groupBFeedback(s, config)).not.toBeNull();
    if (!snapshot.correct) {
      const values = s.draft; s = send(s, { type: "retry" }, config);
      expect(s.draft).toBe(values); expect(s.submission).toBeNull(); expect(s.stage).toBe("predict");
    }
    s = send(s, { type: "reset" }, config); expect(s).toEqual({ ...createGroupBState("components", config), run: 1 });
    expect(groupBReducer(s, { type: "finish", id: snapshot.id, stage: "animating", run: 0 }, config)).toBe(s);
  });
  it.each([H,V])("rejects fixed-slot editing, invalid values and malformed incomplete predictions for $id", config => {
    const s = createGroupBState("components", config), fixed = config === H ? 1 : 0;
    expect(send(s, { type: "slot", index: fixed }, config)).toBe(s);
    for (const value of [NaN, Infinity, -Infinity, -4, 4, 0.5]) expect(send(s, { type: "component", value }, config)).toBe(s);
    expect(displacementPrediction(config, [null,null])).toBeNull(); expect(displacementDraftVector(config, [])).toBeNull();
    expect(displacementDraftVector(config, [3,3])).toBeNull();
    expect(() => evaluateGroupB({ kind: "components", values: [null, null], active: 0 }, config)).toThrow(RangeError);
  });
  it("copies shared multi-pair geometry into an immutable snapshot", () => {
    const config: DisplacementActivityConfig = { ...H, pairs: [
      { id: "one", start: { x: -1, y: 3 }, target: { x: 2, y: 3 } },
      { id: "two", start: { x: 0, y: 0 }, target: { x: 3, y: 0 } },
    ] };
    initialDisplacementValues(config);
    const snapshot = displacementPrediction(config, [3,0])!;
    expect(snapshot.positions.map(p => p.end)).toEqual([{x:2,y:3},{x:3,y:0}]);
    expect(evaluateGroupB({kind:"components",values:[3,0],active:0},config).correct).toBe(true);
    expect(Object.isFrozen(snapshot.positions)).toBe(true);
    expect(snapshot.positions[0].start).not.toBe(config.pairs[0].start);
    expect(config.pairs[0].start).toEqual({x:-1,y:3});
  });
  it("rejects inconsistent targets, unsolvable/fixed configurations and nonfinite coordinates", () => {
    expect(() => initialDisplacementValues({ ...H, components: [{kind:"fixed",value:0},{kind:"fixed",value:0}] })).toThrow(RangeError);
    expect(() => initialDisplacementValues({ ...H, components: [{kind:"fixed",value:1},{kind:"editable"}] })).toThrow(RangeError);
    expect(() => initialDisplacementValues({ ...H, pairs: [{id:"bad",start:{x:Infinity,y:0},target:{x:2,y:0}}] })).toThrow(RangeError);
    expect(() => initialDisplacementValues({ ...H, pairs: [{id:"bad",start:{x:0,y:0},target:{x:4,y:0}}] })).toThrow(RangeError);
    expect(() => initialDisplacementValues({ ...H, pairs: [...H.pairs,{id:"other",start:{x:0,y:0},target:{x:1,y:0}}] })).toThrow(RangeError);
  });
});

describe("v2.2 Steps 5–7 exhaustive mathematical predictions", () => {
  const cases = [
    { config: B, starts: [{x:-2,y:0}], targets: [{x:1,y:2}], answer: [3,2] },
    { config: R, starts: [{x:1,y:2}], targets: [{x:-2,y:0}], answer: [-3,-2] },
    { config: M, starts: [{x:-3,y:1},{x:0,y:2},{x:2,y:-3}], targets: [{x:-5,y:4},{x:-2,y:5},{x:0,y:0}], answer: [-2,3] },
  ];
  const choices = DISPLACEMENT_VALUES.flatMap(x => DISPLACEMENT_VALUES.map(y => [x,y] as const));
  for (const {config,starts,targets,answer} of cases) {
    it(`${config.id}: preserves approved coordinates, column order and editable null values`, () => {
      expect(config.pairs.map(p=>p.start)).toEqual(starts);expect(config.pairs.map(p=>p.target)).toEqual(targets);
      expect(config.notation).toBe("column");expect(config.components).toEqual([{kind:"editable"},{kind:"editable"}]);
      expect(config.animatePreview).toBe(true);
      expect(initialDisplacementValues(config)).toEqual([null,null]);
      expect(Object.isFrozen(config)).toBe(true);expect(Object.isFrozen(config.pairs)).toBe(true);
      for (const pair of config.pairs) { expect(Object.isFrozen(pair)).toBe(true);expect(Object.isFrozen(pair.start)).toBe(true);expect(Object.isFrozen(pair.target)).toBe(true); }
    });
    it.each(choices)(`${config.id}: submitted (%s, %s) retains exact consequences`, (x,y) => {
      let state=createGroupBState("components",config);
      state=send(state,{type:"component",value:x},config);
      expect(state.draft).toMatchObject({values:[x,null],active:1});expect(groupBReady(state.draft,config)).toBe(false);
      expect(displacementPrediction(config,[x,null])).toBeNull();
      state=send(state,{type:"component",value:y},config);
      expect(groupBReady(state.draft,config)).toBe(true);expect(state.submission).toBeNull();expect(groupBFeedback(state,config)).toBeNull();
      const expected=starts.map(p=>({x:p.x+x,y:p.y+y}));
      const preview=displacementPrediction(config,[x,y])!;
      expect(preview.vector).toEqual({x,y});expect(preview.positions.map(p=>p.end)).toEqual(expected);expect(preview).not.toHaveProperty("correct");
      state=send(state,{type:"check"},config);const snapshot=state.submission!;
      if(snapshot.kind==="signed")throw Error("Expected displacement");
      expect(snapshot.positions!.map(p=>p.end)).toEqual(expected);expect(snapshot.positions!.map(p=>p.target)).toEqual(targets);
      expect(snapshot.correct).toBe(x===answer[0]&&y===answer[1]);expect(groupBFeedback(state,config)).toBeNull();
      expect(Object.isFrozen(snapshot)).toBe(true);expect(Object.isFrozen(snapshot.vector)).toBe(true);expect(Object.isFrozen(snapshot.positions)).toBe(true);
      for(const p of snapshot.positions!) {expect(Object.isFrozen(p.end)).toBe(true);expect(p.end.x).toBeGreaterThan(-8);expect(p.end.x).toBeLessThan(8);expect(p.end.y).toBeGreaterThan(-8);expect(p.end.y).toBeLessThan(8);}
      expect(send(state,{type:"check"},config)).toBe(state);expect(send(state,{type:"component",value:0},config)).toBe(state);
      expect(send(state,{type:"finish",id:99},config)).toBe(state);
      state=send(state,{type:"finish",id:snapshot.id},config);expect(state.submission).toBe(snapshot);
      expect(groupBFeedback(state,config)).not.toBeNull();
      if(!snapshot.correct){
        const draft=state.draft;state=send(state,{type:"retry"},config);expect(state.draft).toBe(draft);expect(state.submission).toBeNull();
        expect(displacementPrediction(config,[x,y])!.positions.map(p=>p.start)).toEqual(starts);
      }
      state=send(state,{type:"reset"},config);expect(state).toEqual({...createGroupBState("components",config),run:1});
      expect(groupBReducer(state,{type:"finish",id:snapshot.id,run:0,stage:"animating"},config)).toBe(state);
    });
  }
  it("allows both components to be revised independently and isolates configurations", () => {
    let b=createGroupBState("components",B),r=createGroupBState("components",R);
    b=send(send(b,{type:"component",value:3},B),{type:"component",value:0},B);
    b=send(send(b,{type:"slot",index:0},B),{type:"component",value:-3},B);expect(b.draft).toMatchObject({values:[-3,0]});
    b=send(send(b,{type:"slot",index:1},B),{type:"component",value:2},B);expect(b.draft).toMatchObject({values:[-3,2]});
    expect(r).toEqual(createGroupBState("components",R));
  });
});

describe("Display-only displacement preview interpolation", () => {
  const changes = DISPLACEMENT_VALUES.flatMap(from => DISPLACEMENT_VALUES.map(to => [from,to] as const));
  it.each(changes)("linearly transitions %s to %s on either axis", (from,to) => {
    for (const axis of ["x","y"] as const) {
      const a=Object.freeze({x:axis==="x"?from:0,y:axis==="y"?from:0});
      const b=Object.freeze({x:axis==="x"?to:0,y:axis==="y"?to:0});
      for (const [u,eased] of [[0,0],[0.25,0.25],[0.5,0.5],[0.75,0.75],[1,1]]) {
        expect(interpolateDisplacementPreview(a,b,u)).toEqual({x:a.x+(b.x-a.x)*eased,y:a.y+(b.y-a.y)*eased});
      }
      expect(interpolateDisplacementPreview(a,b,-1)).toEqual(a);expect(interpolateDisplacementPreview(a,b,2)).toEqual(b);
      expect(a[axis]).toBe(from);expect(b[axis]).toBe(to);
    }
  });
  it("returns exact endpoints for fractional interruptions and represents a reversal through zero",()=>{
    const from={x:0.123456789012345,y:0},to={x:-3,y:0};
    expect(interpolateDisplacementPreview(from,to,1)).toEqual(to);
    expect(interpolateDisplacementPreview({x:3,y:0},{x:-3,y:0},0.5)).toEqual({x:0,y:0});
    expect(interpolateDisplacementPreview(from,to,0.4)).toEqual(interpolateDisplacementPreview(from,to,0.4));
    for(const n of [NaN,Infinity,-Infinity]) {
      expect(()=>interpolateDisplacementPreview(from,to,n)).toThrow(RangeError);
      expect(()=>interpolateDisplacementPreview({x:n,y:0},to,1)).toThrow(RangeError);
      expect(()=>interpolateDisplacementPreview(from,{x:0,y:n},0)).toThrow(RangeError);
    }
  });
});
