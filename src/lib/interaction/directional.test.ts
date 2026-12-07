import { describe, expect, it } from "vitest";
import { directionForKey, directionalDisplacement, type Direction } from "./directional";

describe("Directional interaction intent", () => {
  it.each([
    ["ArrowUp", "up", 0, 1], ["ArrowLeft", "left", -1, 0],
    ["ArrowDown", "down", 0, -1], ["ArrowRight", "right", 1, 0],
  ] as const)("maps %s into Cartesian %s displacement", (key, direction, x, y) => {
    expect(directionForKey(key)).toBe(direction);
    for (const step of [0.1, 0.25, 2]) expect(directionalDisplacement(direction, step)).toEqual({ x: x * step || 0, y: y * step || 0 });
  });
  it.each(["Tab", "Escape", "Enter", " ", "w"])("does not claim key %s", key => {
    expect(directionForKey(key)).toBeNull();
  });
  it.each([0, -1, NaN, Infinity, -Infinity])("rejects invalid step %s", step => {
    expect(() => directionalDisplacement("up", step)).toThrow(RangeError);
  });
  it("rejects unknown directions and returns fresh deterministic displacements", () => {
    expect(() => directionalDisplacement("diagonal" as Direction, 1)).toThrow(RangeError);
    const first = directionalDisplacement("right", 0.5);
    expect(directionalDisplacement("right", 0.5)).toEqual(first);
    expect(directionalDisplacement("right", 0.5)).not.toBe(first);
  });
});
