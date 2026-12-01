import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useId, useReducer, useState, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createVectorCoefficientState, vectorCoefficientReducer, type VectorCoefficientAction } from "../../lib/exercises/vectorCoefficients";
import VectorCoefficientExercise from "./VectorCoefficientExercise";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useId: vi.fn(actual.useId), useReducer: vi.fn(actual.useReducer), useState: vi.fn(actual.useState) };
});
afterEach(() => { for (const hook of [useId, useReducer, useState]) vi.mocked(hook).mockReset(); });
interface Props {
  children?: ReactNode; value?: string; disabled?: boolean;
  onClick?: () => void; onChange?: (event: { target: { value: string } }) => void;
  onSubmit?: (event: { preventDefault: () => void }) => void;
}
function elements(node: ReactNode, type: string): Props[] {
  if (Array.isArray(node)) return node.flatMap(n => elements(n, type));
  if (!isValidElement<Props>(node)) return [];
  return [...(node.type === type ? [node.props] : []), ...elements(node.props.children, type)];
}
// Retained hook-slot boundary harness; this is not browser mounting/hydration.
function activity() {
  let state = createVectorCoefficientState(), hint = false;
  vi.mocked(useId).mockReturnValue("coefficient-test");
  vi.mocked(useReducer).mockImplementation((() => [state, (action: VectorCoefficientAction) => { state = vectorCoefficientReducer(state, action); }]) as typeof useReducer);
  vi.mocked(useState).mockImplementation((() => [hint, (update: (before: boolean) => boolean) => { hint = typeof update === "function" ? update(hint) : update; }]) as typeof useState);
  const tree = () => VectorCoefficientExercise();
  return {
    tree, state: () => state, html: () => renderToStaticMarkup(tree()),
    input(index: 0 | 1, value: string) { elements(tree(), "input")[index].onChange!({ target: { value } }); },
    check() { elements(tree(), "form")[0].onSubmit!({ preventDefault: vi.fn() }); },
    click(label: string) { elements(tree(), "button").find(b => b.children === label)!.onClick!(); },
  };
}

describe("Interactive coefficient notation", () => {
  it("starts with empty inline fields, one labeled target and no numerical answer disclosure", () => {
    const html = renderToStaticMarkup(<VectorCoefficientExercise />);
    expect((html.match(/value=""/g) ?? [])).toHaveLength(2);
    expect((html.match(/class="vector-arrow-line"/g) ?? [])).toHaveLength(1);
    expect(html).toContain('x1="170" y1="170" x2="95" y2="70"');
    expect(html).toContain('>v</text>');
    expect(html).not.toContain('(-3, 4)');
    expect(html).not.toContain('Submitted u:');
    expect(html).not.toContain('class="vector-coefficient-submitted"');
    expect(html).not.toContain('Count grid units from the origin.');
    expect(html).toContain('aria-label="Coefficient a of standard basis vector e₁"');
    expect(html).toContain('aria-label="Coefficient b of standard basis vector e₂"');
    expect(html).toContain('min="-5" max="5" step="1"');
    expect(html).toContain('role="status" aria-live="polite" aria-atomic="true"></div>');
    expect(html).toContain('Complete v = a e₁ + b e₂');
  });
  it("does not reveal submitted geometry just by entering the correct coefficients", () => {
    const a = activity(); a.input(0, "-3"); a.input(1, "4");
    expect(a.html()).not.toContain('class="vector-coefficient-submitted"');
    expect(a.html()).not.toContain('(-3, 4)');
    expect(a.html()).not.toContain('Correct.');
  });
  it("shows correct submitted geometry and the completed KaTeX decomposition only after checking", () => {
    const a = activity(); a.input(0, "-3"); a.input(1, "4"); a.check();
    const html = a.html();
    expect(html).toContain('Correct. Your coefficients reproduce the target vector.');
    expect((html.match(/class="vector-arrow-line"/g) ?? [])).toHaveLength(2);
    expect(html).toContain('class="vector-coefficient-submitted"');
    expect(html).toContain('>u</text>');
    expect(html).toContain(String.raw`\mathbf{v}=(-3)\mathbf{e}_1+(4)\mathbf{e}_2`);
    expect(html).toContain('<math'); expect(html).not.toContain('katex-error');
  });
  it("renders incorrect signed coefficients as a distinct submitted vector with contextual feedback", () => {
    const a = activity(); a.input(0, "-3"); a.input(1, "-4"); a.check();
    const html = a.html();
    expect(html).toContain('horizontal component matches');
    expect(html).toContain('x1="170" y1="170" x2="95" y2="270"');
    expect(html).toContain('Dashed orange u'); expect(html).toContain('Solid blue v');
    expect(html).not.toContain('class="vector-coefficient-completed"');
  });
  it("renders a submitted zero as one point without an invented submitted arrowhead", () => {
    const a = activity(); a.input(0, "0"); a.input(1, "0"); a.check();
    const html = a.html();
    expect(html).toContain('>u = 0</text>');
    expect((html.match(/<marker/g) ?? [])).toHaveLength(1);
    expect((html.match(/class="point-marker-dot"/g) ?? [])).toHaveLength(1);
  });
  it("handles empty and invalid entries without drawing submitted geometry or disclosing target coordinates", () => {
    const a = activity();
    for (const invalid of ["", "-", "1.5", "6", "Infinity"]) {
      a.input(0, invalid); a.input(1, "4"); a.check();
      expect(a.html()).toContain('Enter both coefficients as integers');
      expect(a.html()).toContain('aria-invalid="true"');
      expect(a.html()).not.toContain('class="vector-coefficient-submitted"');
      expect(a.html()).not.toContain('(-3, 4)');
    }
  });
  it("invalidates correct and incorrect feedback and geometry on edits while permitting unlimited attempts", () => {
    const a = activity();
    for (const first of ["-3", "2", "-3"]) {
      a.input(0, first); a.input(1, "4"); a.check();
      expect(a.html()).toContain('class="vector-coefficient-submitted"');
      expect(elements(a.tree(), "button").some(b => b.disabled)).toBe(false);
      a.input(0, "");
      expect(a.state().submission).toBeNull();
      expect(a.html()).not.toContain('class="vector-coefficient-submitted"');
      expect(a.html()).not.toContain('class="vector-coefficient-completed"');
    }
  });
  it("makes hints optional and resets both answers, submission and hint visibility", () => {
    const a = activity(); a.click("Show hint");
    expect(a.html()).toContain('Count grid units from the origin.');
    expect(a.html()).not.toContain('(-3, 4)');
    a.click("Hide hint"); expect(a.html()).not.toContain('Count grid units from the origin.');
    a.click("Show hint"); a.input(0, "-3"); a.input(1, "4"); a.check(); a.click("Reset");
    expect(a.state()).toEqual(createVectorCoefficientState());
    expect(a.html()).not.toContain('Count grid units from the origin.');
  });
  it("uses unique IDs and empty inputs across independent server-rendered instances", () => {
    const html = renderToStaticMarkup(<><VectorCoefficientExercise /><VectorCoefficientExercise /></>);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    expect((html.match(/value=""/g) ?? [])).toHaveLength(4);
    expect((html.match(/aria-expanded="false"/g) ?? [])).toHaveLength(2);
  });
});
