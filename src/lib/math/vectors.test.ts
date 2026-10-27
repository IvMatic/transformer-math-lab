
import { describe, expect, it } from "vitest";
import {
  vectorMagnitude,
  addVectors,
} from "./vectors";

describe("Vector mathematics", () => {
  it("calculates a 3-4-5 vector magnitude", () => {
    const result = vectorMagnitude({ x: 3, y: 4 });

    expect(result).toBe(5);
  });

  it("handles negative vector components", () => {
    const result = vectorMagnitude({ x: -3, y: -4 });

    expect(result).toBe(5);
  });

  it("calculates the zero vector magnitude", () => {
    const result = vectorMagnitude({ x: 0, y: 0 });

    expect(result).toBe(0);
  });

  it("adds two vectors component by component", () => {
    const result = addVectors(
      { x: 2, y: 3 },
      { x: -1, y: 4 }
    );

    expect(result).toEqual({ x: 1, y: 7 });
  });
});
