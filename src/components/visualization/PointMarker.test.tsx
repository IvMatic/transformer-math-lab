import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { useState } from "react";
import PointMarker from "./PointMarker";
import type { PointMarkerProps } from "./PointMarker";
import type { VectorColor } from "./VectorArrow";
import DraggableVector from "../interactive/DraggableVector";

// Seed the actual parent experiment's state for the zero-vector integration
// test, without adding a production prop or moving interaction into a primitive.
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual, useState: vi.fn(actual.useState) };
});
afterEach(() => vi.mocked(useState).mockReset());

const props: PointMarkerProps = {
  position: { x: 2, y: 1 },
  coordinates: { originX: 170, originY: 170, scale: 25 },
};
const render = (overrides: Partial<PointMarkerProps> = {}) =>
  renderToStaticMarkup(<PointMarker {...props} {...overrides} />);

describe("PointMarker", () => {
  it.each([
    [0, 0, 170, 170], [3, 4, 245, 70], [-3, 4, 95, 70],
    [-3, -4, 95, 270], [3, -4, 245, 270], [1.25, -2.5, 201.25, 232.5],
  ])("positions (%s, %s) at SVG coordinates (%s, %s)", (x, y, u, v) => {
    expect(render({ position: { x, y } }))
      .toContain(`class="point-marker-dot" cx="${u}" cy="${v}" r="3"`);
  });

  it("uses an arbitrary fractional origin and positive scale", () => {
    expect(render({ position: { x: -1.5, y: 2.25 }, coordinates: { originX: -12.5, originY: 40.25, scale: 2 } }))
      .toContain('cx="-15.5" cy="35.75"');
  });

  it("renders one point in a group, without a nested SVG or controls", () => {
    const html = render();
    expect(html.startsWith('<g class="point-marker"')).toBe(true);
    expect((html.match(/<circle/g) ?? [])).toHaveLength(1);
    expect(html).not.toContain('<svg');
    expect(html).not.toContain('<input');
    expect(html).not.toContain('<text');
  });

  it("supports fractional SVG radii independent of mathematical scale", () => {
    expect(render({ radius: 0.5 })).toContain('cx="220" cy="145" r="0.5"');
    expect(render({ radius: 0.5, coordinates: { ...props.coordinates, scale: 50 } }))
      .toContain('cx="270" cy="120" r="0.5"');
  });

  it("positions an optional escaped label above the visible point", () => {
    expect(render({ radius: 6, label: "P < Q" }))
      .toContain('x="220" y="127" text-anchor="middle">P &lt; Q</text>');
    expect(render({ radius: 10, label: "P" }))
      .toContain('x="220" y="123" text-anchor="middle">P</text>');
  });
  it("accepts a presentation-only SVG label baseline without moving the mathematical point", () => {
    const html = render({ label: "A", labelPosition: { u: 245, v: 150 } });
    expect(html).toContain('cx="220" cy="145" r="3"');
    expect(html).toContain('x="245" y="150" text-anchor="middle">A</text>');
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite SVG label positions %s", value => {
    expect(() => render({ label: "A", labelPosition: { u: value, v: 0 } })).toThrow(RangeError);
    expect(() => render({ labelPosition: { u: 0, v: value } })).toThrow(RangeError);
  });

  it.each(["vector", "horizontal", "vertical", "result", "transform", "teal", "violet", "magenta", "slate"] as VectorColor[])("uses the %s color token", (color) => {
    expect(render({ color })).toContain(`style="color:var(--math-${color})"`);
  });

  it("supports inherited experiment color and an optional contrast outline", () => {
    const html = render({ color: "inherit", outlined: true });
    expect(html).toContain('class="point-marker point-marker-outlined"');
    expect(html).toContain('style="color:inherit"');
    expect(render()).not.toContain('point-marker-outlined');
  });

  it.each([0, -0, -1, NaN, Infinity, -Infinity])("rejects invalid radius %s", (radius) => {
    expect(() => render({ radius })).toThrow(RangeError);
  });

  it.each([NaN, Infinity, -Infinity])("rejects nonfinite position components %s", (value) => {
    expect(() => render({ position: { x: value, y: 0 } })).toThrow(RangeError);
    expect(() => render({ position: { x: 0, y: value } })).toThrow(RangeError);
  });

  it.each([0, -1, NaN, Infinity])("rejects invalid transform scale %s", (scale) => {
    expect(() => render({ coordinates: { ...props.coordinates, scale } })).toThrow(RangeError);
  });

  it("rejects invalid origins and transformed coordinate overflow", () => {
    expect(() => render({ coordinates: { ...props.coordinates, originY: NaN } })).toThrow(RangeError);
    expect(() => render({ position: { x: Number.MAX_VALUE, y: 0 } })).toThrow(RangeError);
  });

  it("rejects overflow of the visible marker bounds", () => {
    expect(() => render({
      position: { x: Number.MAX_VALUE, y: 0 },
      coordinates: { originX: 0, originY: 0, scale: 1 },
      radius: Number.MAX_VALUE,
    })).toThrow(/presentation geometry/);
  });

  it("preserves DraggableVector's endpoint size, outline, hit area and arrow", () => {
    const html = renderToStaticMarkup(<DraggableVector />);
    expect((html.match(/<svg/g) ?? [])).toHaveLength(1);
    expect(html).toContain('class="point-marker point-marker-outlined"');
    expect(html).toContain('class="point-marker-dot" cx="220" cy="145" r="6"');
    expect(html).toContain('cx="220" cy="145" r="12" class="dv-handle-ring"');
    expect(html).toContain('class="vector-arrow-line"');
    expect((html.match(/>\(2, 1\)<\/text>/g) ?? [])).toHaveLength(1);
    expect((html.match(/type="range"/g) ?? [])).toHaveLength(2);
  });

  it("uses one visible endpoint marker at zero while retaining the parent hit area and label", () => {
    vi.mocked(useState).mockImplementationOnce(() => [{ x: 0, y: 0 }, () => {}]);
    const html = renderToStaticMarkup(<DraggableVector />);
    expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(1);
    expect(html).toContain('class="point-marker-dot" cx="170" cy="170" r="6"');
    expect(html).toContain('cx="170" cy="170" r="12" class="dv-handle-ring"');
    expect(html).not.toContain('class="vector-arrow-point"');
    expect(html).not.toContain('class="vector-arrow-line"');
    expect(html).not.toContain('<marker');
    expect((html.match(/>\(0, 0\)<\/text>/g) ?? [])).toHaveLength(1);
    expect(html).toContain('cx="170" cy="170" r="125" class="dv-target"');
  });
});
