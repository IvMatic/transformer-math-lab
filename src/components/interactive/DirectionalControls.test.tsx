import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import DirectionalControls from "./DirectionalControls";

describe("DirectionalControls", () => {
  it("renders a named group of native buttons in arrow-key order", () => {
    const html = renderToStaticMarkup(<DirectionalControls onMove={() => {}} label="Move a point" descriptionId="point-help" />);
    expect(html).toContain('role="group" aria-label="Move a point" aria-describedby="point-help"');
    expect((html.match(/<button/g) ?? [])).toHaveLength(4);
    for (const direction of ["up", "left", "down", "right"]) expect(html).toContain(`data-direction="${direction}" aria-label="Move ${direction}"`);
    expect(html).not.toContain("tabindex");
    expect(html).not.toContain("<input");
  });
  it.each([[0, 0, 0.25], [1, -0.25, 0], [2, 0, -0.25], [3, 0.25, 0]])("emits configured displacement for button %s", (index, x, y) => {
    const onMove = vi.fn();
    const group = DirectionalControls({ onMove, step: 0.25 });
    group.props.children[index].props.onClick();
    expect(onMove).toHaveBeenCalledExactlyOnceWith({ x, y });
  });
  it("defaults to one mathematical unit without internal position or repeat timers", () => {
    const onMove = vi.fn();
    const buttons = DirectionalControls({ onMove }).props.children;
    buttons[0].props.onClick(); buttons[0].props.onClick();
    expect(onMove.mock.calls).toEqual([[{ x: 0, y: 1 }], [{ x: 0, y: 1 }]]);
    for (const button of buttons) {
      expect(button.props.type).toBe("button");
      expect(button.props.onKeyDown).toBeUndefined();
      expect(button.props.onPointerDown).toBeUndefined();
    }
  });
  it.each([0, -1, NaN, Infinity])("rejects invalid step %s before an action", step => {
    expect(() => renderToStaticMarkup(<DirectionalControls onMove={() => {}} step={step} />)).toThrow(RangeError);
  });
});
