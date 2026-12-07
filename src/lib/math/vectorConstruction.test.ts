import { describe, expect, it } from "vitest";
import { vectorConstructionScene as scene } from "./vectorConstruction";
import type { Vector2 } from "./vectors";

const vector = Object.freeze({ x: 3, y: 2 });

describe("Vector construction scene", () => {
  it("starts at the origin with unrevealed mathematical segments", () => {
    expect(scene(vector, 0)).toEqual({
      progress: 0, stage: 0,
      horizontal: { start: { x: 0, y: 0 }, end: { x: 0, y: 0 }, progress: 0 },
      vertical: { start: { x: 3, y: 0 }, end: { x: 3, y: 0 }, progress: 0 },
      resultant: { start: { x: 0, y: 0 }, end: { x: 0, y: 0 }, progress: 0 },
      point: { x: 0, y: 0 },
    });
  });

  it.each([
    [0, 0, 0, 0, 0], [0.5, 1, 0.5, 0, 0], [1, 1, 1, 0, 0],
    [1.5, 2, 1, 0.5, 0], [2, 2, 1, 1, 0], [2.5, 3, 1, 1, 0.5], [3, 3, 1, 1, 1],
  ])("preserves stage and reveal fractions at progress %s", (p, stage, h, k, r) => {
    const s = scene(vector, p);
    expect(s.stage).toBe(stage);
    expect([s.horizontal.progress, s.vertical.progress, s.resultant.progress]).toEqual([h, k, r]);
    expect(s.horizontal.end).toEqual({ x: 3 * h, y: 0 });
    expect(s.vertical.start).toEqual({ x: 3, y: 0 });
    expect(s.vertical.end).toEqual({ x: 3, y: 2 * k });
    expect(s.resultant.end).toEqual({ x: 3 * r, y: 2 * r });
    expect(s.point).toEqual({ x: 3 * h, y: 2 * k });
  });

  it.each([[3, 2], [-3, 2], [3, -2], [-3, -2], [1.25, -2.5], [3, 0], [0, -2], [0, 0]])(
    "finishes with the correct resultant and component path for (%s,%s)", (x, y) => {
      const s = scene({ x, y }, 3);
      expect(s.stage).toBe(3);
      expect(s.horizontal.end).toEqual({ x, y: 0 });
      expect(s.vertical.start).toEqual(s.horizontal.end);
      expect(s.vertical.end).toEqual({ x, y });
      expect(s.resultant.start).toEqual({ x: 0, y: 0 });
      expect(s.resultant.end).toEqual({ x, y });
      expect(s.point).toEqual(s.resultant.end);
      const dx = s.horizontal.end.x - s.horizontal.start.x + s.vertical.end.x - s.vertical.start.x;
      const dy = s.horizontal.end.y - s.horizontal.start.y + s.vertical.end.y - s.vertical.start.y;
      expect({ x: dx, y: dy }).toEqual(s.resultant.end);
    }
  );

  it.each([[3, -2], [-3, 2], [-3, -2], [0.25, -1.5], [0, 2], [-3, 0], [0, 0]])(
    "constructs signed and degenerate geometry continuously for (%s,%s)", (x, y) => {
      expect(scene({ x, y }, 0.5).point).toEqual({ x: x * 0.5 || 0, y: 0 });
      expect(scene({ x, y }, 1.5).point).toEqual({ x: x || 0, y: y * 0.5 || 0 });
      expect(scene({ x, y }, 2.5).resultant.end).toEqual({ x: x * 0.5 || 0, y: y * 0.5 || 0 });
      expect(scene({ x, y }, 2.5).point).toEqual({ x: x || 0, y: y || 0 });
    }
  );

  it.each([1, 2])("has continuous geometry and explicit stage ownership at boundary %s", (boundary) => {
    const epsilon = 1e-9;
    const v = { x: -3, y: 2 };
    const exact = scene(v, boundary);
    const before = scene(v, boundary - epsilon), after = scene(v, boundary + epsilon);
    expect(before.stage).toBe(boundary);
    expect(exact.stage).toBe(boundary);
    expect(after.stage).toBe(boundary + 1);
    for (const s of [before, after]) {
      for (const field of ["horizontal", "vertical", "resultant"] as const) {
        for (const endpoint of ["start", "end"] as const) {
          for (const axis of ["x", "y"] as const) {
            expect(Math.abs(s[field][endpoint][axis] - exact[field][endpoint][axis])).toBeLessThan(4 * epsilon);
          }
        }
      }
      expect(Math.hypot(s.point.x - exact.point.x, s.point.y - exact.point.y)).toBeLessThan(4 * epsilon);
    }
  });

  it.each([-Number.MAX_VALUE, -0.1, 3.1, Number.MAX_VALUE])("clamps finite progress %s without changing parameters", (p) => {
    expect(scene(vector, p)).toEqual(scene(vector, p < 0 ? 0 : 3));
    expect(vector).toEqual({ x: 3, y: 2 });
  });

  it.each([NaN, Infinity, -Infinity])("rejects nonfinite parameters or progress %s", (invalid) => {
    expect(() => scene(vector, invalid)).toThrow(RangeError);
    expect(() => scene({ x: invalid, y: 2 }, 0)).toThrow(RangeError);
    expect(() => scene({ x: 3, y: invalid }, 3)).toThrow(RangeError);
  });

  it("rejects missing or nonnumeric fields rather than coercing inputs", () => {
    for (const invalid of [{ x: 3 }, { x: "3", y: 2 }, { x: undefined, y: 2 }]) {
      expect(() => scene(invalid as unknown as Vector2, 1)).toThrow(RangeError);
    }
    expect(() => scene(vector, "1" as unknown as number)).toThrow(RangeError);
  });

  it("keeps zero geometry degenerate through every stage without skipping construction steps", () => {
    for (const p of [0, 0.5, 1, 1.5, 2, 2.5, 3]) {
      const s = scene({ x: -0, y: 0 }, p);
      for (const segment of [s.horizontal, s.vertical, s.resultant]) {
        expect(segment.start).toEqual({ x: 0, y: 0 });
        expect(segment.end).toEqual({ x: 0, y: 0 });
      }
      expect(s.stage).toBe(Math.ceil(p));
    }
    expect(Object.is(scene(vector, -0).progress, -0)).toBe(false);
  });

  it("is deterministic for arbitrary seek order, with fresh geometry and no input mutation", () => {
    const initial = scene(vector, 1.5);
    for (const p of [3, 0, 2.7, 1, 1.5]) scene(vector, p);
    const again = scene(vector, 1.5);
    expect(again).toEqual(initial);
    expect(again.point).not.toBe(initial.point);
    expect(again.vertical.start).not.toBe(initial.vertical.start);
    expect(vector).toEqual({ x: 3, y: 2 });
    expect(again.point).not.toBe(vector);
  });

  it("does not snap small components or require a finite squared norm", () => {
    const tiny = { x: 1e-100, y: -2e-100 };
    expect(scene(tiny, 3).resultant.end).toEqual(tiny);
    const large = scene({ x: Number.MAX_VALUE, y: -Number.MAX_VALUE }, 3);
    expect(large.resultant.end).toEqual({ x: Number.MAX_VALUE, y: -Number.MAX_VALUE });
    expect(scene({ x: Number.MIN_VALUE, y: 0 }, 3).resultant.end.x).toBe(Number.MIN_VALUE);
  });
});
