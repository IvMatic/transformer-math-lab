import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PointerEventHandler } from "react";
import { createCoordinateDragController } from "../lib/interaction/coordinateDrag";
import type { CoordinateDragOptions } from "../lib/interaction/coordinateDrag";

export type UseCoordinateDragOptions = CoordinateDragOptions;

export interface CoordinateDragHandlers {
  onPointerDown: PointerEventHandler<SVGSVGElement>;
  onPointerMove: PointerEventHandler<SVGSVGElement>;
  onPointerUp: PointerEventHandler<SVGSVGElement>;
  onPointerCancel: PointerEventHandler<SVGSVGElement>;
  onLostPointerCapture: PointerEventHandler<SVGSVGElement>;
}

/**
 * Attach handlers to the experiment's SVG. onChange receives unsnapped mathematical
 * coordinates; the experiment owns mathematical state, constraints and controls.
 * Only interaction status is stored here. Keep touch-action policy in caller CSS.
 */
export function useCoordinateDrag(options: UseCoordinateDragOptions): {
  dragging: boolean;
  handlers: CoordinateDragHandlers;
  cancel: () => void;
} {
  const [dragging, setDragging] = useState(false);
  const optionsRef = useRef(options);
  // Publish options after commit so concurrent/abandoned renders cannot alter
  // the active interaction. Fresh callbacks/configuration do not reset capture.
  useLayoutEffect(() => { optionsRef.current = options; }, [options]);
  const controllerRef = useRef<ReturnType<typeof createCoordinateDragController> | null>(null);
  if (controllerRef.current === null) {
    controllerRef.current = createCoordinateDragController(() => optionsRef.current, setDragging);
  }
  const controller = controllerRef.current;

  useEffect(() => {
    // Effects can reconnect after cleanup (for example, StrictMode replay).
    // Capture was released silently on cleanup, so reset its presentation flag.
    setDragging(false);
    const onHidden = () => { if (document.hidden) controller.cancel(); };
    window.addEventListener("blur", controller.cancel);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("blur", controller.cancel);
      document.removeEventListener("visibilitychange", onHidden);
      controller.dispose();
    };
  }, [controller]);

  return {
    dragging,
    handlers: {
      onPointerDown: controller.onPointerDown,
      onPointerMove: controller.onPointerMove,
      onPointerUp: controller.onPointerUp,
      onPointerCancel: controller.onPointerCancel,
      onLostPointerCapture: controller.onLostPointerCapture,
    },
    cancel: controller.cancel,
  };
}
