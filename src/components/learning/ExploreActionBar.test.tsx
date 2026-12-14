import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ExploreActionBar from "./ExploreActionBar";

describe("Explore result/action presentation", () => {
  it("keeps a polite empty region and no Why disclosure before evaluation", () => {
    const html = renderToStaticMarkup(<ExploreActionBar primaryAction={{ label: "Check", onClick: vi.fn(), disabled: true }} />);
    expect(html).toContain('role="status" aria-live="polite" aria-atomic="true"');
    expect(html).toContain('data-status="none"'); expect(html).not.toContain('<details');
    expect(html).toContain('disabled=""'); expect(html).not.toContain('Correct');
  });
  it.each(["correct", "incorrect"] as const)("shows %s after the owner supplies evaluation and preserves its explanation once", status => {
    const html = renderToStaticMarkup(<ExploreActionBar feedback={{ status, message: "The submitted arrow joins these two endpoints." }} primaryAction={{ label: status === "correct" ? "Continue" : "Try again", onClick: vi.fn() }} />);
    expect(html).toContain(`data-status="${status}"`);
    expect(html).toContain(status === "correct" ? '<strong>Correct</strong>' : 'Not quite — try again.');
    expect(html).toContain('<details class="explore-why"><summary>Why?</summary>');
    expect(html.match(/The submitted arrow joins these two endpoints\./g)).toHaveLength(1);
    expect(html).not.toContain('open=""'); expect(html).not.toContain('role="alert"');
  });
  it.each([true, false])("uses native disabled=%s independently of feedback or answer correctness", disabled => {
    const onClick = vi.fn();
    const action = { label: "Check" as const, onClick, disabled };
    const html = renderToStaticMarkup(<ExploreActionBar primaryAction={action} />);
    expect(html.includes('disabled=""')).toBe(disabled);
    expect(html).toContain('class="explore-activity-primary"');
    expect(html).toContain('>Check</button>');
    expect(onClick).not.toHaveBeenCalled();
  });
  it("allows discovery Continue without an answer or evaluation", () => {
    const html = renderToStaticMarkup(<ExploreActionBar primaryAction={{ label: "Continue", onClick: vi.fn() }} />);
    expect(html).toContain('>Continue</button>');
    expect(html).not.toContain('disabled=""'); expect(html).toContain('data-status="none"');
  });
  it("preserves explanation identity across ordinary renders and removes it on reset/retry", () => {
    const feedback = { status: "incorrect" as const, message: "This is the opposite displacement." };
    const tree = () => ExploreActionBar({ feedback }).props.children.props.children[0].props.children[1];
    expect(tree().key).toBe(tree().key);
    const reset = renderToStaticMarkup(<ExploreActionBar feedback={null} />);
    expect(reset).not.toContain("opposite displacement"); expect(reset).not.toContain("Why?");
    expect(renderToStaticMarkup(<ExploreActionBar feedback={feedback} />)).toContain("opposite displacement");
  });
  it("escapes authored feedback and never manufactures a next action, score or XP award", () => {
    const html = renderToStaticMarkup(<ExploreActionBar feedback={{ status: "correct", message: "<script>unsafe</script>" }} />);
    expect(html).toContain('&lt;script&gt;unsafe&lt;/script&gt;'); expect(html).not.toContain('<script>');
    expect(html).not.toContain('<button'); expect(html).not.toContain('XP');
  });
  it("measures growing feedback, ignores hidden measurements and cleans up on unmount/Strict Mode replay", () => {
    let height = 88; const properties = new Map<string, string>();
    const root = { style: { setProperty: vi.fn((k: string, v: string) => properties.set(k, v)), removeProperty: vi.fn((k: string) => properties.delete(k)) } };
    const callbacks = new Set<() => void>(), resize = new Set<() => void>(), toggle = new Set<() => void>();
    class Observer { callback: () => void; constructor(callback: () => void) { this.callback = callback; callbacks.add(callback); } observe() {} disconnect() { callbacks.delete(this.callback); } }
    const win = { ResizeObserver: Observer, addEventListener: (_: string, fn: () => void) => resize.add(fn), removeEventListener: (_: string, fn: () => void) => resize.delete(fn) };
    const node = { closest: () => root, ownerDocument: { defaultView: win }, getBoundingClientRect: () => ({ height }), addEventListener: (_: string, fn: () => void) => toggle.add(fn), removeEventListener: (_: string, fn: () => void) => toggle.delete(fn) };
    const attach = ExploreActionBar({}).props.ref as (node: HTMLElement | null) => (() => void) | undefined;
    expect(attach(null)).toBeUndefined();
    const cleanup = attach(node as unknown as HTMLElement)!;
    expect(properties.get('--explore-action-height')).toBe('88px');
    height = 240; for (const fn of callbacks) fn(); expect(properties.get('--explore-action-height')).toBe('240px');
    height = 0; for (const fn of callbacks) fn(); expect(properties.get('--explore-action-height')).toBe('240px');
    const late = [...callbacks][0]; cleanup(); expect(callbacks.size + resize.size + toggle.size).toBe(0);
    root.style.setProperty.mockClear(); height = 100; late(); expect(root.style.setProperty).not.toHaveBeenCalled();
    const next = attach(node as unknown as HTMLElement)!; expect(callbacks.size).toBe(1); next();
    expect(properties.has('--explore-action-height')).toBe(false);
  });
  it("supports browsers without ResizeObserver using resize/toggle measurement and SSR without globals", () => {
    const root = { style: { setProperty: vi.fn(), removeProperty: vi.fn() } };
    const win = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
    const node = { closest: () => root, ownerDocument: { defaultView: win }, getBoundingClientRect: () => ({ height: 120 }), addEventListener: vi.fn(), removeEventListener: vi.fn() };
    const attach = ExploreActionBar({}).props.ref as (node: HTMLElement | null) => (() => void) | undefined;
    const cleanup = attach(node as unknown as HTMLElement)!;
    expect(root.style.setProperty).toHaveBeenCalledWith('--explore-action-height', '120px');
    expect(node.addEventListener).toHaveBeenCalledWith('toggle', expect.any(Function), true); cleanup();
    expect(win.removeEventListener).toHaveBeenCalled(); expect(node.removeEventListener).toHaveBeenCalled();
    expect(renderToStaticMarkup(<ExploreActionBar />)).toContain('explore-action-bar');
  });
});
