import { useCallback, useEffect, useRef } from "react";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import { mathematicalMovementDuration } from "../../../lib/animation/mathematicalTiming";
import { positionDisplacementScene } from "../../../lib/math/positionDisplacementScene";
import type { VectorExploreActivityCallbacks } from "../../../lib/activities/vectorExploreSequence";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import PositionDisplacementFigure from "./PositionDisplacementFigure";

// Geometric reveals use the same speed; the final reading pause is independent.
const MOVEMENT_MS = mathematicalMovementDuration({ x: 3, y: -2 });
const ARROW_MS = mathematicalMovementDuration({ x: 3, y: -2 });
const HORIZONTAL_MS = mathematicalMovementDuration({ x: 3, y: 0 });
const VERTICAL_MS = mathematicalMovementDuration({ x: 0, y: -2 });
const EXPLANATION_HOLD_MS = 1040;
export const DISPLACEMENT_DISCOVERY_DURATION_MS = MOVEMENT_MS + ARROW_MS + HORIZONTAL_MS + VERTICAL_MS + EXPLANATION_HOLD_MS;

/** Timing composition only: preserve the pure scene's five mathematical stages. */
function discoveryPosition(position: number) {
  const elapsed = position * DISPLACEMENT_DISCOVERY_DURATION_MS;
  if (elapsed < MOVEMENT_MS) return 0.25 * elapsed / MOVEMENT_MS;
  if (elapsed < MOVEMENT_MS + ARROW_MS) return 0.25 + 0.15 * (elapsed - MOVEMENT_MS) / ARROW_MS;
  if (elapsed < MOVEMENT_MS + ARROW_MS + HORIZONTAL_MS) return 0.4 + 0.2 * (elapsed - MOVEMENT_MS - ARROW_MS) / HORIZONTAL_MS;
  if (elapsed < MOVEMENT_MS + ARROW_MS + HORIZONTAL_MS + VERTICAL_MS) return 0.6 + 0.2 * (elapsed - MOVEMENT_MS - ARROW_MS - HORIZONTAL_MS) / VERTICAL_MS;
  return 0.8 + 0.2 * (elapsed - MOVEMENT_MS - ARROW_MS - HORIZONTAL_MS - VERTICAL_MS) / EXPLANATION_HOLD_MS;
}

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
  const scene = positionDisplacementScene({ x: -2, y: 3 }, { x: 1, y: 1 }, playback.status === "playing" ? discoveryPosition(playback.position) : 1);
  return <div className="free-vector-concept" ref={setRoot}>
    <ExploreActivityLayout instruction="A vector describes a displacement." hint="Watch one change of position, described by two components."
      primaryAction={onContinue ? { label: "Continue", onClick: () => { if (active()) { pause(); onContinue(); } } } : undefined}>
      <div className="free-vector-concept-content">
        <p>Points describe positions. A <strong>displacement vector</strong> describes the change from an initial position A to a final position B.</p>
        <PositionDisplacementFigure scene={scene} />
        <h4>One arrow, two changes</h4>
        <p>From A = (−2, 3) to B = (1, 1), the directed arrow points right and down. Its direction shows which way the position changes; its length shows how far apart the positions are.</p>
        <p>The <span className="group-b-horizontal-value">horizontal change (3, 0)</span> is three units right. The <span className="group-b-vertical-value">vertical change (0, −2)</span> is two units down. Together they describe the displacement <strong>(3, −2)</strong>: horizontal first, vertical second.</p>
        <p>The component guides show coordinate differences, not the path the point travelled. The notation above names the directed displacement from A to B.</p>
        <button type="button" className="concept-replay" onClick={() => { if (active()) playback.replay(); }}>Replay</button>
      </div>
    </ExploreActivityLayout>
  </div>;
}
