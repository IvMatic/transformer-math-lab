import { describe, expect, it, vi } from "vitest";
import { clientToMath, createCoordinateDragController } from "./coordinateDrag";
import type { CoordinatePointerEvent, CoordinateDragOptions } from "./coordinateDrag";

const coordinates = { originX: 170, originY: 170, scale: 25 };

function affine(a = 1, b = 0, c = 0, d = 1, e = 0, f = 0) {
  return {
    a, b, c, d, e, f, is2D: true,
    inverse: vi.fn(() => {
      const determinant = a * d - b * c;
      return {
        a: d / determinant, b: -b / determinant, c: -c / determinant, d: a / determinant,
        e: (c * f - d * e) / determinant, f: (b * e - a * f) / determinant, is2D: true,
      };
    }),
  };
}

// A DOM boundary stub, not a browser simulator. Native SVG matrices, responsive
// layout, pointer dispatch/capture and touch behavior still need browser review.
function svgStub() {
  const captured = new Set<number>();
  const api = {
    getScreenCTM: vi.fn<() => ReturnType<typeof affine> | null>(() => affine()),
    createSVGPoint: vi.fn(() => ({
      x: 0, y: 0,
      matrixTransform(matrix: ReturnType<ReturnType<typeof affine>["inverse"]>) {
        return {
          x: matrix.a * this.x + matrix.c * this.y + matrix.e,
          y: matrix.b * this.x + matrix.d * this.y + matrix.f,
        };
      },
    })),
    setPointerCapture: vi.fn((id: number) => { captured.add(id); }),
    hasPointerCapture: vi.fn((id: number) => captured.has(id)),
    releasePointerCapture: vi.fn((id: number) => { captured.delete(id); }),
  };
  return { api, captured, svg: api as unknown as SVGSVGElement };
}

function event(svg: SVGSVGElement, overrides: Partial<CoordinatePointerEvent> = {}): CoordinatePointerEvent {
  return { currentTarget: svg, pointerId: 1, pointerType: "mouse", button: 0, buttons: 1, clientX: 220, clientY: 145, ...overrides };
}

function interaction() {
  const stub = svgStub();
  const onChange = vi.fn();
  const onDraggingChange = vi.fn();
  let options: CoordinateDragOptions = { coordinates, onChange };
  const controller = createCoordinateDragController(() => options, onDraggingChange);
  return { ...stub, onChange, onDraggingChange, controller, setOptions: (next: CoordinateDragOptions) => { options = next; } };
}

describe("Client-to-mathematical coordinate conversion", () => {
  it("converts identity SVG user coordinates into mathematical units", () => {
    const { svg } = svgStub();
    expect(clientToMath(svg, { clientX: 220, clientY: 145 }, coordinates)).toEqual({ x: 2, y: 1 });
  });
  it("accounts for client translation and responsive SVG scaling", () => {
    const { svg, api } = svgStub();
    api.getScreenCTM.mockReturnValue(affine(2, 0, 0, 2, 10, 20));
    expect(clientToMath(svg, { clientX: 450, clientY: 310 }, coordinates)).toEqual({ x: 2, y: 1 });
    api.getScreenCTM.mockReturnValue(affine(0.5, 0, 0, 0.5, 10, 20));
    expect(clientToMath(svg, { clientX: 120, clientY: 92.5 }, coordinates)).toEqual({ x: 2, y: 1 });
  });
  it("handles a rotated 2D screen matrix", () => {
    const { svg, api } = svgStub();
    api.getScreenCTM.mockReturnValue(affine(0, 1, -1, 0, 500, 0));
    expect(clientToMath(svg, { clientX: 355, clientY: 220 }, coordinates)).toEqual({ x: 2, y: 1 });
  });
  it("returns fractional coordinates outside the experiment domain without constraints", () => {
    const { svg } = svgStub();
    expect(clientToMath(svg, { clientX: -100.5, clientY: 400.25 }, coordinates)).toEqual({ x: -10.82, y: -9.21 });
  });
  it("accepts arbitrary Cartesian origins and scales", () => {
    const { svg } = svgStub();
    expect(clientToMath(svg, { clientX: 10, clientY: -5 }, { originX: 20, originY: 15, scale: 2 }))
      .toEqual({ x: -5, y: 10 });
  });
  it.each([NaN, Infinity, -Infinity])("ignores nonfinite client coordinates %s", (value) => {
    const { svg } = svgStub();
    expect(clientToMath(svg, { clientX: value, clientY: 0 }, coordinates)).toBeNull();
    expect(clientToMath(svg, { clientX: 0, clientY: value }, coordinates)).toBeNull();
  });
  it("ignores an unavailable or throwing screen matrix", () => {
    const { svg, api } = svgStub();
    api.getScreenCTM.mockReturnValue(null);
    expect(clientToMath(svg, event(svg), coordinates)).toBeNull();
    api.getScreenCTM.mockImplementation(() => { throw new Error("detached"); });
    expect(clientToMath(svg, event(svg), coordinates)).toBeNull();
  });
  it("ignores singular and non-2D matrices", () => {
    const { svg, api } = svgStub();
    api.getScreenCTM.mockReturnValue(affine(1, 1, 1, 1));
    expect(clientToMath(svg, event(svg), coordinates)).toBeNull();
    api.getScreenCTM.mockReturnValue({ ...affine(), is2D: false });
    expect(clientToMath(svg, event(svg), coordinates)).toBeNull();
  });
  it.each(["a", "b", "c", "d", "e", "f"] as const)("ignores nonfinite screen matrix coefficient %s", (key) => {
    const { svg, api } = svgStub();
    api.getScreenCTM.mockReturnValue({ ...affine(), [key]: NaN });
    expect(clientToMath(svg, event(svg), coordinates)).toBeNull();
  });
  it("ignores inverse failures and nonfinite inverse matrices", () => {
    const { svg, api } = svgStub();
    const matrix = affine();
    matrix.inverse.mockImplementationOnce(() => { throw new Error("inverse failed"); });
    api.getScreenCTM.mockReturnValue(matrix);
    expect(clientToMath(svg, event(svg), coordinates)).toBeNull();
    matrix.inverse.mockReturnValue({ a: NaN, b: 0, c: 0, d: 1, e: 0, f: 0, is2D: false });
    expect(clientToMath(svg, event(svg), coordinates)).toBeNull();
    matrix.inverse.mockReturnValue({ a: NaN, b: 0, c: 0, d: 1, e: 0, f: 0, is2D: true });
    expect(clientToMath(svg, event(svg), coordinates)).toBeNull();
  });
  it("ignores SVG point conversion failures", () => {
    const { svg, api } = svgStub();
    api.createSVGPoint.mockImplementation(() => { throw new Error("unavailable"); });
    expect(clientToMath(svg, event(svg), coordinates)).toBeNull();
  });
  it("ignores nonfinite SVG point results", () => {
    const { svg, api } = svgStub();
    api.createSVGPoint.mockReturnValue({ x: 0, y: 0, matrixTransform: () => ({ x: Infinity, y: 0 }) });
    expect(clientToMath(svg, event(svg), coordinates)).toBeNull();
  });
  it.each([0, -1, NaN, Infinity])("ignores invalid Cartesian scale %s", (scale) => {
    const { svg } = svgStub();
    expect(clientToMath(svg, event(svg), { ...coordinates, scale })).toBeNull();
  });
  it("ignores invalid origins and overflowing mathematical results", () => {
    const { svg } = svgStub();
    expect(clientToMath(svg, event(svg), { ...coordinates, originX: NaN })).toBeNull();
    expect(clientToMath(svg, event(svg), { ...coordinates, scale: Number.MIN_VALUE })).toBeNull();
  });
});

describe("Coordinate pointer lifecycle (SVG boundary stubs)", () => {
  it.each(["mouse", "touch", "pen"])("captures a %s pointer and reports initial mathematical coordinates", (pointerType) => {
    const { controller, svg, api, onChange, onDraggingChange } = interaction();
    controller.onPointerDown(event(svg, { pointerType }));
    expect(api.setPointerCapture).toHaveBeenCalledWith(1);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ x: 2, y: 1 });
    expect(onDraggingChange).toHaveBeenCalledExactlyOnceWith(true);
  });
  it.each([1, 2, 3, 4])("ignores inappropriate mouse button %s", (button) => {
    const { controller, svg, api, onChange } = interaction();
    controller.onPointerDown(event(svg, { button }));
    expect(api.setPointerCapture).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });
  it("ignores moves and releases before a drag", () => {
    const { controller, svg, onChange, onDraggingChange } = interaction();
    controller.onPointerMove(event(svg));
    controller.onPointerUp(event(svg));
    expect(onChange).not.toHaveBeenCalled();
    expect(onDraggingChange).not.toHaveBeenCalled();
  });
  it("tracks one pointer and ignores other pointer IDs and SVG targets", () => {
    const { controller, svg, onChange } = interaction();
    controller.onPointerDown(event(svg));
    controller.onPointerDown(event(svg, { pointerId: 2 }));
    controller.onPointerMove(event(svg, { pointerId: 2 }));
    controller.onPointerUp(event(svg, { pointerId: 2 }));
    controller.onPointerMove(event(svgStub().svg));
    controller.onPointerUp(event(svgStub().svg));
    expect(onChange).toHaveBeenCalledTimes(1);
    controller.onPointerMove(event(svg, { clientX: 245 }));
    expect(onChange).toHaveBeenLastCalledWith({ x: 3, y: 1 });
  });
  it("continues outside the original hit area without clamping", () => {
    const { controller, svg, onChange } = interaction();
    controller.onPointerDown(event(svg));
    controller.onPointerMove(event(svg, { clientX: 1000, clientY: -100 }));
    expect(onChange).toHaveBeenLastCalledWith({ x: 33.2, y: 10.8 });
  });
  it("re-reads the screen matrix on each move after resizing", () => {
    const { controller, svg, api, onChange } = interaction();
    controller.onPointerDown(event(svg));
    api.getScreenCTM.mockReturnValue(affine(2, 0, 0, 2));
    controller.onPointerMove(event(svg, { clientX: 440, clientY: 290 }));
    expect(onChange).toHaveBeenLastCalledWith({ x: 2, y: 1 });
    expect(api.getScreenCTM).toHaveBeenCalledTimes(2);
  });
  it.each(["onPointerUp", "onPointerCancel", "onLostPointerCapture"] as const)("ends and releases once on %s", (method) => {
    const { controller, svg, api, onChange, onDraggingChange } = interaction();
    controller.onPointerDown(event(svg));
    controller[method](event(svg));
    controller[method](event(svg));
    controller.onPointerMove(event(svg));
    expect(api.releasePointerCapture).toHaveBeenCalledExactlyOnceWith(1);
    expect(onDraggingChange.mock.calls).toEqual([[true], [false]]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
  it("allows another pointer after a completed interaction", () => {
    const { controller, svg, onChange } = interaction();
    controller.onPointerDown(event(svg));
    controller.onPointerUp(event(svg));
    controller.onPointerDown(event(svg, { pointerId: 2, pointerType: "touch" }));
    expect(onChange).toHaveBeenCalledTimes(2);
  });
  it("does not begin or capture when the transform is unavailable", () => {
    const { controller, svg, api, onChange, onDraggingChange } = interaction();
    api.getScreenCTM.mockReturnValue(null);
    controller.onPointerDown(event(svg));
    expect(api.setPointerCapture).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(onDraggingChange).not.toHaveBeenCalled();
  });
  it("does not begin if capture fails", () => {
    const { controller, svg, api, onChange, onDraggingChange } = interaction();
    api.setPointerCapture.mockImplementationOnce(() => { throw new Error("pointer ended"); });
    controller.onPointerDown(event(svg));
    controller.onPointerMove(event(svg));
    expect(onChange).not.toHaveBeenCalled();
    expect(onDraggingChange).not.toHaveBeenCalled();
  });
  it("ends safely if the transformation becomes invalid mid-drag", () => {
    const { controller, svg, api, onChange, onDraggingChange } = interaction();
    controller.onPointerDown(event(svg));
    api.getScreenCTM.mockReturnValue(affine(0, 0, 0, 0));
    controller.onPointerMove(event(svg));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(api.releasePointerCapture).toHaveBeenCalledWith(1);
    expect(onDraggingChange).toHaveBeenLastCalledWith(false);
  });
  it("ends if the mouse primary button was released without pointerup", () => {
    const { controller, svg, onChange, onDraggingChange } = interaction();
    controller.onPointerDown(event(svg));
    controller.onPointerMove(event(svg, { buttons: 0 }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onDraggingChange).toHaveBeenLastCalledWith(false);
  });
  it("does not apply the mouse buttons check to touch moves", () => {
    const { controller, svg, onChange } = interaction();
    controller.onPointerDown(event(svg, { pointerType: "touch" }));
    controller.onPointerMove(event(svg, { pointerType: "touch", buttons: 0 }));
    expect(onChange).toHaveBeenCalledTimes(2);
  });
  it("ends if capture disappears before a move", () => {
    const { controller, svg, captured, onChange, onDraggingChange } = interaction();
    controller.onPointerDown(event(svg));
    captured.clear();
    controller.onPointerMove(event(svg));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onDraggingChange).toHaveBeenLastCalledWith(false);
  });
  it("releases and resets safely even if a detached target throws", () => {
    const { controller, svg, api, onDraggingChange } = interaction();
    controller.onPointerDown(event(svg));
    api.hasPointerCapture.mockImplementation(() => { throw new Error("detached"); });
    expect(() => controller.onPointerMove(event(svg))).not.toThrow();
    expect(onDraggingChange).toHaveBeenLastCalledWith(false);
  });
  it("handles release failures without retaining an active pointer", () => {
    const { controller, svg, api, onDraggingChange } = interaction();
    controller.onPointerDown(event(svg));
    api.releasePointerCapture.mockImplementation(() => { throw new Error("already released"); });
    expect(() => controller.onPointerUp(event(svg))).not.toThrow();
    controller.onPointerDown(event(svg, { pointerId: 2 }));
    expect(onDraggingChange.mock.calls).toEqual([[true], [false], [true]]);
  });
  it("clears active tracking before a synchronous lost-capture event", () => {
    const { controller, svg, api, onDraggingChange } = interaction();
    controller.onPointerDown(event(svg));
    api.releasePointerCapture.mockImplementation(() => controller.onLostPointerCapture(event(svg)));
    controller.cancel();
    expect(onDraggingChange.mock.calls).toEqual([[true], [false]]);
  });
  it("uses updated callbacks and coordinates without restarting capture", () => {
    const { controller, svg, api, setOptions, onChange } = interaction();
    controller.onPointerDown(event(svg));
    const nextCallback = vi.fn();
    setOptions({ coordinates: { originX: 0, originY: 0, scale: 10 }, onChange: nextCallback });
    controller.onPointerMove(event(svg));
    expect(nextCallback).toHaveBeenCalledExactlyOnceWith({ x: 22, y: -14.5 });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(api.setPointerCapture).toHaveBeenCalledTimes(1);
  });
  it("disposes capture without emitting React state updates and is safe to repeat", () => {
    const { controller, svg, api, onChange, onDraggingChange } = interaction();
    controller.onPointerDown(event(svg));
    controller.dispose();
    controller.dispose();
    controller.onPointerMove(event(svg));
    expect(api.releasePointerCapture).toHaveBeenCalledExactlyOnceWith(1);
    expect(onDraggingChange.mock.calls).toEqual([[true]]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
  it("supports fresh setup after disposal, as required by StrictMode effect replay", () => {
    const { controller, svg, onChange } = interaction();
    controller.onPointerDown(event(svg));
    controller.dispose();
    controller.onPointerDown(event(svg));
    expect(onChange).toHaveBeenCalledTimes(2);
  });
  it("releases capture and propagates experiment callback errors", () => {
    const { controller, svg, api, setOptions } = interaction();
    setOptions({ coordinates, onChange: () => { throw new Error("experiment error"); } });
    expect(() => controller.onPointerDown(event(svg))).toThrow("experiment error");
    expect(api.releasePointerCapture).toHaveBeenCalledWith(1);
  });
});
