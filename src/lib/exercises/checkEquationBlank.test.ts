
import { describe, expect, it } from "vitest";
import { checkEquationBlank } from "./checkEquationBlank";

const blank = {
  id: "test-blank",
  label: "Magnitude",
  correctAnswer: 5,
  hint: "Calculate the square root.",
};

describe("Equation blank checker", () => {
  it("accepts the exact answer", () => {
    expect(checkEquationBlank("5", blank)).toBe(true);
  });

  it("accepts equivalent decimal notation", () => {
    expect(checkEquationBlank("5.0", blank)).toBe(true);
  });

  it("accepts answers within tolerance", () => {
    expect(checkEquationBlank("5.0005", blank)).toBe(true);
  });

  it("rejects incorrect answers", () => {
    expect(checkEquationBlank("6", blank)).toBe(false);
  });

  it("rejects empty answers", () => {
    expect(checkEquationBlank("", blank)).toBe(false);
  });

  it("rejects invalid numbers", () => {
    expect(checkEquationBlank("abc", blank)).toBe(false);
  });
});
