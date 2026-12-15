import { isValidElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ExploreChoiceTile, ExploreNumberTiles, ExploreComponentSlots, ExploreResetButton } from "./ExploreInputs";

function buttons(tree: ReactNode): any[] {
  if (Array.isArray(tree)) return tree.flatMap(buttons);
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  if (tree.type === ExploreChoiceTile) return buttons(ExploreChoiceTile(tree.props as Parameters<typeof ExploreChoiceTile>[0]));
  return [...(tree.type === 'button' ? [tree.props] : []), ...buttons(tree.props.children)];
}
describe("Controlled Explore presentation controls", () => {
  it("forwards native choice semantics, disabled state and the owner's action", () => {
    const onClick = vi.fn(); const tile = ExploreChoiceTile({ selected: true, disabled: true, onClick, children: 'Arrow' });
    expect(tile.props).toMatchObject({ type: 'button', 'aria-pressed': true, disabled: true, onClick });
  });
  it("renders all authored signed choices and distinguishes zero from unanswered", () => {
    const values = Object.freeze([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]);
    const onChange = vi.fn(); const props = { values, value: null, onChange, label: 'Choose a component' };
    const initial = buttons(ExploreNumberTiles(props)); expect(initial).toHaveLength(13);
    expect(initial.every(b => b['aria-pressed'] === false)).toBe(true);
    initial[6].onClick(); expect(onChange).toHaveBeenCalledWith(0);
    expect(buttons(ExploreNumberTiles({ ...props, value: 0 })).filter(b => b['aria-pressed']).map(b => b.children)).toEqual([0]);
    expect(values).toEqual([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]);
  });
  it("keeps component slots independently selectable with accessible names and controlled values", () => {
    const values = Object.freeze([null, 0] as const), onActivate = vi.fn();
    const tree = ExploreComponentSlots({ values, activeIndex: 0, onActivate, label: 'Vector components' });
    const fields = buttons(tree);
    expect(fields.map(f => f['aria-label'])).toEqual(['Horizontal component: unanswered', 'Vertical component: 0']);
    expect(fields.map(f => f.children)).toEqual(['?', 0]); fields[1].onClick(); expect(onActivate).toHaveBeenCalledWith(1);
    expect(values).toEqual([null, 0]);
  });
  it("keeps numerical controls native and disabled when requested", () => {
    const tree = ExploreNumberTiles({ values: [-1, 0, 1], value: null, onChange: vi.fn(), disabled: true, label: 'Numbers' });
    expect(buttons(tree).every(b => b.disabled && b.type === 'button')).toBe(true);
    const html = renderToStaticMarkup(tree); expect(html).toContain('role="group" aria-label="Numbers"');
    expect(html).not.toContain('tabindex="-1"'); expect(html).not.toContain('onkeydown');
  });
  it.each([{ values: [] }, { values: [0, 0] }, { values: [NaN] }, { values: [Infinity] }, { values: [-Infinity] }])("rejects invalid authored choices $values", ({ values }) => {
    expect(() => ExploreNumberTiles({ values, value: null, onChange: vi.fn(), label: 'Numbers' })).toThrow(RangeError);
  });
  it("rejects invalid selected values and nonfinite slots without rounding or correcting them", () => {
    expect(() => ExploreNumberTiles({ values: [0, 1], value: 2, onChange: vi.fn(), label: 'Numbers' })).toThrow(RangeError);
    expect(() => ExploreComponentSlots({ values: [0, Infinity], activeIndex: 0, onActivate: vi.fn(), label: 'Components' })).toThrow(RangeError);
    const fields = buttons(ExploreComponentSlots({ values: [-0.5, 0], activeIndex: 1, onActivate: vi.fn(), label: 'Components' }));
    expect(fields.map(f => f.children)).toEqual([-0.5, 0]);
  });
  it("uses an accessible reset control and leaves all reset state with its parent", () => {
    const onReset = vi.fn(); const tree = ExploreResetButton({ onReset });
    expect(tree.props).toMatchObject({ type: 'button', 'aria-label': 'Start over' });
    tree.props.onClick(); expect(onReset).toHaveBeenCalledOnce();
    expect(renderToStaticMarkup(tree)).toContain('aria-hidden="true" focusable="false"');
  });
  it.each([0, 1] as const)("keeps fixed component %s noninteractive in ordered-pair notation", fixedIndex => {
    const values: [number | null, number | null] = fixedIndex === 0 ? [0, null] : [null, 0];
    const onActivate = vi.fn();
    const tree = ExploreComponentSlots({ values, activeIndex: fixedIndex === 0 ? 1 : 0, onActivate,
      fixed: fixedIndex === 0 ? [true, false] : [false, true], format: "pair", label: "Displacement" });
    const fields = buttons(tree);
    expect(fields).toHaveLength(1); expect(fields[0].type).toBe("button");
    expect(fields[0]['aria-label']).toContain("unanswered");
    fields[0].onClick(); expect(onActivate).toHaveBeenCalledWith(fixedIndex === 0 ? 1 : 0);
    const html = renderToStaticMarkup(tree);
    expect(html).toContain('explore-component-pair'); expect(html).toContain('0 (fixed)');
    expect(html).toContain('aria-hidden="true">(</span>'); expect(html).toContain('aria-hidden="true">,</span>');
    expect(html).not.toContain('tabindex="-1"');
  });
  it("rejects an unanswered fixed component rather than displaying a false zero", () => {
    expect(() => ExploreComponentSlots({ values: [null, null], fixed: [true, false], activeIndex: 1, onActivate: vi.fn(), label: "Components" })).toThrow(RangeError);
  });
});
