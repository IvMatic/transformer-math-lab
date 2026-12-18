import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ExploreChoiceTile } from "../../learning/ExploreInputs";
import VectorTransformerWorkspace, { EmbeddingLookup, EmbeddingHeatmap, SignedEmbeddingBars, IndexedComponentControl } from "./VectorTransformerWorkspace";
import { EMBEDDING_DIMENSIONS, SYNTHETIC_TOKENS, syntheticEmbedding, formatComponent, componentOpacity } from "../../../lib/math/syntheticEmbeddings";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useState: vi.fn(actual.useState), useRef: vi.fn(actual.useRef), useId: vi.fn(actual.useId), useEffect: vi.fn(actual.useEffect) };
});
afterEach(() => { for (const hook of [useState, useRef, useId, useEffect]) vi.mocked(hook).mockReset(); });
function nodes(tree: ReactNode, type: unknown): any[] {
  if (Array.isArray(tree)) return tree.flatMap(item => nodes(item, type));
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type)];
}
// Controlled React hook slots, not a DOM/browser simulator. Native focus,
// hydration, touch hit testing and screen-reader output require browser QA.
function reference() {
  let state: any, hidden = false, open = true;
  const root = { isConnected: true, ownerDocument: { hidden: false }, closest: (query: string) => query === "dialog" ? { open } : hidden ? {} : null };
  const ref = { current: root };
  const tree = () => {
    vi.mocked(useState).mockImplementation(((initial: unknown) => {
      state ??= initial;
      return [state, (next: any) => { state = typeof next === "function" ? next(state) : next; }];
    }) as typeof useState);
    vi.mocked(useRef).mockReturnValue(ref);
    return VectorTransformerWorkspace();
  };
  return { tree, state: () => state, root, close: () => { open = false; hidden = true; }, reopen: () => { open = true; hidden = false; },
    buttons: (label: string) => nodes(nodes(tree(), "div").find(n => n["aria-label"] === label)?.children, ExploreChoiceTile),
    lookup: () => nodes(tree(), EmbeddingLookup)[0], bars: () => nodes(tree(), SignedEmbeddingBars)[0], heatmap: () => nodes(tree(), EmbeddingHeatmap)[0], inspector: () => nodes(tree(), IndexedComponentControl)[0],
  };
}

describe("Lesson 01 scientific Transformer reference", () => {
  it("server-renders three connected themes, accessible mathematics and optional depth without assessment or rewards", () => {
    const html = renderToStaticMarkup(<VectorTransformerWorkspace />);
    expect(html.match(/<section /g)).toHaveLength(3);
    expect(html.match(/<details /g)).toHaveLength(3);
    for (const text of ["Vectors can represent information.", "Reading the components.", "More components. The same idea.", "The Maths", "The Science", "About the Data", "learned during training", "contextual representations", "changing dimensions here selects another example", "retain geometric meaning", "not measurements from a trained model"]) expect(html).toContain(text);
    expect(html).toContain("<math"); expect(html).not.toContain("katex-error");
    for (const absent of ["Check", " XP", "attention weights", "cosine", "No content yet."]) expect(html).not.toContain(absent);
    expect(html.match(/aria-live="polite"/g)).toHaveLength(2);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it.each(SYNTHETIC_TOKENS)("keeps $token's six-dimensional notation, table, bars and heatmap numerically consistent", ({ id, token, values }) => {
    const lookup = renderToStaticMarkup(<EmbeddingLookup tokenId={id} componentIndex={5} />);
    expect(lookup).toContain(`ID}\\;${id}`); // KaTeX annotation retains the exact ID-key equation.
    expect(lookup).toContain(`underline{${formatComponent(values[5]).replace("−", "-")}}`);
    // The underlined component varies by token, including signed entries.
    const chart = SignedEmbeddingBars({ tokenId: id, index: 0, onInspect: vi.fn() });
    const groups = nodes(chart, "g"); expect(groups).toHaveLength(6);
    for (const [i, v] of values.entries()) {
      const rect = nodes(groups[i].children, "rect").find(r => /transformer-bar-(value|zero)$/.test(r.className));
      expect(rect.height).toBe(v === 0 ? 4 : Math.abs(v) * 70);
      expect(rect.y).toBe(v > 0 ? 100 - Math.abs(v) * 70 : v === 0 ? 98 : 100);
      expect(nodes(groups[i].children, "title")[0].children).toContain(formatComponent(v));
    }
    const heatmap = renderToStaticMarkup(<EmbeddingHeatmap tokenId={id} dimension={6} index={0} onInspect={vi.fn()} />);
    for (const [i, value] of values.entries()) expect(heatmap).toContain(`${token}, component ${i + 1}: ${formatComponent(value)}`);
  });
  it.each(EMBEDDING_DIMENSIONS)("renders every component in dimension %i, including the final index, without truncation", dimension => {
    const html = renderToStaticMarkup(<EmbeddingHeatmap tokenId={25} dimension={dimension} index={dimension - 1} onInspect={vi.fn()} />);
    expect(html.match(/data-component-index=/g)).toHaveLength(dimension);
    expect(html.match(new RegExp(`data-component-index="${dimension - 1}"`, "g"))).toHaveLength(1);
    expect(html.match(/class="transformer-cell-selection"/g)).toHaveLength(1);
    const last = syntheticEmbedding(25, dimension).at(-1)!;
    expect(html).toContain(`tree, component ${dimension}: ${formatComponent(last)}`);
    expect(html).toContain(`fill-opacity="${componentOpacity(last)}"`);
    expect(html).not.toContain('component 1: +0.8');
  });
  it("synchronizes one token and six-component inspection across every view", () => {
    const page = reference();
    page.buttons("Shared token selection")[1].onClick();
    expect(page.lookup().tokenId).toBe(18); expect(page.bars().tokenId).toBe(18); expect(page.heatmap().tokenId).toBe(18);
    page.bars().onInspect(4);
    expect(page.lookup().componentIndex).toBe(4); expect(page.heatmap().index).toBe(4);
    expect(page.inspector()).toBeUndefined(); // Six-component buttons already provide the accessible alternative.
    page.buttons("Shared token selection")[2].onClick();
    page.heatmap().onInspect(5);
    expect(page.lookup()).toMatchObject({ tokenId: 25, componentIndex: 5 });
    expect(page.bars()).toMatchObject({ tokenId: 25, index: 5 });
  });
  it("inspects every dimension, keeps six-values stable, and validates the index after dimension changes", () => {
    const page = reference(); page.bars().onInspect(3);
    page.buttons("Illustrative vector dimension")[3].onClick();
    expect(page.heatmap().dimension).toBe(768);
    page.inspector().onInspect(767); expect(page.heatmap().index).toBe(767);
    expect(page.bars().index).toBe(3);
    page.buttons("Illustrative vector dimension")[1].onClick();
    expect(page.heatmap()).toMatchObject({ dimension: 32, index: 0 });
    page.inspector().onInspect(31);
    page.buttons("Illustrative vector dimension")[0].onClick();
    expect(page.heatmap()).toMatchObject({ dimension: 6, index: 3 });
    expect(() => page.heatmap().onInspect(6)).toThrow(RangeError);
    expect(() => page.bars().onInspect(-1)).toThrow(RangeError);
    expect(page.lookup().componentIndex).toBe(3);
  });
  it("retains selection across close/reopen and rejects hidden, closed, detached or document-hidden callbacks", () => {
    const page = reference(); page.buttons("Shared token selection")[2].onClick();
    const saved = page.state(), stale = page.bars().onInspect;
    page.close(); stale(2); page.heatmap().onInspect(1); page.buttons("Illustrative vector dimension")[2].onClick();
    expect(page.state()).toBe(saved);
    page.reopen(); expect(page.lookup().tokenId).toBe(25);
    page.root.ownerDocument.hidden = true; stale(2); expect(page.state()).toBe(saved);
    page.root.ownerDocument.hidden = false; page.root.isConnected = false; stale(2); expect(page.state()).toBe(saved);
    page.root.isConnected = true; page.bars().onInspect(2); expect(page.lookup().componentIndex).toBe(2);
  });
  it("offers six named native inspection buttons and four native dimension choices", () => {
    const page = reference();
    expect(page.buttons("Six-dimensional component selection").map(b => b["aria-label"])).toEqual(Array.from({ length: 6 }, (_, i) => `Inspect embedding component ${i + 1}`));
    const choices = page.buttons("Illustrative vector dimension");
    expect(choices.map(b => b.children)).toEqual([6, 32, 128, 768]);
    expect(choices.filter(b => b.selected)).toHaveLength(1);
    expect(ExploreChoiceTile(choices[0]).props.type).toBe("button");
  });
  it("reuses production textbook, equations, depth and choice tiles without repeated token controls", () => {
    const html = renderToStaticMarkup(<VectorTransformerWorkspace />);
    expect(html).toContain('class="vector-math-textbook vector-transformer-textbook"');
    expect(html).toContain('class="math-book-introduction"');
    expect(html.match(/class="math-depth"/g)).toHaveLength(3);
    expect(html.match(/class="math-equation"/g)).toHaveLength(2);
    expect(html.match(/class="explore-choice-tile"/g)).toHaveLength(13);
    expect(html.match(/aria-label="Shared token selection"/g)).toHaveLength(1);
    expect(html.match(/data-component-index=/g)).toHaveLength(6);
    expect(html).not.toContain('transformer-heatmap-token');
    expect(html).not.toContain('transformer-synthetic');
    // The full vector has one principal color; signed heatmap classes do not leak into notation.
    expect(html).toContain('class="enclosing transformer-vector"');
    const equation = renderToStaticMarkup(<EmbeddingLookup tokenId={12} componentIndex={0} />);
    expect(equation).not.toContain('transformer-positive'); expect(equation).not.toContain('transformer-negative');
  });
});

describe("Accessible indexed numerical inspection", () => {
  it("handles empty, invalid and boundary inputs without changing the last valid component", () => {
    let draft = "1", index = 0;
    const inspect = vi.fn((next: number) => { index = next; });
    vi.mocked(useId).mockReturnValue("index-test");
    vi.mocked(useEffect).mockImplementation(() => {});
    vi.mocked(useState).mockImplementation((() => [draft, (next: string) => { draft = next; }]) as typeof useState);
    const tree = () => IndexedComponentControl({ dimension: 768, index, onInspect: inspect });
    const input = () => nodes(tree(), "input")[0];
    expect(nodes(tree(), "button")[0].disabled).toBe(true);
    for (const value of ["", "0", "769", "1.5", "NaN"]) {
      input().onChange({ currentTarget: { value } });
      expect(input()["aria-invalid"]).toBe(true); expect(index).toBe(0);
      input().onBlur(); expect(draft).toBe("1");
    }
    expect(inspect).not.toHaveBeenCalled();
    input().onChange({ currentTarget: { value: "768" } });
    expect(index).toBe(767); expect(input()["aria-invalid"]).toBeUndefined();
    expect(nodes(tree(), "button")[1].disabled).toBe(true);
    nodes(tree(), "button")[0].onClick(); expect(index).toBe(766);
    expect(input().min).toBe(1); expect(input().max).toBe(768); expect(input().step).toBe(1);
  });
});
