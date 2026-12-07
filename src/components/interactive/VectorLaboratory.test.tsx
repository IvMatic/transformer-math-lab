import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import VectorLaboratory from "./VectorLaboratory";

describe("VectorLaboratory server-rendered presentation", () => {
  it("composes the existing primitives in one responsive SVG", () => {
    const html = renderToStaticMarkup(<VectorLaboratory />);
    expect((html.match(/<svg/g) ?? [])).toHaveLength(1);
    expect(html).toContain('viewBox="0 0 340 340"');
    expect(html).toContain('preserveAspectRatio="xMidYMid meet"');
    expect(html).toContain('class="cartesian-plane"');
    expect(html).toContain('class="vector-arrow-line"');
    expect(html).toContain('class="point-marker-dot" cx="245" cy="120" r="6"');
  });
  it("displays notation, magnitude and counterclockwise direction from the initial vector", () => {
    const html = renderToStaticMarkup(<VectorLaboratory initialVector={{ x: 3, y: 4 }} />);
    expect(html).toContain('= (3, 4)');
    expect(html).toContain('‖v‖₂ ≈ 5.000');
    expect(html).toContain('θ ≈ 53.1°');
    expect(html).toContain('counterclockwise from the positive x-axis');
  });
  it("shows one zero point, no arrow or direction arc, and undefined direction", () => {
    const html = renderToStaticMarkup(<VectorLaboratory initialVector={{ x: 0, y: 0 }} />);
    expect(html).toContain('Undefined (zero vector)');
    expect(html).toContain('‖v‖₂ ≈ 0.000');
    expect(html).not.toContain('class="vector-arrow-line"');
    expect(html).not.toContain('class="vector-arrow-point"');
    expect(html).not.toContain('class="vector-laboratory-direction"');
    expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(1);
    expect(html).toContain('>v = 0</text>');
  });
  it("supports optional projection and direction overlays without hiding results", () => {
    const html = renderToStaticMarkup(<VectorLaboratory showProjections={false} showDirection={false} />);
    expect(html).not.toContain('class="vector-laboratory-projections"');
    expect(html).not.toContain('class="vector-laboratory-direction"');
    expect(html).toContain('θ ≈ 33.7°');
    expect((html.match(/type="checkbox"/g) ?? [])).toHaveLength(2);
  });
  it("uses a counterclockwise long arc for a fourth-quadrant direction", () => {
    const html = renderToStaticMarkup(<VectorLaboratory initialVector={{ x: 0, y: -3 }} />);
    expect(html).toContain('θ ≈ 270.0°');
    expect(html).toContain('M 195 170 A 25 25 0 1 0 170 195');
  });
  it("uses a counterclockwise short arc for a first-quadrant direction", () => {
    const html = renderToStaticMarkup(<VectorLaboratory initialVector={{ x: 0, y: 3 }} />);
    expect(html).toContain('θ ≈ 90.0°');
    expect(html).toContain('M 195 170 A 25 25 0 0 0 170 145');
  });
  it("does not draw a degenerate arc for direction zero", () => {
    const html = renderToStaticMarkup(<VectorLaboratory initialVector={{ x: 3, y: 0 }} />);
    expect(html).toContain('θ ≈ 0.0°');
    expect(html).not.toContain('class="vector-laboratory-direction"');
    expect(html).toContain('class="vector-arrow-line"');
  });
  it("provides labeled native sliders, display controls, reset and live results", () => {
    const html = renderToStaticMarkup(<VectorLaboratory initialVector={{ x: -2.5, y: 1.2 }} />);
    expect((html.match(/type="range"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('min="-5" max="5" step="0.1"');
    expect(html).toContain('Horizontal component (x)');
    expect(html).toContain('Vertical component (y)');
    expect(html).toContain('>Reset vector</button>');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('= (-2.5, 1.2)');
  });
  it("keeps component instances' accessible heading IDs distinct", () => {
    const html = renderToStaticMarkup(<><VectorLaboratory /><VectorLaboratory /></>);
    const ids = [...html.matchAll(/<h2 id="([^"]+)"/g)].map((match) => match[1]);
    expect(new Set(ids).size).toBe(2);
    for (const id of ids) expect(html).toContain(`aria-labelledby="${id}"`);
  });
});
