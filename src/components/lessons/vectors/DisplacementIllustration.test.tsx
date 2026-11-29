import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import DisplacementIllustration, { type DisplacementIllustrationKind } from "./DisplacementIllustration";

const kinds = ['position','displacement','components','translated'] as const;
function render(kind: DisplacementIllustrationKind) { return renderToStaticMarkup(<DisplacementIllustration kind={kind} />); }
function arrows(html: string) {
  return [...html.matchAll(/class="vector-arrow-line" x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/g)]
    .map((m) => m.slice(1).map(Number));
}
describe('Original displacement illustrations', () => {
  it.each(kinds)('renders %s as accessible static SVG with visible points and readable label margins', (kind) => {
    const html = render(kind);
    expect(html).toContain('role="img" aria-label=');
    expect(html).toContain('<figcaption>');
    expect(html).toContain('preserveAspectRatio="xMidYMid meet"');
    expect(html).not.toContain('astro-island'); expect(html).not.toContain('<script');
    const [,width,height] = html.match(/viewBox="0 0 ([\d]+) ([\d]+)"/)!;
    for (const match of html.matchAll(/class="point-marker-dot" cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/g)) {
      const [x,y,r] = match.slice(1).map(Number);
      expect(x-r-1).toBeGreaterThan(0); expect(x+r+1).toBeLessThan(Number(width));
      expect(y-r-12-16).toBeGreaterThan(0); expect(y+r+1).toBeLessThan(Number(height));
    }
  });
  it('distinguishes a position from an arrow between two positions', () => {
    expect(arrows(render('position'))).toHaveLength(0);
    expect(render('position')).toContain('cx="90" cy="150" r="5"');
    expect(render('position')).toContain('P = (1, 1)');
    expect(arrows(render('displacement'))).toEqual([[90,150,210,70]]);
  });
  it('shows perpendicular components of 3 and 2 with the same 40-unit axis scaling', () => {
    const html = render('components');
    expect(html).toContain('x1="90" y1="150" x2="210" y2="150"');
    expect(html).toContain('x1="210" y1="150" x2="210" y2="70" stroke-dasharray="5 4"');
    expect(html).toContain('>3 right</text>'); expect(html).toContain('>2 up</text>');
    const [[x1,y1,x2,y2]] = arrows(html);
    expect((x2-x1)/3).toBe((y1-y2)/2); expect((x2-x1)/3).toBe(40);
  });
  it('draws exactly equal translated displacements and distinguishes them without color alone', () => {
    const html = render('translated'); const lines = arrows(html);
    expect(lines).toEqual([[65,160,185,80],[105,200,225,120]]);
    for (const [x1,y1,x2,y2] of lines) {expect(x2-x1).toBe(120);expect(y2-y1).toBe(-80);}
    expect(html).toContain('displacement-story-reference');
    expect(html).toContain('solid arrow'); expect(html).toContain('dashed reference');
    expect(html).toContain('>P′</text>'); expect(html).toContain('>Q′</text>');
  });
  it('keeps SVG arrowhead identifiers unique across a composed story', () => {
    const html = renderToStaticMarkup(<>{kinds.map((kind)=><DisplacementIllustration key={kind} kind={kind}/>)}</>);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m)=>m[1]);
    expect(ids).toHaveLength(4); expect(new Set(ids).size).toBe(ids.length);
  });
  it('rejects unknown illustration kinds', () => {
    expect(()=>render('unknown' as DisplacementIllustrationKind)).toThrow(Error);
  });
});
