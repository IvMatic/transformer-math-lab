import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { useAnimationPlayback } from "./useAnimationPlayback";

/** Local automatic-feedback composition of the shared playback adapter.
 * Mathematical submission identity comes from the activity reducer. Hidden/inert,
 * reduced-motion and effect-replay interruptions settle to the same static result.
 * No clocks, global listeners, duplicate timeline or educational correctness here. */
export function useExploreReveal(token: string | null, durationMs = 900, staticResult = false) {
  const playback = useAnimationPlayback({ durationMs, maxFrameMs: 100 });
  const root = useRef<HTMLDivElement | null>(null);
  const seen = useRef<string | null>(null);
  const committed = useRef(token);
  useLayoutEffect(() => { committed.current = token; }, [token]);
  const { containerRef, play, pause, reset, seek } = playback;
  const ref = useCallback((node: HTMLDivElement | null) => { root.current = node; containerRef(node); }, [containerRef]);
  const active = useCallback(() => {
    const node = root.current, dialog = node?.closest("dialog");
    return !!node && node.isConnected && !node.ownerDocument.hidden && !node.closest("[hidden], [inert]") && (!dialog || dialog.open);
  }, []);
  useEffect(() => {
    if (!token) { seen.current = null; reset(); return; }
    const node = root.current;
    if (!node) return;
    const doc = node.ownerDocument, win = doc.defaultView;
    const motion = win?.matchMedia?.("(prefers-reduced-motion: reduce)");
    let disposed = false;
    const blocked = () => !active() || staticResult || !motion || motion.matches || typeof win?.requestAnimationFrame !== "function" || typeof win?.cancelAnimationFrame !== "function";
    const settle = () => { if (!disposed && committed.current === token && blocked()) { pause(); seek(1); } };
    const observer = typeof MutationObserver === "function" ? new MutationObserver(settle) : null;
    for (let ancestor: HTMLElement | null = node; ancestor; ancestor = ancestor.parentElement) observer?.observe(ancestor, { attributes: true, attributeFilter: ["hidden", "inert", "open"] });
    doc.addEventListener("visibilitychange", settle); motion?.addEventListener("change", settle);
    if (seen.current === token || blocked()) seek(1); else { reset(); play(); }
    seen.current = token;
    return () => { disposed = true; observer?.disconnect(); doc.removeEventListener("visibilitychange", settle); motion?.removeEventListener("change", settle); pause(); };
  }, [token, staticResult, active, reset, play, pause, seek]);
  return { ref, active, position: playback.position, status: playback.status, reset, pause,
    settled: token !== null && token === committed.current && token === seen.current && playback.position === 1 };
}
