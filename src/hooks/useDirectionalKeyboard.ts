import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { directionForKey, directionalDisplacement } from "../lib/interaction/directional";
import type { Vector2 } from "../lib/math/vectors";

export interface DirectionalKeyboardOptions {
  activityRef: RefObject<HTMLElement | null>;
  /** Optional focusable mathematical object inside the activity, not a form control. */
  keyboardTargetRef?: RefObject<Element | null>;
  onMove: (displacement: Readonly<Vector2>) => void;
  step?: number;
  /** Static explanation steps leave native arrow-key scrolling untouched. */
  enabled?: boolean;
}

const INTERACTIVE = [
  "input", "textarea", "select", "button", "a[href]", "summary",
  "[contenteditable]:not([contenteditable='false'])", "[tabindex]:not([tabindex='-1'])",
  "[role='textbox']", "[role='slider']", "[role='spinbutton']", "[role='combobox']",
  "[role='listbox']", "[role='menu']", "[role='tablist']", "[role='tree']", "[role='grid']",
  "[role='radiogroup']", "[role='checkbox']", "[role='radio']", "[role='switch']",
  "[role='tab']", "[role='menuitem']", "[role='button']", "[role='link']",
  "audio[controls]", "video[controls]",
].join(", ");

/** One listener on the owning dialog (or standalone activity), never globally.
 * Dialog/heading focus can control the active experiment immediately on opening.
 * Existing dialog focus management, Tab and Escape remain untouched. */
export function useDirectionalKeyboard({ activityRef, keyboardTargetRef, onMove, step = 1, enabled = true }: DirectionalKeyboardOptions) {
  directionalDisplacement("up", step);
  const options = useRef({ onMove, step, keyboardTargetRef, enabled });
  useLayoutEffect(() => { options.current = { onMove, step, keyboardTargetRef, enabled }; }, [onMove, step, keyboardTargetRef, enabled]);
  useEffect(() => {
    const root = activityRef.current;
    if (!root) return;
    const dialog = root.closest("dialog");
    const scope = dialog ?? root;
    function onKeyDown(event: KeyboardEvent) {
      if (!options.current.enabled) return;
      const direction = directionForKey(event.key);
      if (!direction || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
      if (!root.isConnected || root.ownerDocument.hidden || root.closest("[hidden], [inert]") || (dialog && !dialog.open)) return;
      const target = event.target;
      if (!(target instanceof Element) || !scope.contains(target) || (dialog && target.closest("dialog") !== dialog)) return;
      const interactive = target.closest(INTERACTIVE);
      const ownButton = interactive?.matches("button[data-direction]") && root.contains(interactive) &&
        !!interactive.closest("[data-directional-controls]") && !interactive.matches(":disabled");
      const ownTarget = interactive === options.current.keyboardTargetRef?.current && !!interactive && root.contains(interactive);
      if (interactive && interactive !== root && !ownButton && !ownTarget) return;
      event.preventDefault(); // Only a handled movement arrow suppresses page scrolling.
      options.current.onMove(directionalDisplacement(direction, options.current.step));
    }
    scope.addEventListener("keydown", onKeyDown);
    return () => scope.removeEventListener("keydown", onKeyDown);
  }, [activityRef]);
}
