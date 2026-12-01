import { describe, expect, it } from "vitest";
import { COEFFICIENT_TARGET, createVectorCoefficientState as initial, checkVectorCoefficients as check, vectorCoefficientReducer as reduce } from "./vectorCoefficients";

describe("Fixed-target coefficient completion", () => {
  it("initializes empty answers and no submitted geometry or feedback", () => {
    expect(initial()).toEqual({ inputs: { a: "", b: "" }, submission: null });
    expect(Object.isFrozen(COEFFICIENT_TARGET)).toBe(true);
  });
  it.each([
    ["-3", "4", true], ["3", "4", false], ["-3", "-4", false],
    ["4", "-3", false], ["0", "0", false], ["-5", "5", false], ["5", "-5", false],
  ])("constructs and checks integer coefficients (%s,%s)", (a, b, correct) => {
    const result = check({ a: a as string, b: b as string });
    expect(result.vector).toEqual({ x: Number(a), y: Number(b) });
    expect(result.correct).toBe(correct);
  });
  it("provides meaningful component-specific feedback", () => {
    expect(check({ a: "-3", b: "0" }).feedback).toContain("horizontal component matches");
    expect(check({ a: "0", b: "4" }).feedback).toContain("vertical component matches");
    expect(check({ a: "0", b: "0" }).feedback).toContain("Neither component matches");
  });
  it.each(["", " ", "-", "abc", "1.5", "-6", "6", "NaN", "Infinity", "-Infinity", "1e309"])(
    "rejects invalid coefficient %s without constructing geometry", value => {
      for (const inputs of [{ a: value, b: "4" }, { a: "-3", b: value }]) {
        expect(check(inputs)).toEqual({ vector: null, correct: false, feedback: "Enter both coefficients as integers from −5 to 5." });
      }
    }
  );
  it("normalizes signed zero and accepts equivalent integer notation", () => {
    expect(check({ a: "-0", b: "0" }).vector).toEqual({ x: 0, y: 0 });
    expect(check({ a: "-3.0", b: "4.0" }).correct).toBe(true);
  });
  it("clears submitted geometry and feedback on every edit, including invalid drafts", () => {
    let s = reduce(initial(), { type: "input", coefficient: "a", value: "-3" });
    s = reduce(s, { type: "input", coefficient: "b", value: "4" });
    const submitted = reduce(s, { type: "check" });
    expect(submitted.submission?.correct).toBe(true);
    for (const value of ["-3", "2", "", "1.5"]) {
      const next = reduce(submitted, { type: "input", coefficient: "a", value });
      expect(next.submission).toBeNull();
      expect(submitted.submission?.vector).toEqual(COEFFICIENT_TARGET);
    }
  });
  it("supports unlimited attempts, reset and independent immutable state", () => {
    const before = initial(); Object.freeze(before.inputs); Object.freeze(before);
    let s = before;
    for (let i = 0; i < 20; i++) s = reduce(s, { type: "check" });
    expect(s.submission?.vector).toBeNull();
    expect(before).toEqual(initial());
    expect(reduce(s, { type: "reset" })).toEqual(initial());
    expect(check(Object.freeze({ a: "-3", b: "4" }))).toEqual(check({ a: "-3", b: "4" }));
  });
});
