import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ExploreCompletion from "./ExploreCompletion";

describe("Prepared Explore completion presentation", () => {
  it("renders an explicitly completed group without claiming lesson completion or XP", () => {
    const html = renderToStaticMarkup(<ExploreCompletion scope="group" title="From movement to displacement" completed={5} total={5} onContinue={vi.fn()} actionLabel="Back to lesson" />);
    expect(html).toContain('Group complete'); expect(html).not.toContain('Lesson complete');
    expect(html).toContain('XP not assigned'); expect(html).not.toContain('+50');
    expect(html).toContain('>5</p>'); expect(html).toContain('Back to lesson');
  });
  it.each([[5, 13], [0, 13], [13, 0], [-1, -1], [1.5, 1.5], [Infinity, Infinity]])("refuses an unsupported completion claim %s/%s", (completed, total) => {
    expect(() => ExploreCompletion({ scope: 'lesson', title: 'Vectors', completed, total, onContinue: vi.fn(), actionLabel: 'Continue' })).toThrow(RangeError);
  });
  it("only invokes the supplied navigation action", () => {
    const onContinue = vi.fn(); const tree = ExploreCompletion({ scope: 'lesson', title: 'Vectors', completed: 13, total: 13, onContinue, actionLabel: 'Back to lesson' });
    const button = tree.props.children.at(-1); expect(onContinue).not.toHaveBeenCalled();
    button.props.onClick(); expect(onContinue).toHaveBeenCalledOnce();
  });
  it("reports only Explore completion at eight steps without claiming reference completion or XP", () => {
    const html = renderToStaticMarkup(<ExploreCompletion scope="explore" title="What Is a Vector?" completed={8} total={8} onContinue={vi.fn()} actionLabel="Back to lesson" />);
    expect(html).toContain('aria-label="Explore complete"'); expect(html).toContain('>8</p>');
    expect(html).not.toContain('Lesson complete'); expect(html).not.toContain('XP earned');
  });
});
