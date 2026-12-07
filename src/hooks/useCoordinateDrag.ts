import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { PointerEventHandler, RefCallback } from "react";
import { createCoordinateDragController } from "../lib/interaction/coordinateDrag";
import type { CoordinateDragOptions } from "../lib/interaction/coordinateDrag";

export type UseCoordinateDragOptions = CoordinateDragOptions;

export interface CoordinateDragHandlers {
  onPointerDown: PointerEventHandler<SVGSVGElement>;
  onPointerUp: PointerEventHandler<SVGSVGElement>;
  onPointerCancel: PointerEventHandler<SVGSVGElement>;
  onLostPointerCapture: PointerEventHandler<SVGSVGElement>;
}

/**
 * Attach svgRef and handlers to the experiment's SVG. Movement uses one direct
 * native listener; the remaining pointer lifecycle uses React handlers.
 * onChange receives unsnapped mathematical coordinates; the experiment owns
 * mathematical state, constraints and controls. Only interaction status and the
 * committed SVG binding are stored here. Keep touch-action policy in caller CSS.
 */
export function useCoordinateDrag(options: UseCoordinateDragOptions): {
  dragging: boolean;
  svgRef: RefCallback<SVGSVGElement>;
  handlers: CoordinateDragHandlers;
  cancel: () => void;
} {
  const [dragging, setDragging] = useState(false);
  const [svg, setSvg] = useState<SVGSVGElement | null>(null);
  const svgRef = useCallback<RefCallback<SVGSVGElement>>(node => { setSvg(node); }, []);
  const optionsRef = useRef(options);
  // Publish options after commit so concurrent/abandoned renders cannot alter
  // the active interaction. Fresh callbacks/configuration do not reset capture.
  useLayoutEffect(() => { optionsRef.current = options; }, [options]);
  const controllerRef = useRef<ReturnType<typeof createCoordinateDragController> | null>(null);
  if (controllerRef.current === null) {
    controllerRef.current = createCoordinateDragController(() => optionsRef.current, setDragging);
  }
  const controller = controllerRef.current;

  useLayoutEffect(() => {
    // Effects can reconnect after cleanup (for example, StrictMode replay).
    // Capture was released silently on cleanup, so reset its presentation flag.
    setDragging(false);
    if (!svg) return;
    const ownerDocument = svg.ownerDocument;
    const view = ownerDocument.defaultView;
    let connected = true;
    const onPointerMove = (event: PointerEvent) => {
      if (!connected) return;
      // DOM event fields are prototype accessors, so do not spread the event.
      // Bind currentTarget explicitly to the SVG that owns this listener.
      controller.onPointerMove({
        currentTarget: svg,
        pointerId: event.pointerId,
        pointerType: event.pointerType,
        button: event.button,
        buttons: event.buttons,
        clientX: event.clientX,
        clientY: event.clientY,
      });
    };
    const onHidden = () => { if (ownerDocument.hidden) controller.cancel(); };
    svg.addEventListener("pointermove", onPointerMove);
    view?.addEventListener("blur", controller.cancel);
    ownerDocument.addEventListener("visibilitychange", onHidden);
    return () => {
      connected = false;
      svg.removeEventListener("pointermove", onPointerMove);
      view?.removeEventListener("blur", controller.cancel);
      ownerDocument.removeEventListener("visibilitychange", onHidden);
      controller.dispose();
    };
  }, [controller, svg]);

  return {
    dragging,
    svgRef,
    handlers: {
      onPointerDown: controller.onPointerDown,
      onPointerUp: controller.onPointerUp,
      onPointerCancel: controller.onPointerCancel,
      onLostPointerCapture: controller.onLostPointerCapture,
    },
    cancel: controller.cancel,
  };
}
