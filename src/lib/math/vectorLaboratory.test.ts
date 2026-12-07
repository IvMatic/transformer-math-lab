import { describe, expect, it } from "vitest";
import { constrainLaboratoryVector, vectorLaboratoryReducer } from "./vectorLaboratory";
import { vectorDirection, vectorMagnitude } from "./vectors";

describe("Vector laboratory mathematical state", () => {
  it("initializes a fresh vector without mutating supplied configuration", () => {
    const initial = Object.freeze({ x: 3, y: 2 });
    expect(constrainLaboratoryVector(initial)).toEqual(initial);
    expect(constrainLaboratoryVector(initial)).not.toBe(initial);
  });
  it("clamps and discretizes pointer coordinates to the laboratory domain", () => {
    expect(vectorLaboratoryReducer({ x: 0, y: 0 }, { type: "set", vector: { x: -9, y: 10 } }))
      .toEqual({ x: -5, y: 5 });
    expect(constrainLaboratoryVector({ x: 1.23, y: -2.76 })).toEqual({ x: 1.2, y: -2.8 });
  });
  it("keeps decimal state clean and normalizes negative zero", () => {
    expect(constrainLaboratoryVector({ x: 0.1 + 0.2, y: -0.01 })).toEqual({ x: 0.3, y: 0 });
  });
  it("uses the existing grid rounding tie policy toward positive infinity", () => {
    expect(constrainLaboratoryVector({ x: 1.25, y: -1.25 })).toEqual({ x: 1.3, y: -1.2 });
  });
  it("updates the horizontal slider without losing the vertical component", () => {
    expect(vectorLaboratoryReducer({ x: 3, y: 2 }, { type: "component", axis: "x", value: -4 }))
      .toEqual({ x: -4, y: 2 });
  });
  it("updates the vertical slider without losing the horizontal component", () => {
    expect(vectorLaboratoryReducer({ x: -4, y: 2 }, { type: "component", axis: "y", value: -1.5 }))
      .toEqual({ x: -4, y: -1.5 });
  });
  it("derives notation components, magnitude and direction from the same updated vector", () => {
    const vector = vectorLaboratoryReducer({ x: 3, y: 2 }, { type: "set", vector: { x: -3, y: -4 } });
    expect(vector).toEqual({ x: -3, y: -4 });
    expect(vectorMagnitude(vector)).toBe(5);
    expect(vectorDirection(vector)! * 180 / Math.PI).toBeCloseTo(233.130102354156, 10);
  });
  it("supports zero with magnitude zero and undefined direction", () => {
    const vector = vectorLaboratoryReducer({ x: 3, y: 2 }, { type: "set", vector: { x: 0, y: 0 } });
    expect(vectorMagnitude(vector)).toBe(0);
    expect(vectorDirection(vector)).toBeNull();
  });
  it("resets after mixed pointer and slider updates to the supplied initial state", () => {
    const initialVector = Object.freeze({ x: -1.5, y: 2.3 });
    const start = constrainLaboratoryVector(initialVector);
    let vector = vectorLaboratoryReducer(start, { type: "set", vector: { x: 9, y: 2 } });
    vector = vectorLaboratoryReducer(vector, { type: "component", axis: "y", value: -4.7 });
    vector = vectorLaboratoryReducer(vector, { type: "reset", initialVector });
    expect(vector).toEqual(start);
    expect(initialVector).toEqual({ x: -1.5, y: 2.3 });
  });
  it("applies the same normalization to initialization and reset", () => {
    const initialVector = { x: 9, y: -0.001 };
    expect(vectorLaboratoryReducer({ x: 1, y: 1 }, { type: "reset", initialVector }))
      .toEqual(constrainLaboratoryVector(initialVector));
  });
  it.each([NaN, Infinity, -Infinity])("rejects invalid mathematical input %s without changing existing state", (value) => {
    const vector = Object.freeze({ x: 3, y: 2 });
    expect(() => constrainLaboratoryVector({ x: value, y: 0 })).toThrow(RangeError);
    expect(() => constrainLaboratoryVector({ x: 0, y: value })).toThrow(RangeError);
    expect(() => vectorLaboratoryReducer(vector, { type: "component", axis: "x", value })).toThrow(RangeError);
    expect(vector).toEqual({ x: 3, y: 2 });
  });
});
