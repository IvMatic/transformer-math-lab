import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import VectorLaboratory from "./VectorLaboratory";

const render = (x = 3, y = 4, overlays = false) => renderToStaticMarkup(
  <VectorLaboratory mode="magnitude" initialVector={{ x, y }} showSquares={overlays} showEqualMagnitudeCircle={overlays} />
);

describe("VectorLaboratory magnitude configuration", () => {
  it("shows the 3–4–5 calculation with exact squared values and an explicitly rounded result", () => {
    const html = render();
    expect(html).toContain('Explore vector magnitude');
    expect(html).toContain('Side lengths: |x| = 3, |y| = 4');
    expect(html).toContain('Squared components: x² = 9.00, y² = 16.00');
    expect(html).toContain('\\sqrt{(3)^2+(4)^2}=\\sqrt{25.00}\\approx 5.000');
    expect(html).toContain('<math');
    expect(html).not.toContain('katex-error');
    expect(html).toContain('≈ marks magnitude rounded to three decimals');
  });
  it("hides direction and basis controls and limits optional overlays to two checkboxes", () => {
    const html = render();
    expect(html).not.toContain('Direction');
    expect(html).not.toContain('direction');
    expect(html).not.toContain('Show standard basis vectors');
    expect(html).not.toContain('class="vector-laboratory-direction"');
    expect((html.match(/type="checkbox"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('Show component-side squares');
    expect(html).toContain('Show equal-magnitude circle');
    expect(html).not.toContain('class="vector-laboratory-squares"');
    expect(html).not.toContain('class="vector-laboratory-equal-magnitude"');
  });
  it("renders a right triangle, perpendicular mark and positive side labels", () => {
    const html = render(-3, -4);
    expect(html).toContain('<polygon points="170,170 110,170 110,250"');
    expect(html).toContain('<polyline points="116,170 116,176 110,176"');
    expect(html).toContain('>|x| = 3</text>');
    expect(html).toContain('>|y| = 4</text>');
  });
  it("positions signed squares and the equal-length circle using the shared uniform transform", () => {
    const html = render(-3, -4, true);
    expect(html).toContain('class="horizontal-square" points="170,170 110,170 110,110 170,110"');
    expect(html).toContain('class="vertical-square" points="110,170 110,250 190,250 190,170"');
    expect(html).toContain('class="vector-laboratory-equal-magnitude" cx="170" cy="170" r="100"');
    // KaTeX radical glyphs have their own SVGs outside the experiment.
    const experiment = html.slice(0, html.indexOf('<div class="vector-laboratory-controls"'));
    expect((experiment.match(/<svg/g) ?? [])).toHaveLength(1);
    expect(html).toContain('viewBox="0 0 340 340"');
    expect(html).toContain('preserveAspectRatio="xMidYMid meet"');
  });
  it.each([[0, 4, 'vertical-square'], [-3, 0, 'horizontal-square']])(
    "omits degenerate geometry for (%s,%s)", (x, y, remaining) => {
      const html = render(x, y, true);
      expect(html).not.toContain('class="vector-laboratory-triangle"');
      expect((html.match(/class="(?:horizontal|vertical)-square"/g) ?? [])).toHaveLength(1);
      expect(html).toContain(`class="${remaining}"`);
    }
  );
  it("represents the zero vector once, without invented circles, triangles, squares or arrows", () => {
    const html = render(0, 0, true);
    for (const name of ['vector-laboratory-triangle', 'vector-laboratory-equal-magnitude', 'horizontal-square', 'vertical-square', 'vector-arrow-line']) {
      expect(html).not.toContain(`class="${name}"`);
    }
    expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(1);
    expect(html).toContain('>v = 0</text>');
    expect(html).toContain('\\sqrt{0.00}\\approx 0.000');
  });
  it("formats fractional squared values without binary floating-point artifacts", () => {
    const html = render(-0.1, 0.2);
    expect(html).toContain('Squared components: x² = 0.01, y² = 0.04');
    expect(html).toContain('\\sqrt{0.05}\\approx 0.224');
    expect(html).not.toContain('0000000000000000');
  });
  it("preserves native sliders, reset, the endpoint hit area and live results", () => {
    const html = render();
    expect((html.match(/type="range"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('min="-5" max="5" step="0.1"');
    expect(html).toContain('class="vector-laboratory-hit-area" cx="230" cy="90" r="12"');
    expect(html).toContain('>Reset vector</button>');
    expect(html).toContain('aria-live="polite" aria-atomic="true"');
  });
  it("ignores magnitude overlays in existing modes and preserves their coordinate scale", () => {
    const normal = renderToStaticMarkup(<VectorLaboratory showSquares showEqualMagnitudeCircle />);
    const components = renderToStaticMarkup(<VectorLaboratory mode="components" showSquares showEqualMagnitudeCircle />);
    for (const html of [normal, components]) {
      expect(html).not.toContain('class="vector-laboratory-squares"');
      expect(html).not.toContain('class="vector-laboratory-equal-magnitude"');
      expect(html).toContain('class="point-marker-dot" cx="245" cy="120"');
    }
    expect(normal).toContain('Direction:');
    expect(components).toContain('Horizontal component vector');
  });
});
