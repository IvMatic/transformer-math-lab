import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useId, useMemo, useState, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DISCOVER_CHALLENGES } from "../../../lib/activities/discoverDisplacement";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import VectorArrow from "../../visualization/VectorArrow";
import PointMarker from "../../visualization/PointMarker";
import DisplacementConceptExplanation from "./DisplacementConceptExplanation";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useId: vi.fn(actual.useId), useState: vi.fn(actual.useState), useMemo: vi.fn(actual.useMemo) };
});
afterEach(() => { vi.mocked(useId).mockReset(); vi.mocked(useState).mockReset(); vi.mocked(useMemo).mockReset(); });
const coordinates = { originX: 97.5, originY: 270, scale: 45 };
function nodes(tree: ReactNode, type: unknown): any[] {
  if (Array.isArray(tree)) return tree.flatMap(item => nodes(item, type));
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  if (tree.type === ExploreActivityLayout) return nodes(ExploreActivityLayout(tree.props as Parameters<typeof ExploreActivityLayout>[0]), type);
  return [...(tree.type === type ? [tree.props] : []), ...nodes(tree.props.children, type)];
}
// Controlled local state/handler tests and SSR, not an actual React DOM mount.
function illustration(onContinue?: () => void) {
  let selected = 0, active = true;
  const onReset = vi.fn();
  vi.mocked(useId).mockReturnValue("concept-test");
  vi.mocked(useMemo).mockImplementation(factory => factory());
  vi.mocked(useState).mockImplementation((() => [selected, (value: number) => { selected = value; }]) as typeof useState);
  const tree = () => DisplacementConceptExplanation({ coordinates, canInteract: () => active, onReset, onContinue });
  return { tree, onReset,
    html: () => renderToStaticMarkup(tree()),
    choose(index: number) { nodes(tree(), "button").filter(button => button["aria-pressed"] !== undefined)[index].onClick(); },
    close() { active = false; }, reopen() { active = true; },
  };
}

describe("Displacement concept explanation", () => {
  it("server-renders the approved explanation and valid notation without assessment or unfinished navigation", () => {
    const html = renderToStaticMarkup(<DisplacementConceptExplanation coordinates={coordinates} canInteract={() => true} onReset={() => {}} />);
    for (const text of ["What is displacement?", "When an object moves from an initial position (A) to a final position (B), we describe its overall change in position using a <strong>displacement vector</strong>.",
      "The arrow starts at (A) and points toward (B). Its direction tells us the direction of the change, and its length tells us how far apart the two positions are.", "We write this displacement as",
      "\\vec d=\\overrightarrow{AB}.", 'class="katex"', '<math', '>A</text>', '>B</text>']) expect(html).toContain(text);
    expect(html).toContain('<mover accent="true"><mi>d</mi><mo>⃗</mo></mover>');
    expect(html).toContain('<mover accent="true"><mrow><mi>A</mi><mi>B</mi></mrow><mo stretchy="true">→</mo></mover>');
    for (const absent of ["katex-error", ">Check</button>", ">Continue</button>", "Correct.", "Incorrect.", "Previous", "Explore complete", 'type="number"']) expect(html).not.toContain(absent);
    expect(html).toContain('data-status="none"'); expect(html).toContain("Start over");
  });
  it.each([
    [0, "Horizontal displacement", { x: 1, y: 2 }, { x: 5, y: 2 }, { x: 4, y: 0 }, "In this example, the displacement points to the right."],
    [1, "Vertical displacement", { x: 3, y: 1 }, { x: 3, y: 4 }, { x: 0, y: 3 }, "In this example, the displacement points upward."],
    [2, "Combined horizontal and vertical displacement", { x: 1, y: 1 }, { x: 4, y: 3 }, { x: 3, y: 2 }, "In this example, the displacement points to the right and upward."],
  ] as const)("uses approved geometry for illustration %s without answering a question", (index, name, start, end, vector, description) => {
    const a = illustration(); a.choose(index);
    const svg = nodes(a.tree(), "svg")[0], arrow = nodes(svg.children, VectorArrow)[0], points = nodes(svg.children, PointMarker);
    expect(arrow.start).toBe(DISCOVER_CHALLENGES[index].start); expect(arrow.start).toEqual(start);
    expect(arrow.vector).toEqual(vector); expect(arrow.coordinates).toBe(coordinates);
    expect(points.find(point => point.label === "B").position).toBe(DISCOVER_CHALLENGES[index].end);
    expect(points.find(point => point.label === "B").position).toEqual(end);
    expect(svg).toMatchObject({ role: "img", viewBox: "0 0 420 360", preserveAspectRatio: "xMidYMid meet" });
    expect(svg["aria-label"]).toContain(name);
    expect(a.html()).toContain(description); expect(a.html()).not.toContain(">Check</button>");
  });
  it("provides three native, distinctly named visual tiles with a single selected state", () => {
    const a = illustration(), options = nodes(a.tree(), "button").filter(button => button["aria-pressed"] !== undefined);
    expect(options.map(option => option["aria-label"])).toEqual(["Horizontal displacement", "Vertical displacement", "Combined horizontal and vertical displacement"]);
    expect(options.map(option => option["aria-pressed"])).toEqual([true, false, false]);
    expect(options.every(option => option.type === "button" && option.disabled === undefined)).toBe(true);
    expect(nodes(a.tree(), "svg")).toHaveLength(4); // One main diagram and three miniature visual tiles.
    a.choose(2); expect(nodes(a.tree(), "button").filter(button => button["aria-pressed"] !== undefined).map(option => option["aria-pressed"])).toEqual([false, false, true]);
    expect(a.html()).toContain('aria-live="polite"');
  });
  it("moves vertical A away from the shaft while preserving safe horizontal labels and all mathematical positions", () => {
    const a = illustration();
    let points = nodes(nodes(a.tree(), "svg")[0].children, PointMarker);
    expect(points.find(point => point.label === "A").labelPosition).toEqual({ u: 142.5, v: 161 });
    expect(points.find(point => point.label === "B").labelPosition).toEqual({ u: 322.5, v: 154 });
    a.choose(1); points = nodes(nodes(a.tree(), "svg")[0].children, PointMarker);
    expect(points.find(point => point.label === "A")).toMatchObject({ position: { x: 3, y: 1 }, labelPosition: { u: 255.5, v: 233 } });
    expect(points.find(point => point.label === "B").position).toEqual({ x: 3, y: 4 });
    const arrow = nodes(nodes(a.tree(), "svg")[0].children, VectorArrow)[0];
    expect(arrow.start).toEqual({ x: 3, y: 1 }); expect(arrow.vector).toEqual({ x: 0, y: 3 });
  });
  it("preserves the current illustration across close/reopen and rejects hidden tile input", () => {
    const a = illustration(); a.choose(2); const before = a.html(); a.close(); a.choose(0);
    expect(a.html()).toBe(before); a.reopen(); expect(a.html()).toBe(before);
    a.choose(1); expect(nodes(a.tree(), "svg")[0]["aria-label"]).toContain("Vertical displacement");
  });
  it("preserves activity-wide reset and exposes Continue only when the host supplies a usable action", () => {
    const next = vi.fn(), a = illustration(next);
    a.choose(2); const actions = nodes(a.tree(), "button").filter(button => button["aria-pressed"] === undefined);
    actions.find(button => button.children === "Continue").onClick(); expect(next).toHaveBeenCalledOnce();
    actions.find(button => button.children === "Start over").onClick(); expect(a.onReset).toHaveBeenCalledOnce();
    a.close(); for (const action of actions) action.onClick(); expect(next).toHaveBeenCalledOnce(); expect(a.onReset).toHaveBeenCalledOnce();
  });
});
