import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import CartesianPlane from "./CartesianPlane";
import type { CartesianPlaneProps } from "./CartesianPlane";
import DraggableVector from "../interactive/DraggableVector";

const props: CartesianPlaneProps = {
  domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
  coordinates: { originX: 50, originY: 50, scale: 10 },
};
const render = (overrides: Partial<CartesianPlaneProps> = {}) =>
  renderToStaticMarkup(<CartesianPlane {...props} {...overrides} />);

describe("CartesianPlane SVG rendering", () => {
  it("renders a group without a nested SVG viewport", () => {
    const html = render();
    expect(html.startsWith('<g class="cartesian-plane">')).toBe(true);
    expect(html).not.toContain("<svg");
  });
  it("places equal-spaced grids and correctly oriented axes", () => {
    const html = render({ showTicks: false });
    expect(html).toContain('<line x1="30" y1="30" x2="30" y2="70"');
    expect(html).toContain('<line x1="30" y1="40" x2="70" y2="40"');
    expect(html).toContain('class="cartesian-plane-axis" x1="30" y1="50" x2="70" y2="50"');
    expect(html).toContain('class="cartesian-plane-axis" x1="50" y1="30" x2="50" y2="70"');
  });
  it("opts into arrowheads pointing right and upward without changing axis geometry", () => {
    expect(render()).not.toContain("cartesian-plane-axis-arrowhead");
    const html = render({ showAxisArrowheads: true, axisExtension: 6 });
    expect(html).toContain('d="M 68 46 L 76 50 L 68 54"');
    expect(html).toContain('d="M 46 32 L 50 24 L 54 32"');
    expect((html.match(/class="cartesian-plane-axis cartesian-plane-axis-arrowhead"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('x1="24" y1="50" x2="76" y2="50"');
    expect(html).toContain('x1="50" y1="24" x2="50" y2="76"');
  });
  it("does not introduce arrowheads on invisible axes", () => {
    expect(render({ showAxisArrowheads: true, showAxes: false })).not.toContain("cartesian-plane-axis-arrowhead");
    const html = render({ showAxisArrowheads: true, domain: { xMin: 1, xMax: 3, yMin: -2, yMax: 2 } });
    expect((html.match(/class="cartesian-plane-axis cartesian-plane-axis-arrowhead"/g) ?? [])).toHaveLength(1);
  });
  it("renders tick marks and omits both origin numbers", () => {
    const html = render({ showGrid: false });
    expect((html.match(/<line/g) ?? [])).toHaveLength(10);
    expect(html).not.toContain('>0</text>');
    expect((html.match(/>1<\/text>/g) ?? [])).toHaveLength(2);
  });
  it("supports fractional intervals and configurable axis names", () => {
    const html = render({ gridInterval: 0.5, axisLabels: { x: "a", y: "b" } });
    expect(html).toContain('>0.5</text>');
    expect(html).toContain('>a</text>');
    expect(html).toContain('>b</text>');
  });
  it("keeps unit grids and ticks while showing sparser numerical labels", () => {
    const html = render({ labelInterval: 2 });
    expect(html).toContain('x1="40" y1="30" x2="40" y2="70"');
    expect(html).toContain('>2</text>'); expect(html).toContain('>-2</text>');
    expect(html).not.toContain('>1</text>'); expect(html).not.toContain('>-1</text>');
    expect((html.match(/<line/g) ?? [])).toHaveLength((render().match(/<line/g) ?? []).length);
  });
  it.each([0, -1, NaN, Infinity])("rejects invalid label interval %s", value => {
    expect(() => render({ labelInterval: value })).toThrow(RangeError);
  });
  it("honors visibility flags independently on visible axes", () => {
    expect(render({ showGrid: false })).not.toContain('class="cartesian-plane-grid"');
    const noTicks = render({ showGrid: false, showTicks: false });
    expect((noTicks.match(/<line/g) ?? [])).toHaveLength(2);
    expect(noTicks).toContain('>1</text>');
    const noNumbers = render({ showLabels: false });
    expect(noNumbers).not.toContain('>1</text>');
    expect(noNumbers).toContain('>x</text>');
    const noAxes = render({ showAxes: false });
    expect(noAxes).not.toContain('class="cartesian-plane-axis"');
    expect(noAxes).not.toContain('<text');
  });
  it("omits axes, ticks, and labels if neither zero coordinate is in the domain", () => {
    const html = render({ domain: { xMin: 1, xMax: 3, yMin: -4, yMax: -1 } });
    expect(html).toContain('class="cartesian-plane-grid"');
    expect(html).not.toContain('class="cartesian-plane-axis"');
    expect(html).not.toContain('<text');
  });
  it("renders only the axis intersecting an origin-excluding domain", () => {
    const html = render({ domain: { xMin: 1, xMax: 3, yMin: -2, yMax: 2 }, showTicks: false });
    expect((html.match(/class="cartesian-plane-axis"/g) ?? [])).toHaveLength(1);
    expect(html).toContain('>x</text>');
    expect(html).not.toContain('>y</text>');
  });
  it("places a boundary axis on zero when zero is a domain boundary", () => {
    const html = render({ domain: { xMin: 0, xMax: 2, yMin: 0, yMax: 2 }, showTicks: false });
    expect((html.match(/class="cartesian-plane-axis"/g) ?? [])).toHaveLength(2);
    expect(html).not.toContain('>0</text>');
  });
  it("uses the shared origin and scale configuration", () => {
    const html = render({ coordinates: { originX: 20, originY: 80, scale: 5 }, showTicks: false });
    expect(html).toContain('<line x1="10" y1="70" x2="10" y2="90"');
  });
  it("rejects invalid domains, transforms, intervals and presentation values", () => {
    expect(() => render({ domain: { ...props.domain, yMax: -3 } })).toThrow(RangeError);
    expect(() => render({ gridInterval: 0 })).toThrow(RangeError);
    expect(() => render({ coordinates: { ...props.coordinates, scale: 0 } })).toThrow(RangeError);
    expect(() => render({ axisExtension: -1 })).toThrow(RangeError);
    expect(() => render({ labelInset: NaN })).toThrow(RangeError);
  });
  it("preserves DraggableVector's existing grid, axis extents and numerical labels", () => {
    const html = renderToStaticMarkup(<DraggableVector />);
    expect((html.match(/<svg/g) ?? [])).toHaveLength(1);
    expect(html).toContain('viewBox="0 0 340 340"');
    expect(html).toContain('class="cartesian-plane-axis" x1="15" y1="170" x2="325" y2="170"');
    expect(html).toContain('class="cartesian-plane-axis" x1="170" y1="15" x2="170" y2="325"');
    expect(html).toContain('x="327" y="161">x</text>');
    expect(html).toContain('x="180" y="15">y</text>');
    expect((html.match(/class="cartesian-plane-label"/g) ?? [])).toHaveLength(22);
    expect(html).not.toContain('>6</text>');
    expect(html).not.toContain('>-6</text>');
    expect(html).toContain('cx="220" cy="145" r="6"');
  });
});
