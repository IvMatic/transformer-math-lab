import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { useEffect, useRef } from "react";
import { useCoordinateDrag } from "../../hooks/useCoordinateDrag";
import VectorLaboratory from "./VectorLaboratory";

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual, useRef: vi.fn(actual.useRef), useEffect: vi.fn(actual.useEffect) };
});
vi.mock("../../hooks/useCoordinateDrag", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../hooks/useCoordinateDrag")>();
  return { ...actual, useCoordinateDrag: vi.fn(actual.useCoordinateDrag) };
});
afterEach(() => {
  vi.mocked(useRef).mockReset();
  vi.mocked(useEffect).mockReset();
  vi.mocked(useCoordinateDrag).mockReset();
  vi.unstubAllGlobals();
});

describe("VectorLaboratory components configuration", () => {
  it.each(["explore", "components", "magnitude", "direction"] as const)(
    "mutes continuous %s dragging and restores polite results after interaction", (mode) => {
      for (const dragging of [true, false]) {
        vi.mocked(useCoordinateDrag).mockReturnValueOnce({
          dragging, cancel: vi.fn(),
          handlers: { onPointerDown: vi.fn(), onPointerMove: vi.fn(), onPointerUp: vi.fn(), onPointerCancel: vi.fn(), onLostPointerCapture: vi.fn() },
        });
        const html = renderToStaticMarkup(<VectorLaboratory mode={mode} />);
        expect(html).toContain(`class="vector-laboratory-results" aria-live="${dragging ? "off" : "polite"}" aria-atomic="true"`);
        expect((html.match(/type="range"/g) ?? [])).toHaveLength(mode === "direction" ? 4 : 2);
        expect(html).toContain('>Reset vector</button>');
      }
    }
  );
  it("hides all magnitude and angle content, including the SVG description", () => {
    const html = renderToStaticMarkup(<VectorLaboratory mode="components" showDirection />);
    expect(html).toContain('Explore vector components');
    expect(html).not.toContain('Magnitude');
    expect(html).not.toContain('magnitude');
    expect(html).not.toContain('Direction');
    expect(html).not.toContain('direction');
    expect(html).not.toContain('class="vector-laboratory-direction"');
    expect(html).not.toContain('Show direction angle');
    expect(html).toContain('Horizontal component 3, vertical component 2');
    expect(html).toContain('Show standard basis vectors');
  });
  it.each([[3, 2], [-3, 2], [3, -2], [0, -2], [3, 0], [0, 0], [-1.5, 2.3]])(
    "renders live decomposition and column notation for (%s, %s)", (x, y) => {
      const html = renderToStaticMarkup(<VectorLaboratory mode="components" initialVector={{ x, y }} />);
      expect(html).toContain(`Horizontal component vector: x e₁ = (${x}, 0)`);
      expect(html).toContain(`Vertical component vector: y e₂ = (0, ${y})`);
      expect(html).toContain(`\\mathbf{v}=(${x})\\mathbf{e}_1+(${y})\\mathbf{e}_2=\\begin{bmatrix}${x}\\\\${y}\\end{bmatrix}`);
      expect(html).toContain('<mtable');
      expect(html).not.toContain('katex-error');
    }
  );
  it("shows the two fixed positive unit basis vectors only when requested", () => {
    const html = renderToStaticMarkup(<VectorLaboratory mode="components" showBasis />);
    expect(html).toContain('class="vector-laboratory-basis"');
    expect(html).toContain('>e₁</text>');
    expect(html).toContain('>e₂</text>');
    expect(html).toContain('x1="170" y1="170" x2="195" y2="170"');
    expect(html).toContain('x1="170" y1="170" x2="170" y2="145"');
    expect(renderToStaticMarkup(<VectorLaboratory mode="components" />))
      .not.toContain('class="vector-laboratory-basis"');
  });
  it("shows basis vectors at zero without inventing a nonzero resultant", () => {
    const html = renderToStaticMarkup(<VectorLaboratory mode="components" showBasis initialVector={{ x: 0, y: 0 }} />);
    expect((html.match(/class="vector-arrow-line"/g) ?? [])).toHaveLength(2);
    expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(1);
    expect(html).toContain('>v = 0</text>');
    expect(html).toContain('Horizontal component vector: x e₁ = (0, 0)');
    expect(html).toContain('Vertical component vector: y e₂ = (0, 0)');
  });
  it("preserves dragging controls, native component sliders, projection toggles and reset", () => {
    const html = renderToStaticMarkup(<VectorLaboratory mode="components" />);
    expect((html.match(/type="range"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('min="-5" max="5" step="0.1"');
    expect(html).toContain('Show component projections');
    expect(html).toContain('>Reset vector</button>');
    expect(html).toContain('class="vector-laboratory-projections"');
    expect(html).toContain('x1="170" y1="170" x2="245" y2="170"');
    expect(html).toContain('x1="245" y1="170" x2="245" y2="120" stroke-dasharray="5 4"');
  });
  it("can hide projections without hiding the mathematical decomposition", () => {
    const html = renderToStaticMarkup(<VectorLaboratory mode="components" showProjections={false} />);
    expect(html).not.toContain('class="vector-laboratory-projections"');
    expect(html).toContain('class="vector-laboratory-decomposition"');
  });
  it("does not expose basis controls or decomposition in the existing default mode", () => {
    const html = renderToStaticMarkup(<VectorLaboratory />);
    expect(html).toContain('Vector laboratory');
    expect(html).toContain('Euclidean magnitude');
    expect(html).toContain('Direction:');
    expect(html).toContain('Show direction angle');
    expect(html).not.toContain('Show standard basis vectors');
    expect(html).not.toContain('class="vector-laboratory-decomposition"');
  });
  it.each(["components", "magnitude", "direction"] as const)("cancels a hidden %s phase's drag without changing mathematical or display state", (mode) => {
    // Executes the real local visibility effect with DOM boundary stubs;
    // native observer scheduling and browser capture are not simulated.
    const cancel = vi.fn();
    vi.mocked(useCoordinateDrag).mockReturnValueOnce({
      dragging: false, cancel,
      handlers: { onPointerDown: vi.fn(), onPointerMove: vi.fn(), onPointerUp: vi.fn(), onPointerCancel: vi.fn(), onLostPointerCapture: vi.fn() },
    });
    const panel = { parentElement: null };
    const root = { parentElement: panel, closest: vi.fn<() => object | null>(() => null) };
    vi.mocked(useRef).mockReturnValueOnce({ current: root });
    const effects: (() => void | (() => void))[] = [];
    vi.mocked(useEffect).mockImplementation((effect) => { effects.push(effect); });
    const observe = vi.fn();
    const disconnect = vi.fn();
    let notify = () => {};
    vi.stubGlobal("MutationObserver", class {
      constructor(callback: () => void) { notify = callback; }
      observe = observe;
      disconnect = disconnect;
    });
    renderToStaticMarkup(<VectorLaboratory mode={mode} />);
    const cleanup = effects[0]();
    expect(observe).toHaveBeenCalledWith(panel, { attributes: true, attributeFilter: ["hidden"] });
    expect(cancel).not.toHaveBeenCalled();
    root.closest.mockReturnValue(panel);
    notify();
    expect(cancel).toHaveBeenCalledTimes(1);
    root.closest.mockReturnValue(null);
    notify();
    expect(cancel).toHaveBeenCalledTimes(1);
    if (typeof cleanup === "function") cleanup();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
