import { svgToMath } from "../math/coordinates";
import type { CartesianConfig, MathCoordinates } from "../math/coordinates";

export interface CoordinatePointerEvent {
  readonly currentTarget: SVGSVGElement;
  readonly pointerId: number;
  readonly pointerType: string;
  readonly button: number;
  readonly buttons: number;
  readonly clientX: number;
  readonly clientY: number;
}

/**
 * Browser client pixels -> SVG user coordinates -> mathematical coordinates.
 * Re-read the screen matrix for every event, including after responsive resizing.
 * Only invertible finite 2D affine screen matrices are supported. Return null on
 * unavailable DOM APIs, invalid configuration/input/output, or numerical overflow.
 * No snapping, clamping, or experiment state. Does not catch caller callbacks.
 */
export function clientToMath(
  svg: SVGSVGElement,
  client: { readonly clientX: number; readonly clientY: number },
  coordinates: CartesianConfig
): MathCoordinates | null {
  try {
    if (!Number.isFinite(client.clientX) || !Number.isFinite(client.clientY)) return null;
    const matrix = svg.getScreenCTM();
    if (!matrix || matrix.is2D === false) return null;
    const values = [matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f];
    const determinant = matrix.a * matrix.d - matrix.b * matrix.c;
    if (!values.every(Number.isFinite) || !Number.isFinite(determinant) || determinant === 0) return null;
    const inverse = matrix.inverse();
    if (inverse.is2D === false ||
        ![inverse.a, inverse.b, inverse.c, inverse.d, inverse.e, inverse.f].every(Number.isFinite)) return null;
    const point = svg.createSVGPoint();
    point.x = client.clientX;
    point.y = client.clientY;
    const local = point.matrixTransform(inverse);
    return svgToMath({ u: local.x, v: local.y }, coordinates);
  } catch {
    return null;
  }
}

export interface CoordinateDragOptions {
  coordinates: CartesianConfig;
  onChange: (point: MathCoordinates) => void;
}

/** Imperative interaction boundary, independent of React and rendering primitives. */
export function createCoordinateDragController(
  getOptions: () => CoordinateDragOptions,
  onDraggingChange: (dragging: boolean) => void
) {
  let active: { pointerId: number; target: SVGSVGElement } | null = null;

  function finish(notify = true) {
    const previous = active;
    if (!previous) return;
    // Clear first: release can itself dispatch lostpointercapture.
    active = null;
    try {
      if (previous.target.hasPointerCapture(previous.pointerId)) {
        previous.target.releasePointerCapture(previous.pointerId);
      }
    } catch { /* Detached targets or already-ended pointers need no further release. */ }
    if (notify) onDraggingChange(false);
  }

  function deliver(point: MathCoordinates) {
    try {
      getOptions().onChange(point);
    } catch (error) {
      finish();
      throw error;
    }
  }

  function onPointerDown(event: CoordinatePointerEvent) {
    if (active || (event.pointerType === "mouse" && event.button !== 0)) return;
    const point = clientToMath(event.currentTarget, event, getOptions().coordinates);
    if (!point) return;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch { return; }
    active = { pointerId: event.pointerId, target: event.currentTarget };
    onDraggingChange(true);
    deliver(point);
  }

  function onPointerMove(event: CoordinatePointerEvent) {
    if (!active || active.pointerId !== event.pointerId || active.target !== event.currentTarget) return;
    try {
      if (!active.target.hasPointerCapture(active.pointerId)) { finish(); return; }
    } catch { finish(); return; }
    // Recover from an interrupted mouse release even if pointerup was not delivered.
    if (event.pointerType === "mouse" && (event.buttons & 1) === 0) { finish(); return; }
    const point = clientToMath(event.currentTarget, event, getOptions().coordinates);
    if (!point) { finish(); return; }
    deliver(point);
  }

  function onPointerEnd(event: CoordinatePointerEvent) {
    if (active?.pointerId === event.pointerId && active.target === event.currentTarget) finish();
  }

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: onPointerEnd,
    onPointerCancel: onPointerEnd,
    onLostPointerCapture: onPointerEnd,
    cancel: () => finish(),
    // Unmount cleanup releases capture without scheduling a React state update.
    dispose: () => finish(false),
  };
}
