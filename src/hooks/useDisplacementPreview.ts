import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { useAnimationPlayback } from "./useAnimationPlayback";
import { mathematicalMovementDuration } from "../lib/animation/mathematicalTiming";
import { displacementBetween } from "../lib/math/displacement";
import { interpolateDisplacementPreview, type DisplacementPreview } from "../lib/activities/displacementActivity";
import type { Vector2 } from "../lib/math/vectors";

const ZERO = Object.freeze({ x: 0, y: 0 });
interface Transition {
  readonly key: string; readonly run: number;
  readonly from: Readonly<Vector2>; readonly to: Readonly<Vector2>; readonly durationMs: number;
}
interface Props {
  readonly vector: Readonly<Vector2> | null;
  readonly enabled: boolean;
  readonly suspended: boolean;
  readonly run: number;
  readonly active: () => boolean;
  readonly baseRef: (node: HTMLDivElement | null) => void;
}

/** Presentation geometry only; the existing adapter owns the sole preview clock.
 * Capture the displayed vector on retarget, commit its distance-dependent duration,
 * then start playback after the adapter has applied that configuration. */
export function useDisplacementPreview({ vector, enabled, suspended, run, active, baseRef }: Props) {
  const [transition, setTransition] = useState<Transition | null>(null);
  // Idle/zero config must be positive for the controller; zero transitions never play.
  const playback = useAnimationPlayback({ durationMs: transition?.durationMs || 1, maxFrameMs: 100 });
  const { containerRef, pause, replay, reset, seek } = playback;
  const root = useRef<HTMLDivElement | null>(null);
  const seen = useRef<string | null>(null);
  const key = enabled && vector ? `${run}:${vector.x}:${vector.y}` : null;
  const committedKey = useRef(key);
  const displayed = transition?.run === run ? interpolateDisplacementPreview(transition.from, transition.to, playback.position) : ZERO;
  const committed = useRef({ run, vector: displayed });
  const ref = useCallback((node: HTMLDivElement | null) => {
    root.current = node; baseRef(node); containerRef(node);
  }, [baseRef, containerRef]);

  useLayoutEffect(() => { committed.current = { run, vector: displayed }; committedKey.current = key; });
  useLayoutEffect(() => {
    if (!key || !vector) {
      if (transition) { pause(); reset(); setTransition(null); }
      seen.current = null;
      return;
    }
    if (transition?.key === key) return;
    const from = committed.current.run === run ? committed.current.vector : ZERO;
    const to = Object.freeze({ x: vector.x, y: vector.y });
    const durationMs = mathematicalMovementDuration(displacementBetween(from, to));
    // These updates commit together before paint: the new scene starts at the old
    // displayed vector with u=0. Replaying here would use the previous duration.
    pause(); reset(); setTransition({ key, run, from, to, durationMs });
  }, [key, run, transition, pause, reset]);

  useLayoutEffect(() => {
    if (!key || transition?.key !== key) return;
    const node = root.current;
    if (!node) return;
    const doc = node.ownerDocument, win = doc.defaultView;
    const motion = win?.matchMedia?.("(prefers-reduced-motion: reduce)");
    let disposed = false;
    const blocked = () => suspended || !active() || !motion || motion.matches ||
      typeof win?.requestAnimationFrame !== "function" || typeof win?.cancelAnimationFrame !== "function";
    const settle = () => {
      if (!disposed && committedKey.current === key && blocked()) { pause(); seek(1); }
    };
    // Configuration effects in the shared adapter run before this layout effect.
    // Same-target reconnection/retry does not restart an automatic preview.
    if (seen.current === key || blocked() || transition.durationMs === 0) { pause(); seek(1); }
    else replay();
    seen.current = key;
    const observer = typeof MutationObserver === "function" ? new MutationObserver(settle) : null;
    for (let ancestor: HTMLElement | null = node; ancestor; ancestor = ancestor.parentElement) observer?.observe(ancestor, { attributes: true, attributeFilter: ["hidden", "inert", "open"] });
    doc.addEventListener("visibilitychange", settle);
    motion?.addEventListener("change", settle);
    return () => {
      disposed = true; observer?.disconnect();
      doc.removeEventListener("visibilitychange", settle); motion?.removeEventListener("change", settle); pause();
    };
  }, [key, transition, suspended, active, pause, replay, seek]);

  const preview: DisplacementPreview | undefined = enabled && !suspended && vector ? {
    from: transition?.run === run ? transition.from : ZERO,
    to: vector,
    vector: displayed,
  } : undefined;
  return { ref, pause, preview };
}
