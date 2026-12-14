import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ExploreArrowPreview, { type ExplorePreviewPoint } from "./ExploreArrowPreview";

const coordinates = Object.freeze({ originX: 228, originY: 228, scale: 34 });
const viewBox = "208 72 210 176";
const A = Object.freeze({ x: 1, y: 1 }), B = Object.freeze({ x: 5, y: 4 }), O = Object.freeze({ x: 0, y: 0 });
const neutral = { className: "discover-initial", color: "inherit" } as const;
const destination = { className: "discover-destination", color: "horizontal" } as const;
const origin = { ...neutral, radius: 6 } as const;
const pointsForJourney = (returning = false): readonly ExplorePreviewPoint[] => [
  { id: "initial", role: "initial", position: returning ? B : A, ...neutral },
  { id: "destination", role: "destination", position: returning ? A : B, ...destination },
  { id: "origin", role: "origin", position: O, ...origin },
];

describe("Shared Explore arrow preview", () => {
  it.each([
    [A, B, 262, 194, 398, 92],
    [B, A, 398, 92, 262, 194],
    [O, B, 228, 228, 398, 92],
  ])("retains exact endpoints and direction for %o → %o", (start, end, x1, y1, x2, y2) => {
    const html = renderToStaticMarkup(<ExploreArrowPreview start={start} end={end} coordinates={coordinates} viewBox={viewBox}
      points={pointsForJourney()} />);
    expect(html).toContain(`x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`);
    expect(html).toContain(`cx="${x1}" cy="${y1}" r="${start === O ? 6 : 12}"`);
    expect(html).toContain(`cx="${x2}" cy="${y2}" r="${end === O ? 6 : 12}"`);
    expect(html).toContain('refX="5" refY="2.5" orient="auto"');
    expect(html).toContain('marker-end="url(#vector-arrow-');
    expect(html.indexOf('data-preview-point="initial"')).toBeLessThan(html.indexOf('class="vector-arrow"'));
    expect(html.indexOf('data-preview-point="destination"')).toBeLessThan(html.indexOf('class="vector-arrow"'));
    expect(html).toContain('preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"');
  });
  it("keeps endpoint markers and stroke-unit arrowheads within the common frame", () => {
    // The preview stylesheet uses a 4.5-unit shaft, with the primitive's 5×5
    // stroke-unit marker. Bound its rotated triangle as well as both point rings.
    const left = 208, top = 72, right = 418, bottom = 248;
    for (const [from, to] of [[[262, 194], [398, 92]], [[398, 92], [262, 194]], [[228, 228], [398, 92]]]) {
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      const ux = (to[0] - from[0]) / length, uy = (to[1] - from[1]) / length;
      const headLength = 22.5, halfWidth = 11.25;
      const base = [to[0] - headLength * ux, to[1] - headLength * uy];
      for (const [u, v] of [to, [base[0] - halfWidth * uy, base[1] + halfWidth * ux], [base[0] + halfWidth * uy, base[1] - halfWidth * ux]]) {
        expect(u).toBeGreaterThan(left); expect(u).toBeLessThan(right);
        expect(v).toBeGreaterThan(top); expect(v).toBeLessThan(bottom);
      }
      // Includes the reused hollow destination's 3-unit stroke.
      for (const [u, v] of [from, to]) {
        expect(u - 14).toBeGreaterThan(left); expect(u + 14).toBeLessThan(right);
        expect(v - 14).toBeGreaterThan(top); expect(v + 14).toBeLessThan(bottom);
      }
      // The origin is drawn above the shaft, but lies outside every arrowhead's
      // enclosing circle, including the reversed arrow ending at A.
      expect(Math.hypot(to[0] - 228, to[1] - 228)).toBeGreaterThan(Math.hypot(headLength, halfWidth) + 6);
    }
  });
  it("preserves mathematical color roles without changing primitive defaults", () => {
    const html = renderToStaticMarkup(<ExploreArrowPreview start={B} end={A} coordinates={coordinates} viewBox={viewBox}
      points={pointsForJourney(true)} />);
    expect(html).toContain('class="discover-initial" data-preview-point="initial" data-point-role="initial"><g class="point-marker" style="color:inherit"><circle class="point-marker-dot" cx="398" cy="92"');
    expect(html).toContain('class="discover-destination" data-preview-point="destination" data-point-role="destination"><g class="point-marker" style="color:var(--math-horizontal)"><circle class="point-marker-dot" cx="262" cy="194"');
    expect(html).toContain('color:var(--math-vector)');
    expect(html).not.toContain('<button'); expect(html).not.toContain('tabindex=');
  });
  it("reuses the plane's hollow destination and solid neutral styles without contrast outlines", () => {
    const html = renderToStaticMarkup(<ExploreArrowPreview start={O} end={B} coordinates={coordinates} viewBox={viewBox}
      points={pointsForJourney()} />);
    expect(html).toContain('class="discover-initial" data-preview-point="initial" data-point-role="initial"><g class="point-marker" style="color:inherit">');
    expect(html).toContain('class="discover-destination" data-preview-point="destination" data-point-role="destination"><g class="point-marker" style="color:var(--math-horizontal)">');
    expect(html).not.toContain("point-marker-outlined");
    expect(html).not.toMatch(/color:#[0-9a-f]/i);
  });
  it.each([false, true])("keeps all three scene points and a visible origin above the shaft (returning=%s)", returning => {
    for (const [start, end] of [[A, B], [B, A], [O, B]]) {
      const html = renderToStaticMarkup(<ExploreArrowPreview start={start} end={end} coordinates={coordinates} viewBox={viewBox}
        points={pointsForJourney(returning)} />);
      expect(html.match(/data-preview-point=/g)).toHaveLength(3);
      expect(html).toContain('class="discover-initial" data-preview-point="origin" data-point-role="origin"><g class="point-marker" style="color:inherit"><circle class="point-marker-dot" cx="228" cy="228" r="6"');
      expect(html.indexOf('data-preview-point="origin"')).toBeGreaterThan(html.indexOf('class="vector-arrow-line"'));
    }
  });
});
