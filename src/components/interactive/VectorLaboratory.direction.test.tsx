import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import VectorLaboratory from "./VectorLaboratory";

const render = (x: number, y: number) => renderToStaticMarkup(
  <VectorLaboratory mode="direction" initialVector={{ x, y }} />
);

describe("VectorLaboratory direction configuration", () => {
  it.each([{ x: 3, y: 1e-16 }, { x: 1e-100, y: -2e-100 }])(
    "renders valid display-limited vector %o without changing its state or assigning zero direction", (vector) => {
      const source = Object.freeze({ ...vector });
      const html = renderToStaticMarkup(<VectorLaboratory mode="direction" initialVector={source} />);
      expect(html).toContain(`value="${vector.x}"`);
      expect(html).toContain(`value="${vector.y}"`);
      expect(html).toContain(`Components: (${vector.x}, ${vector.y}).`);
      expect(html).toContain('below SVG coordinate precision');
      expect(html).toContain('Unit direction v / ‖v‖₂ ≈');
      expect(html).not.toContain('Undefined (zero vector)');
      expect(html).not.toContain('>v = 0</text>');
      expect(html).not.toContain('disabled=""');
      expect(source).toEqual(vector);
      if (vector.x === 3) expect(html).toContain('data-resolution="partial"');
      else {
        expect(html).toContain('data-resolution="unresolved"');
        expect(html).not.toContain('<marker');
        expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(1);
      }
    }
  );
  it("composes existing primitives with four synchronized native controls and reversal/reset", () => {
    const html = render(3, 0);
    expect(html).toContain('Explore vector direction');
    expect(html).toContain('class="cartesian-plane"');
    expect(html).toContain('class="vector-arrow-line"');
    expect(html).toContain('class="point-marker-dot" cx="245" cy="170"');
    expect(html).toContain('class="vector-laboratory-hit-area" cx="245" cy="170" r="12"');
    expect((html.match(/<svg/g) ?? [])).toHaveLength(1);
    expect((html.match(/type="range"/g) ?? [])).toHaveLength(4);
    expect(html).toContain('Magnitude (r)');
    expect(html).toContain('Rotation (degrees)');
    expect(html).toContain('step="any"');
    expect(html).toContain('aria-label="Cardinal directions"');
    for (const angle of [0, 90, 180, 270]) expect(html).toContain(`>${angle}°</button>`);
    expect(html).toContain('>Reverse vector</button>');
    expect(html).toContain('>Reset vector</button>');
    expect(html).toContain('aria-live="polite" aria-atomic="true"');
  });
  it.each([[3, 3, '45.0', '0.7854', 0], [-3, 3, '135.0', '2.3562', 0], [-3, -3, '225.0', '3.9270', 1], [3, -3, '315.0', '5.4978', 1]])(
    "renders counterclockwise arcs and degrees/radians for (%s,%s)", (x, y, degrees, radians, large) => {
      const html = render(x, y);
      expect(html).toContain(`θ ≈ ${degrees}° ≈ ${radians} rad`);
      expect(html).toContain(`A 25 25 0 ${large} 0 `); // sweep 0 is CCW in mathematical coordinates.
      expect(html).toContain('class="vector-laboratory-direction"');
      expect(html).toContain('Polar reconstruction: x = r cos θ, y = r sin θ');
      expect(html).toContain('Unit direction v / ‖v‖₂ ≈');
    }
  );
  it.each([[3, 0, '0.0', '0.0000'], [0, 3, '90.0', '1.5708'], [-3, 0, '180.0', '3.1416'], [0, -3, '270.0', '4.7124']])(
    "renders cardinal direction (%s,%s)", (x, y, degrees, radians) => {
      const html = render(x, y);
      expect(html).toContain(`θ ≈ ${degrees}° ≈ ${radians} rad`);
      if (degrees === '0.0') expect(html).not.toContain('class="vector-laboratory-direction"');
    }
  );
  it("keeps zero direction undefined and disables rotation and cardinal buttons", () => {
    const html = render(0, 0);
    expect(html).toContain('θ Undefined (zero vector)');
    expect(html).toContain('Unit direction: undefined (zero vector)');
    expect(html).toContain('Unavailable at zero');
    expect(html).toMatch(/min="0" max="360" step="any" disabled="" value="0"/);
    expect((html.match(/disabled=""/g) ?? [])).toHaveLength(5);
    expect(html).not.toContain('class="vector-laboratory-direction"');
    expect(html).not.toContain('class="vector-arrow-line"');
    expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(1);
    expect(html).toContain('increasing magnitude starts along +x as a control convention');
  });
  it("allows hiding projections and enabling the constant-magnitude circle without hiding direction", () => {
    const html = renderToStaticMarkup(<VectorLaboratory mode="direction" initialVector={{ x: 3, y: 4 }} showDirection={false} showProjections={false} showEqualMagnitudeCircle />);
    expect(html).not.toContain('class="vector-laboratory-projections"');
    expect(html).toContain('class="vector-laboratory-equal-magnitude" cx="170" cy="170" r="125"');
    expect(html).toContain('class="vector-laboratory-direction"');
    expect(html).not.toContain('Show direction angle');
    expect(html).not.toContain('Show component-side squares');
    expect(html).toContain('Show component projections');
    expect(html).toContain('Show equal-magnitude circle');
  });
  it("does not render a zero-radius circle or show a defined rotation at zero", () => {
    const html = renderToStaticMarkup(<VectorLaboratory mode="direction" initialVector={{ x: 0, y: 0 }} showEqualMagnitudeCircle />);
    expect(html).not.toContain('class="vector-laboratory-equal-magnitude"');
    expect(html).not.toContain('θ ≈');
  });
  it("preserves continuous initial components and explains the disk and approximation policies", () => {
    const html = render(1.23456, -2.34567);
    expect(html).toContain('value="1.23456"');
    expect(html).toContain('value="-2.34567"');
    expect(html).toContain('= (1.235, -2.346) (components rounded)');
    expect(html).toContain('continuous components without snapping');
    expect(html).toContain('Cartesian slider keeps the other component fixed');
    expect(html).toContain('3 decimals, degrees to 1, radians and unit components to 4');
  });
  it("preserves all earlier modes' controls and bounded tenths policy", () => {
    for (const mode of ['explore', 'components', 'magnitude'] as const) {
      const html = renderToStaticMarkup(<VectorLaboratory mode={mode} initialVector={{ x: 1.23456, y: -2.34567 }} />);
      expect((html.match(/type="range"/g) ?? [])).toHaveLength(2);
      expect(html).toContain('value="1.2"');
      expect(html).toContain('value="-2.3"');
      expect(html).not.toContain('Rotation (degrees)');
      expect(html).not.toContain('>Reverse vector</button>');
    }
  });
});
