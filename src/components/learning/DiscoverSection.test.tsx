import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import DiscoverSection, { DISCOVER_SECTIONS, type DiscoverSectionKind } from "./DiscoverSection";

const canonical = [
  ['introduction', '01', 'Introduction'], ['predict', '02', 'Predict'], ['investigate', '03', 'Investigate'],
  ['understand', '04', 'Understand'], ['explain-reflect', '04', 'Explain and reflect'], ['explore-further', '05', 'Explore further'],
] as const;
describe("DiscoverSection static semantics", () => {
  it.each(canonical)("derives %s numbering and label from its semantic kind", (kind, number, label) => {
    const html = renderToStaticMarkup(<DiscoverSection kind={kind} id={`test-${kind}`}><p>Lesson-specific content.</p></DiscoverSection>);
    expect(html).toContain(`data-discover-kind="${kind}"`);
    expect(html).toContain(`aria-labelledby="test-${kind}-heading"`);
    expect(html).toContain(`<h3 id="test-${kind}-heading">`);
    expect(html).toContain(`aria-hidden="true">${number}</span><span>${label}</span>`);
    expect(html).toContain('<p>Lesson-specific content.</p>');
    expect(html).not.toContain('astro-island');
    expect(html).not.toContain('<script');
  });
  it("keeps the canonical order and immutable metadata", () => {
    expect(Object.keys(DISCOVER_SECTIONS)).toEqual(canonical.map(([kind]) => kind));
    expect(Object.isFrozen(DISCOVER_SECTIONS)).toBe(true);
    for (const entry of Object.values(DISCOVER_SECTIONS)) expect(Object.isFrozen(entry)).toBe(true);
  });
  it("supports arbitrary mathematical children without inventing interaction state", () => {
    const html = renderToStaticMarkup(<DiscoverSection kind="explain-reflect" id="phase-proof"><p>Q − P = (3, 2)</p><details><summary>Show derivation</summary><p>Proof.</p></details></DiscoverSection>);
    expect(html).toContain('Q − P = (3, 2)');
    expect(html).toContain('<details><summary>Show derivation</summary>');
    expect(html).not.toContain('required');
    expect(html).not.toContain('disabled');
  });
  it("keeps authored section and heading identifiers unique across instances", () => {
    const html = renderToStaticMarkup(<><DiscoverSection kind="predict" id="phase-a-predict" /><DiscoverSection kind="predict" id="phase-b-predict" /></>);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toHaveLength(4);
    expect(new Set(ids).size).toBe(4);
  });
  it.each(['', 'two words'])("rejects an invalid stable section ID %s", (id) => {
    expect(() => renderToStaticMarkup(<DiscoverSection kind="predict" id={id} />)).toThrow(Error);
  });
  it("rejects unknown section kinds", () => {
    expect(() => renderToStaticMarkup(<DiscoverSection kind={'arbitrary' as DiscoverSectionKind} id="test" />)).toThrow(Error);
  });
});
