import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import VectorArrow from "./VectorArrow";
import type { VectorArrowProps, VectorColor } from "./VectorArrow";
import DraggableVector from "../interactive/DraggableVector";

const props: VectorArrowProps = {
  start: { x: 0, y: 0 },
  vector: { x: 2, y: 1 },
  coordinates: { originX: 170, originY: 170, scale: 25 },
};
const render = (overrides: Partial<VectorArrowProps> = {}) =>
  renderToStaticMarkup(<VectorArrow {...props} {...overrides} />);

function lineGeometry(html: string): number[] {
  const line = html.match(/<line\b[^>]*class="vector-arrow-line"[^>]*>/)?.[0];
  if (!line) throw new Error("Expected a vector line.");
  return ["x1", "y1", "x2", "y2"].map((name) => Number(line.match(new RegExp(`${name}="([^"]+)"`))?.[1]));
}

describe("VectorArrow", () => {
  it("maps Q = P + v into the existing SVG without a nested viewport", () => {
    const html = render();
    expect(lineGeometry(html)).toEqual([170, 170, 220, 145]);
    expect(html.startsWith('<g class="vector-arrow"')).toBe(true);
    expect(html).not.toContain('<svg');
  });

  it("supports a non-origin starting point", () => {
    expect(lineGeometry(render({ start: { x: 1, y: -2 }, vector: { x: 3, y: 4 } })))
      .toEqual([195, 220, 270, 120]);
  });

  it.each([
    [3, 4, 245, 70], [-3, 4, 95, 70],
    [-3, -4, 95, 270], [3, -4, 245, 270],
    [0, 4, 170, 70], [-3, 0, 95, 170],
  ])("renders components (%s, %s) at SVG endpoint (%s, %s)", (x, y, u, v) => {
    expect(lineGeometry(render({ vector: { x, y } }))).toEqual([170, 170, u, v]);
  });

  it("preserves fractional starts and components without snapping", () => {
    expect(lineGeometry(render({ start: { x: 0.25, y: -0.5 }, vector: { x: -1.5, y: 2.25 } })))
      .toEqual([176.25, 182.5, 138.75, 126.25]);
  });

  it("preserves a free vector's displacement when translated", () => {
    const original = lineGeometry(render({ vector: { x: 3, y: 2 } }));
    const translated = lineGeometry(render({ start: { x: -2, y: 1 }, vector: { x: 3, y: 2 } }));
    expect(translated).toEqual([120, 145, 195, 95]);
    expect(translated[2] - translated[0]).toBe(original[2] - original[0]);
    expect(translated[3] - translated[1]).toBe(original[3] - original[1]);
  });

  it("uses configurable origins and equal positive axis scaling", () => {
    const geometry = lineGeometry(render({
      start: { x: 1, y: 1 }, vector: { x: 3, y: 4 },
      coordinates: { originX: -20, originY: 50, scale: 2 },
    }));
    expect(geometry).toEqual([-18, 48, -12, 40]);
    expect(Math.hypot(geometry[2] - geometry[0], geometry[3] - geometry[1])).toBe(10);
  });

  it("aligns the auto-oriented marker's triangle tip with the endpoint", () => {
    const html = render();
    expect(html).toContain('viewBox="0 0 5 5"');
    expect(html).toContain('refX="5" refY="2.5" orient="auto"');
    expect(html).toContain('d="M0 0 L5 2.5 L0 5 Z"');
    expect(html).toContain('markerUnits="strokeWidth"');
    const markerId = html.match(/<marker id="([^"]+)"/)?.[1];
    expect(markerId).toBeTruthy();
    expect(html).toContain(`marker-end="url(#${markerId})"`);
  });

  it("renders a translated zero vector as a point without an invented direction", () => {
    const html = render({ start: { x: -2, y: 3 }, vector: { x: 0, y: -0 }, label: "zero vector" });
    expect(html).toContain('class="vector-arrow-point" cx="120" cy="95" r="3"');
    expect(html).not.toContain('<line');
    expect(html).not.toContain('<marker');
    expect(html).not.toContain('marker-end');
    expect(html).toContain('>zero vector</text>');
  });

  it("omits labels by default and places an optional escaped label above the endpoint", () => {
    expect(render()).not.toContain('<text');
    const html = render({ label: "v < 3" });
    expect(html).toContain('x="220" y="127" text-anchor="middle">v &lt; 3</text>');
  });

  it.each(["vector", "horizontal", "vertical", "result", "transform"] as VectorColor[])("uses the %s semantic color token", (color) => {
    expect(render({ color })).toContain(`style="color:var(--math-${color})"`);
  });

  it("allows the experiment's inherited color, including success feedback", () => {
    expect(render({ color: "inherit" })).toContain('style="color:inherit"');
  });

  it("uses unique marker IDs and correct references across component instances", () => {
    const html = renderToStaticMarkup(<svg>
      <VectorArrow {...props} />
      <VectorArrow {...props} start={{ x: 1, y: 2 }} />
    </svg>);
    const ids = [...html.matchAll(/<marker id="([^"]+)"/g)].map((match) => match[1]);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    for (const id of ids) expect(html).toContain(`marker-end="url(#${id})"`);
  });

  it.each([NaN, Infinity, -Infinity])("rejects nonfinite mathematical inputs %s", (value) => {
    for (const vector of [{ x: value, y: 1 }, { x: 1, y: value }]) {
      expect(() => render({ vector })).toThrow(RangeError);
      expect(() => render({ start: vector })).toThrow(RangeError);
    }
  });

  it("rejects invalid transform configurations even for zero vectors", () => {
    expect(() => render({ coordinates: { ...props.coordinates, scale: 0 } })).toThrow(RangeError);
    expect(() => render({ vector: { x: 0, y: 0 }, coordinates: { ...props.coordinates, originX: NaN } })).toThrow(RangeError);
  });

  it("rejects endpoint addition overflow", () => {
    expect(() => render({
      start: { x: Number.MAX_VALUE, y: 0 }, vector: { x: Number.MAX_VALUE, y: 0 },
      coordinates: { originX: 0, originY: 0, scale: 1 },
    })).toThrow(RangeError);
  });

  it("rejects SVG coordinate overflow", () => {
    expect(() => render({ vector: { x: Number.MAX_VALUE, y: 0 } })).toThrow(RangeError);
  });

  it("rejects nonzero components lost to floating-point addition or SVG scaling", () => {
    expect(() => render({
      start: { x: 1e16, y: 0 }, vector: { x: 1, y: 0 },
      coordinates: { originX: 0, originY: 0, scale: 1 },
    })).toThrow(/cannot be resolved/);
    expect(() => render({ vector: { x: Number.MIN_VALUE, y: 0 } })).toThrow(/cannot be resolved/);
  });

  it("preserves the parent's endpoint hit area, projections, circle and sliders", () => {
    const html = renderToStaticMarkup(<DraggableVector />);
    expect((html.match(/<svg/g) ?? [])).toHaveLength(1);
    expect(html).toContain('viewBox="0 0 340 340"');
    expect(html).toContain('cx="220" cy="145" r="12" class="dv-handle-ring"');
    expect(html).toContain('class="point-marker-dot" cx="220" cy="145" r="6"');
    expect(html).toContain('cx="170" cy="170" r="125" class="dv-target"');
    expect(html).toContain('class="dv-horizontal"');
    expect(html).toContain('class="dv-vertical"');
    expect(html).toContain('>\u00282, 1\u0029</text>');
    expect((html.match(/type="range"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('style="color:inherit"');
  });
});
