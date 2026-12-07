import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HigherDimensionalVectorLaboratory from "./HigherDimensionalVectorLaboratory";

function render(initialComponents?: readonly number[]) {
  return renderToStaticMarkup(<HigherDimensionalVectorLaboratory initialComponents={initialComponents} />);
}

describe("HigherDimensionalVectorLaboratory rendering", () => {
  it("starts with the familiar 3–4 vector, its squares and length", () => {
    const html = render();
    expect(html).toContain('= (3, 4) ∈ ℝ²');
    expect(html).toContain('Squared contributions (vₖ²): (9.00, 16.00)');
    expect(html).toContain('‖v‖₂ = √25.00 ≈ <strong>5.000</strong>');
    expect(html).toContain('Equal magnitudes: every omitted component is zero.');
  });
  it.each([2, 3, 4, 8])("renders exactly %s active controls and bars without inactive components", (n) => {
    const html = render(Array.from({ length: n }, (_, k) => k % 2 ? -1.5 : 2.5));
    expect((html.match(/type="range"/g) ?? [])).toHaveLength(n);
    expect((html.match(/class="higher-vector-bar"/g) ?? [])).toHaveLength(n);
    expect((html.match(/<select/g) ?? [])).toHaveLength(3);
    expect(html).toContain('min="-5" max="5" step="0.1"');
    expect(html).toContain(`All ${n} components`);
    for (const dimension of [2, 3, 4, 8]) expect(html).toContain(`value="${dimension}"`);
  });
  it("shows negative and positive bars on opposite sides of a visible zero baseline", () => {
    const html = render([-3, 4, 0]);
    expect(html).toContain('class="higher-vector-bar" x="95" y="28" width="75" height="22"');
    expect(html).toContain('class="higher-vector-bar" x="170" y="64" width="100" height="22"');
    expect(html).toContain('class="higher-vector-zero" cx="170" cy="111"');
    expect(html).toContain('class="higher-vector-baseline" x1="170" y1="20" x2="170"');
    expect(html).toContain('negative components extend left');
  });
  it("labels the coordinate projection and uses shared SVG geometry with equal scaling", () => {
    const html = render([-3, 4, 2]);
    expect(html).toContain('2D coordinate projection: π₁₂(v) = (v₁, v₂)');
    expect(html).toContain('not the complete higher-dimensional vector');
    expect(html).toContain('class="cartesian-plane"');
    expect(html).toContain('x1="170" y1="170" x2="95" y2="70"');
    expect(html).toContain('viewBox="0 0 340 340" preserveAspectRatio="xMidYMid meet"');
    expect(html).toContain('Horizontal coordinate');
    expect(html).toContain('Vertical coordinate');
    expect(html).toContain('Original magnitude: ≈ <strong>5.385</strong>');
    expect(html).toContain('Projected magnitude: √25.00 ≈ <strong>5.000</strong>');
  });
  it("distinguishes a nonzero vector with zero projection using one point and no arrowhead", () => {
    const html = render([0, 0, -2]);
    expect(html).toContain('‖v‖₂ = √4.00 ≈ <strong>2.000</strong>');
    expect(html).toContain('Projected magnitude: √0.00 ≈ <strong>0.000</strong>');
    expect(html).toContain('strictly smaller magnitude');
    expect(html).toContain('class="point-marker-dot" cx="170" cy="170"');
    expect(html).not.toContain('class="vector-arrow-line"');
    expect(html).not.toContain('<marker');
    expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(1);
  });
  it("renders the zero vector without inventing nonzero bars, geometry or norm", () => {
    const html = render([0, 0, 0, 0]);
    expect(html).not.toContain('class="higher-vector-bar"');
    expect((html.match(/class="higher-vector-zero"/g) ?? [])).toHaveLength(4);
    expect(html).toContain('‖v‖₂ = √0.00 ≈ <strong>0.000</strong>');
    expect(html).toContain('Equal magnitudes');
  });
  it("labels every native component control and explains numerical and dimension policies", () => {
    const html = render([-0.1, 0.2, 0, 0]);
    for (const suffix of ['₁', '₂', '₃', '₄']) expect(html).toContain(`<span>Component v${suffix}:`);
    expect(html).toContain('>Reset vector</button>');
    expect(html).toContain('Removing dimensions discards their components');
    expect(html).toContain('Selecting the other axis swaps the two indices');
    expect(html).toContain('norms rounded to three decimals');
    expect(html).toContain('Squared contributions (vₖ²): (0.01, 0.04, 0.00, 0.00)');
    expect(html).toContain('aria-live="polite"');
  });
  it("generates unique headings, descriptions and SVG marker IDs across instances", () => {
    const html = renderToStaticMarkup(<><HigherDimensionalVectorLaboratory /><HigherDimensionalVectorLaboratory initialComponents={[1, 2, 3]} /></>);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    expect(ids.length).toBeGreaterThan(8);
    expect(new Set(ids).size).toBe(ids.length);
    for (const match of html.matchAll(/aria-(?:labelledby|describedby)="([^"]+)"/g)) {
      for (const id of match[1].split(' ')) expect(ids).toContain(id);
    }
  });
  it("rejects invalid initial dimensions and mathematical inputs", () => {
    expect(() => render([1, 2, 3, 4, 5])).toThrow(RangeError);
    expect(() => render([NaN, 0])).toThrow(RangeError);
  });
});
