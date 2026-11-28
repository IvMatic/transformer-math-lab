import { describe, expect, it } from "vitest";
import { generateTicks, MAX_TICKS_PER_AXIS } from "./ticks";

describe("Cartesian grid ticks", () => {
  it("generates a symmetric domain including both bounds and one zero", () => {
    expect(generateTicks(-3, 3, 1)).toEqual([-3, -2, -1, 0, 1, 2, 3]);
  });
  it("generates asymmetric domains at multiples of the interval", () => {
    expect(generateTicks(-2.3, 4.7, 2)).toEqual([-2, 0, 2, 4]);
  });
  it("handles positive domains excluding zero", () => {
    expect(generateTicks(2, 5, 1)).toEqual([2, 3, 4, 5]);
  });
  it("handles negative domains excluding zero", () => {
    expect(generateTicks(-5, -2, 1)).toEqual([-5, -4, -3, -2]);
  });
  it("returns no ticks when no interval multiple belongs to the domain", () => {
    expect(generateTicks(0.1, 0.2, 1)).toEqual([]);
  });
  it("supports fractional intervals without decimal accumulation noise", () => {
    expect(generateTicks(-0.3, 0.3, 0.1)).toEqual([-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3]);
  });
  it("accepts floating-point boundary noise", () => {
    expect(generateTicks(0.1 + 0.2, 0.6, 0.1)).toEqual([0.3, 0.4, 0.5, 0.6]);
  });
  it("does not include materially outside ticks", () => {
    expect(generateTicks(0.300001, 0.599999, 0.1)).toEqual([0.4, 0.5]);
  });
  it("normalizes negative zero", () => {
    const ticks = generateTicks(-0.05, 0.05, 0.1);
    expect(ticks).toEqual([0]);
    expect(Object.is(ticks[0], -0)).toBe(false);
  });
  it("supports small scientific-notation intervals", () => {
    expect(generateTicks(-2e-12, 2e-12, 1e-12)).toEqual([-2e-12, -1e-12, 0, 1e-12, 2e-12]);
  });
  it("supports large representable values", () => {
    expect(generateTicks(1e12, 1e12 + 2, 1)).toEqual([1e12, 1e12 + 1, 1e12 + 2]);
  });
  it.each([0, -0, -1, NaN, Infinity, -Infinity])("rejects interval %s", (interval) => {
    expect(() => generateTicks(-1, 1, interval)).toThrow(RangeError);
  });
  it.each([
    [0, 0], [2, 1], [NaN, 1], [0, NaN], [-Infinity, 1], [0, Infinity],
    [-Number.MAX_VALUE, Number.MAX_VALUE],
  ])("rejects domain [%s, %s]", (min, max) => {
    expect(() => generateTicks(min, max, 1)).toThrow(RangeError);
  });
  it("accepts exactly the tick-count limit", () => {
    expect(generateTicks(0, MAX_TICKS_PER_AXIS - 1, 1)).toHaveLength(MAX_TICKS_PER_AXIS);
  });
  it("rejects excessive tick counts before generating them", () => {
    expect(() => generateTicks(0, MAX_TICKS_PER_AXIS, 1)).toThrow(/At most/);
    expect(() => generateTicks(-1, 1, 1e-12)).toThrow(/At most/);
  });
  it("rejects overflowed or unsafe tick indices", () => {
    expect(() => generateTicks(0, 1, Number.MIN_VALUE)).toThrow(/precision/);
    expect(() => generateTicks(1e16, 1e16 + 100, 1)).toThrow(/precision/);
  });
  it("rejects spacing lost by display precision instead of duplicating labels", () => {
    expect(() => generateTicks(1e15, 1e15 + 2, 1)).toThrow(/precision/);
  });
});
