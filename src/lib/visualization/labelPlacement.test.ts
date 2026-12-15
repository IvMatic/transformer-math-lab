import { describe, expect, it } from "vitest";
import { placePointLabels, type PointLabelRequest, type SvgArrowObstacle, type SvgBox } from "./labelPlacement";

const bounds = { left: 0, top: 0, right: 200, bottom: 200 };
const label: PointLabelRequest = { id: "A", center: { u: 100, v: 100 }, radius: 5, width: 16, ascent: 14, descent: 4 };
const arrow = (u: number, v: number): SvgArrowObstacle => ({ start: label.center, end: { u, v }, strokeWidth: 3.5, headLength: 17.5, headWidth: 17.5 });
const overlaps = (a: SvgBox, b: SvgBox) => a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top;
function inside(box: SvgBox) {
  expect(box.left).toBeGreaterThanOrEqual(0); expect(box.top).toBeGreaterThanOrEqual(0);
  expect(box.right).toBeLessThanOrEqual(200); expect(box.bottom).toBeLessThanOrEqual(200);
}

describe("SVG point-label placement", () => {
  it("preserves the existing above-marker baseline when clear, without input mutation", () => {
    const request = Object.freeze({ ...label, center: Object.freeze({ ...label.center }) });
    const result = placePointLabels(Object.freeze([request]), { bounds });
    expect(result).toEqual([{ id: "A", position: { u: 100, v: 83 }, box: { left: 92, right: 108, top: 69, bottom: 87 }, fallback: false }]);
    expect(request.center).toEqual({ u: 100, v: 100 });
    expect(placePointLabels([request], { bounds })).toEqual(result);
  });
  it("moves A to the right of an upward shaft instead of letting the line cross the whole text box", () => {
    const [result] = placePointLabels([label], { bounds, arrows: [arrow(100, 20)] });
    expect(result.position).toEqual({ u: 119, v: 105 });
    expect(result.box).toEqual({ left: 111, right: 127, top: 91, bottom: 109 });
    expect(result.fallback).toBe(false);
  });
  it.each([[180, 100], [20, 100], [100, 180]])("keeps a safe preferred initial label for vector toward (%s,%s)", (u, v) => {
    const [result] = placePointLabels([label], { bounds, arrows: [arrow(u, v)] });
    expect(result.position).toEqual({ u: 100, v: 83 }); expect(result.fallback).toBe(false);
  });
  it("protects an ending-point label from a downward shaft and arrowhead", () => {
    const end = { ...label, id: "B", center: { u: 100, v: 180 } };
    const [result] = placePointLabels([end], { bounds, arrows: [arrow(100, 180)] });
    expect(result.position).toEqual({ u: 119, v: 185 }); expect(result.fallback).toBe(false); inside(result.box);
  });
  it.each([[160, 40], [40, 40], [160, 160], [40, 160]])("avoids diagonal geometry toward (%s,%s)", (u, v) => {
    const [result] = placePointLabels([label], { bounds, arrows: [arrow(u, v)] });
    inside(result.box); expect(result.fallback).toBe(false);
    // Independent diagonal-line check: a box overlapping the finite segment's
    // extent must lie wholly on one side of its supporting line.
    const b = result.box;
    if (overlaps(b, { left: Math.min(100, u), right: Math.max(100, u), top: Math.min(100, v), bottom: Math.max(100, v) })) {
      const signs = [[b.left, b.top], [b.right, b.top], [b.right, b.bottom], [b.left, b.bottom]]
        .map(([x, y]) => (u - 100) * (y - 100) - (v - 100) * (x - 100));
      expect(signs.every(n => n > 0) || signs.every(n => n < 0)).toBe(true);
    }
  });
  it("accounts for arrowhead area even when the shaft does not intersect the label", () => {
    const near = { ...label, center: { u: 117.5, v: 79 }, radius: 2 };
    const geometry = { ...arrow(100, 80), start: { u: 100, v: 20 } };
    const [withHead] = placePointLabels([near], { bounds, arrows: [geometry] });
    const [shaftOnly] = placePointLabels([near], { bounds, arrows: [{ ...geometry, headLength: 0, headWidth: 0 }] });
    expect(shaftOnly.position).toEqual({ u: 117.5, v: 65 });
    expect(withHead.position).toEqual({ u: 133.5, v: 84 }); expect(withHead.fallback).toBe(false);
  });
  it.each([[100, 100], [100.000000000001, 100], [105, 100]])("handles zero and short arrows toward (%s,%s) deterministically", (u, v) => {
    const result = placePointLabels([label], { bounds, arrows: [arrow(u, v)] });
    expect(result).toEqual(placePointLabels([label], { bounds, arrows: [arrow(u, v)] }));
    expect(Object.values(result[0].position).every(Number.isFinite)).toBe(true); inside(result[0].box);
    expect(result[0].fallback).toBe(false);
  });
  it.each([[2, 2], [198, 2], [2, 198], [198, 198]])("keeps the complete label inside the viewBox near (%s,%s)", (u, v) => {
    const [result] = placePointLabels([{ ...label, center: { u, v } }], { bounds });
    inside(result.box); expect(result.fallback).toBe(false);
  });
  it("separates nearby/coincident labels in stable input order", () => {
    for (const center of [label.center, { u: 115, v: 100 }]) {
      const result = placePointLabels([label, { ...label, id: "B", center }, { ...label, id: "O" }], { bounds });
      expect(result.map(item => item.id)).toEqual(["A", "B", "O"]);
      expect(result.every(item => !item.fallback)).toBe(true);
      for (let i = 0; i < result.length; i++) for (let j = i + 1; j < result.length; j++) expect(overlaps(result[i].box, result[j].box)).toBe(false);
    }
  });
  it("keeps an origin label clear of both a nearby marker and a horizontal arrow", () => {
    const [result] = placePointLabels([{ ...label, id: "O" }], { bounds,
      points: [{ center: { u: 100, v: 75 }, radius: 5 }],
      arrows: [{ ...arrow(180, 100), start: { u: 80, v: 100 } }],
    });
    expect(result.position).toEqual({ u: 100, v: 125 }); expect(result.fallback).toBe(false);
  });
  it("uses the point's visible envelope rather than its center, including coincident larger markers", () => {
    const [result] = placePointLabels([label], { bounds, points: [{ center: label.center, radius: 25 }] });
    expect(result.position).toEqual({ u: 139, v: 105 });
    expect(result.box.left).toBeGreaterThan(128); expect(result.fallback).toBe(false);
  });
  it("returns deterministic flagged fallbacks for impossible geometry or oversized text", () => {
    const options = { bounds, points: [{ center: label.center, radius: 500 }] };
    const a = placePointLabels([label], options);
    expect(a[0].fallback).toBe(true); inside(a[0].box); expect(placePointLabels([label], options)).toEqual(a);
    const [large] = placePointLabels([{ ...label, width: 300, ascent: 300 }], { bounds });
    expect(large.fallback).toBe(true); expect(Object.values(large.position).every(Number.isFinite)).toBe(true);
  });
  it("searches optional larger gaps for dense labels while preserving the original default", () => {
    const points = [
      [100,78],[119,100],[81,100],[100,120],
      [119,80],[81,80],[119,120],[81,120],
    ].map(([u,v]) => ({ center: {u,v}, radius: 4 }));
    expect(placePointLabels([label], {bounds,points})[0].fallback).toBe(true);
    const gaps=Object.freeze([16,32]);
    const result=placePointLabels([label], {bounds,points,additionalGaps:gaps});
    expect(result[0].fallback).toBe(false);inside(result[0].box);
    expect(placePointLabels([label], {bounds,points,additionalGaps:gaps})).toEqual(result);
    expect(placePointLabels([label], {bounds,additionalGaps:gaps})).toEqual(placePointLabels([label], {bounds}));
    expect(label.center).toEqual({u:100,v:100});expect(gaps).toEqual([16,32]);
  });
  it.each([0,-1,NaN,Infinity,-Infinity])("rejects invalid additional label gap %s", gap => {
    expect(() => placePointLabels([label], {bounds,additionalGaps:[gap]})).toThrow(RangeError);
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite geometry %s", value => {
    expect(() => placePointLabels([{ ...label, width: value }], { bounds })).toThrow(RangeError);
    expect(() => placePointLabels([{ ...label, center: { u: value, v: 0 } }], { bounds })).toThrow(RangeError);
    expect(() => placePointLabels([label], { bounds: { ...bounds, top: value } })).toThrow(RangeError);
    expect(() => placePointLabels([label], { bounds, points: [{ center: label.center, radius: value }] })).toThrow(RangeError);
    expect(() => placePointLabels([label], { bounds, arrows: [{ ...arrow(150, 100), headWidth: value }] })).toThrow(RangeError);
  });
  it("rejects invalid dimensions, repeated IDs and overflowing presentation geometry", () => {
    for (const request of [{ ...label, width: 0 }, { ...label, radius: -1 }, { ...label, ascent: 0 }, { ...label, descent: -1 }]) {
      expect(() => placePointLabels([request], { bounds })).toThrow(RangeError);
    }
    expect(() => placePointLabels([label, label], { bounds })).toThrow(RangeError);
    expect(() => placePointLabels([label], { bounds: { ...bounds, right: 0 } })).toThrow(RangeError);
    expect(() => placePointLabels([label], { bounds, clearance: -1 })).toThrow(RangeError);
    expect(() => placePointLabels([label], { bounds, arrows: [{ ...arrow(150, 100), strokeWidth: -1 }] })).toThrow(RangeError);
    expect(() => placePointLabels([{ ...label, center: { u: Number.MAX_VALUE, v: 0 }, radius: Number.MAX_VALUE }], { bounds })).toThrow(RangeError);
  });
});
