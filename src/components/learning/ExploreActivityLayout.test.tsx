import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useId, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ExploreActivityLayout from "./ExploreActivityLayout";
import ExploreActionBar from "./ExploreActionBar";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useId: vi.fn(actual.useId) };
});
afterEach(() => vi.mocked(useId).mockReset());
function buttons(tree: ReactNode): any[] {
  if (Array.isArray(tree)) return tree.flatMap(buttons);
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  if (tree.type === ExploreActionBar) return buttons(ExploreActionBar(tree.props as Parameters<typeof ExploreActionBar>[0]));
  return [...(tree.type === "button" ? [tree.props] : []), ...buttons(tree.props.children)];
}

describe("Explore activity layout", () => {
  it("omits primary navigation when a finished activity has no available successor", () => {
    const html = renderToStaticMarkup(<ExploreActivityLayout instruction="From start to finish" controls={<button>Start over</button>}
      feedback={{ status: "correct", message: "Displacement joins the initial and final positions." }}><svg /></ExploreActivityLayout>);
    expect(html).toContain('data-status="correct"'); expect(html).toContain("Start over");
    expect(html).toContain("explore-action-bar"); expect(html).toContain('<summary>Why?</summary>');
    expect(html).not.toContain("explore-activity-primary"); expect(html).not.toContain("Continue");
  });
  it.each(["Check", "Continue"] as const)("uses the same navigation area for %s without feedback gating", label => {
    vi.mocked(useId).mockReturnValue("layout-test");
    const onClick = vi.fn();
    const tree = ExploreActivityLayout({ instruction: "A single idea.", children: <svg aria-label="Activity visualization" />, primaryAction: { label, onClick, disabled: false } });
    const actions = buttons(tree);
    expect(actions).toHaveLength(1);
    expect(actions[0]).toMatchObject({ type: "button", className: "explore-activity-primary", children: label });
    expect(actions[0].disabled).toBe(false);
    actions[0].onClick(); expect(onClick).toHaveBeenCalledOnce();
    const html = renderToStaticMarkup(tree);
    expect(html).toContain('aria-labelledby="explore-instruction-layout-test"');
    expect(html).toContain('id="explore-instruction-layout-test"');
    expect(html).toContain('data-status="none"');
    expect(html).not.toContain("Previous");
    expect(html).not.toContain("<progress"); // The surrounding workspace owns progress.
  });
  it("provides Previous only when the owner supplies it, independently of answer state", () => {
    vi.mocked(useId).mockReturnValue("layout-test");
    const onPrevious = vi.fn();
    const tree = ExploreActivityLayout({ instruction: "Revisit an idea.", children: null,
      feedback: { status: "incorrect", message: "Try again." },
      primaryAction: { label: "Check", onClick: vi.fn(), disabled: false }, onPrevious });
    const actions = buttons(tree);
    expect(actions.map(action => action.children)).toEqual(["Previous activity", "Check"]);
    actions[0].onClick(); expect(onPrevious).toHaveBeenCalledOnce();
    expect(actions.every(action => !action.disabled)).toBe(true);
  });
  it("preserves authored content and controls with unique instruction identifiers", () => {
    const props = { instruction: "Look, then explore.", primaryAction: { label: "Continue" as const, onClick: vi.fn() }, controls: <button>Start over</button> };
    const html = renderToStaticMarkup(<><ExploreActivityLayout {...props}><svg /></ExploreActivityLayout><ExploreActivityLayout {...props}><p>Short visual explanation.</p></ExploreActivityLayout></>);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(2);
    expect(html).toContain("Short visual explanation.");
    expect((html.match(/>Start over<\/button>/g) ?? [])).toHaveLength(2);
    expect((html.match(/class="explore-action-bar explore-activity-navigation"/g) ?? [])).toHaveLength(2);
  });
});
