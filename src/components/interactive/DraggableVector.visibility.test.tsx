import { afterEach, expect, it, vi } from "vitest";
import { useEffect, useRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useCoordinateDrag } from "../../hooks/useCoordinateDrag";
import DraggableVector from "./DraggableVector";
vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useEffect: vi.fn(actual.useEffect), useRef: vi.fn(actual.useRef) };
});
vi.mock("../../hooks/useCoordinateDrag", () => ({ useCoordinateDrag: vi.fn() }));
afterEach(() => { vi.mocked(useEffect).mockReset(); vi.mocked(useRef).mockReset(); vi.mocked(useCoordinateDrag).mockReset(); vi.unstubAllGlobals(); });
it("cancels a legacy challenge drag when its retained tab is hidden and cleans up the observer", () => {
  // Effect/observer boundary test, not real browser pointer capture or hydration.
  const cancel = vi.fn(), disconnect = vi.fn(), observe = vi.fn();
  const parent = { parentElement: null };
  const root = { parentElement: parent, closest: vi.fn(() => null as object | null) };
  let notify = () => {}; let effect: (() => void | (() => void)) | undefined;
  vi.stubGlobal("MutationObserver", class {
    constructor(callback: () => void) { notify = callback; }
    disconnect = disconnect; observe = observe;
  });
  vi.mocked(useRef).mockReturnValueOnce({ current: root });
  vi.mocked(useEffect).mockImplementationOnce(callback => { effect = callback; });
  vi.mocked(useCoordinateDrag).mockReturnValue({ svgRef: vi.fn(), cancel, dragging: true, handlers: {} as ReturnType<typeof useCoordinateDrag>["handlers"] });
  const html = renderToStaticMarkup(<DraggableVector />);
  const cleanup = effect!();
  expect(observe).toHaveBeenCalledWith(parent, { attributes: true, attributeFilter: ["hidden"] });
  root.closest.mockReturnValue(parent); notify(); expect(cancel).toHaveBeenCalledOnce();
  expect(html).toContain('cx="220" cy="145"');
  if (typeof cleanup === "function") cleanup();
  expect(disconnect).toHaveBeenCalledOnce();
});
