import { useCallback, useEffect, useRef } from "react";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import { GROUP_A_START, GROUP_A_END } from "../../../lib/activities/displacementPrediction";
import { positionDisplacementScene } from "../../../lib/math/positionDisplacementScene";
import type { VectorExploreActivityCallbacks } from "../../../lib/activities/vectorExploreSequence";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import PositionDisplacementFigure from "./PositionDisplacementFigure";

export const DISPLACEMENT_DISCOVERY_DURATION_MS = 5200;

/** Lovable's concise concept composition. The shared adapter owns all timing;
 * this wrapper starts once and settles interruptions to a complete static scene. */
export default function DisplacementConceptExplanation({ canInteract, onContinue, onCompletionChange }: Partial<VectorExploreActivityCallbacks> & { canInteract?: () => boolean } = {}) {
  const playback = useAnimationPlayback({ durationMs: DISPLACEMENT_DISCOVERY_DURATION_MS, maxFrameMs: 100 });
  const root = useRef<HTMLDivElement | null>(null);
  const { containerRef, play, pause, seek } = playback;
  const setRoot = useCallback((node: HTMLDivElement | null) => { root.current = node; containerRef(node); }, [containerRef]);
  useEffect(() => { onCompletionChange?.(true); }, [onCompletionChange]);
  function active() {
    const node = root.current, dialog = node?.closest("dialog");
    return !!node && node.isConnected && !node.ownerDocument.hidden && !node.closest("[hidden], [inert]") && (!dialog || dialog.open) && (canInteract?.() ?? true);
  }
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const doc = node.ownerDocument, win = doc.defaultView;
    const motion = win?.matchMedia?.("(prefers-reduced-motion: reduce)");
    let disposed = false;
    const blocked = () => !node.isConnected || doc.hidden || !!node.closest("[hidden], [inert]") ||
      (node.closest("dialog") !== null && !node.closest("dialog")!.open) || !motion || motion.matches || typeof win?.requestAnimationFrame !== "function" || typeof win?.cancelAnimationFrame !== "function";
    const interrupt = () => { if (!disposed && blocked()) { pause(); seek(1); } };
    const observer = typeof MutationObserver === "function" ? new MutationObserver(interrupt) : null;
    for (let ancestor: HTMLElement | null = node; ancestor; ancestor = ancestor.parentElement) {
      observer?.observe(ancestor, { attributes: true, attributeFilter: ["hidden", "inert", "open"] });
    }
    doc.addEventListener("visibilitychange", interrupt);
    motion?.addEventListener("change", interrupt);
    if (blocked()) seek(1); else play();
    return () => {
      disposed = true; observer?.disconnect();
      doc.removeEventListener("visibilitychange", interrupt);
      motion?.removeEventListener("change", interrupt); pause();
    };
  }, [play, pause, seek]);
  // SSR, reduced motion and interrupted playback show the same complete geometry.
  const scene = positionDisplacementScene(GROUP_A_START, GROUP_A_END, playback.status === "playing" ? playback.position : 1);
  return <div className="free-vector-concept" ref={setRoot}>
    <ExploreActivityLayout instruction="A vector describes a displacement." hint="Watch the change from A to B, then the return journey."
      primaryAction={onContinue ? { label: "Continue", onClick: () => { if (active()) { pause(); onContinue(); } } } : undefined}>
      <div className="free-vector-concept-content">
        <p>Points describe positions. A marks the initial position and B marks the final position; a <strong>displacement</strong> describes the change between them.</p>
        <PositionDisplacementFigure scene={scene} />
        <h4>Reading the directed arrow</h4>
        <p>The arrow starts at A and points toward B. Its notation appears below the diagram as the change is revealed. Its direction shows which way the position changes, and its length shows how far apart the two positions are.</p>
        <h4>Reversing the movement</h4>
        <p>The blue arrow describes A to B. On the return journey, B becomes the initial position and A becomes the destination. The violet dashed arrow describes B to A, with the <strong>same length</strong> and the opposite direction.</p>
      </div>
    </ExploreActivityLayout>
  </div>;
}
