import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import VectorMathWorkspace from "./VectorMathWorkspace";
import LearningWorkspace from "../../learning/LearningWorkspace";
import { equivalentDisplacementScene } from "../../../lib/math/componentConstruction";
import { EquivalentDisplacementFigure, VectorNotation } from "./GroupBFigures";

describe("Continuous Lesson 01 Math textbook", () => {
  it("server-renders the complete narrative and exactly two principal planes without JavaScript", () => {
    const html = renderToStaticMarkup(<VectorMathWorkspace />);
    for (const text of ["A vector describes a displacement.", "Two numbers. One vector.", "Beyond the plane"]) expect(html).toContain(text);
    expect(html.match(/class="cartesian-plane"/g)).toHaveLength(2);
    expect(html).toContain("The shifts cancel; the displacement is unchanged");
    expect(html.match(/<details class="math-depth">/g)).toHaveLength(2);
    expect(html).toContain("Why finish minus start?");
    expect(html).toContain("Why does the starting position not matter?");
    expect(html).toContain("Displacement is one interpretation");
    expect(html).toContain("vectors also represent tokens and other model states");
    expect(html).toContain("Vectors can also have complex components");
    expect(html).toContain("In this course, we primarily work with real vectors");
    expect(html).toContain(String.raw`\mathbb{C}^n`);
    expect(html).not.toContain("katex-error");
    expect(html).toContain('encoding="application/x-tex"');
    for (const tex of [String.raw`\overrightarrow{AB}=(x_B-x_A,\;y_B-y_A)`, String.raw`\Delta x=x_B-x_A`, String.raw`\Delta y=y_B-y_A`, String.raw`(x_B+s)-(x_A+s)`, String.raw`=-\overrightarrow{AB}`, String.raw`\mathbf{0}=(0,0)`, String.raw`\mathbf{v}=\begin{pmatrix}v_1\\\vdots\\v_n\end{pmatrix}\in\mathbb{R}^n`]) expect(html).toContain(tex);
    // Exactly one live worked calculation; no repeated numerical examples below it.
    expect(html.split(String.raw`\overrightarrow{AB}=(1-(-2),\;1-3)=(3,-2)`)).toHaveLength(2);
    for (const obsolete of ["Recall the first movement", "Explore’s horizontal and vertical examples", "Three equal displacements", "Fractional (1.5, −0.5)"]) expect(html).not.toContain(obsolete);
    for (const absent of [">Check<", "XP", "data-learning-activity", "type=\"range\"", "scalar multiplication", "dot product"]) expect(html).not.toContain(absent);
  });
  it("uses bold vector symbols in Math while preserving Explore's arrow notation", () => {
    const math = renderToStaticMarkup(<VectorMathWorkspace />);
    expect(math).toContain(String.raw`\mathbf{0}`);
    expect(math).toContain(String.raw`\mathbf{v}`);
    expect(math).not.toContain(String.raw`\vec v`);
    expect(math).not.toContain(String.raw`\vec 0`);
    const explore = renderToStaticMarkup(<VectorNotation vector={{ x: -2, y: 3 }} />);
    expect(explore).toContain(String.raw`\vec v`);
    expect(explore).not.toContain(String.raw`\mathbf{v}`);
  });
  it("provides named keyboard handles and a visible reset per figure without coordinate fields", () => {
    const html = renderToStaticMarkup(<VectorMathWorkspace />);
    expect(html.match(/class="math-point-handle"/g)).toHaveLength(4);
    expect(html).not.toContain('<input');
    expect(html).toContain("Replay displacement"); expect(html).toContain("Replay together");
    expect(html).toContain("Swap A and B");
    expect(html).toContain('aria-label="Reset displacement visualization"');
    expect(html).toContain('aria-label="Reset equivalent vectors visualization"');
    expect(html.match(/>Reset<\/button>/g)).toHaveLength(2);
    expect(html).not.toContain("Change the positions"); expect(html).not.toContain("edit the coordinates");
    expect(html).toContain('role="group"'); expect(html).toContain('tabindex="0" role="button"');
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("fills only the Math slot and retains the native dialog/no-JS fallback", () => {
    const html = renderToStaticMarkup(<LearningWorkspace explore={<p>Approved Explore</p>} math={<VectorMathWorkspace />} />);
    const math = html.slice(html.indexOf('data-workspace="math"'), html.indexOf('data-workspace="transformer"'));
    expect(math).toContain("A vector describes a displacement."); expect(math).toContain('data-enhanced="false"');
    expect(html.match(/No content yet\./g)).toHaveLength(1);
    expect(html).toContain("Approved Explore");
    expect(html.match(/<dialog/g)).toHaveLength(3);
  });
  it("zero and fractional representatives have accurate accessible endpoints and no invented zero direction", () => {
    const zero = renderToStaticMarkup(<EquivalentDisplacementFigure scene={equivalentDisplacementScene(1, { vector: { x: 0, y: 0 } })} />);
    expect(zero).not.toContain('vector-arrow-line'); expect(zero).not.toContain('<marker');
    expect(zero.match(/vector-arrow-point/g)).toHaveLength(3);
    expect(zero).not.toContain('B3 is the origin');
    const fraction = renderToStaticMarkup(<EquivalentDisplacementFigure scene={equivalentDisplacementScene(1, { vector: { x: 1.5, y: -0.5 } })} />);
    expect(fraction).toContain('B1 (-1.5, 0.5)');
    expect(fraction).toContain('B3 (3.5, -3.5)');
  });
});
