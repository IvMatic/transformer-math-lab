import { useCallback, useEffect, useRef } from "react";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import { mathematicalMovementDuration } from "../../../lib/animation/mathematicalTiming";
import { displacementBetween } from "../../../lib/math/displacement";
import { exploreExplanation } from "../../../lib/activities/exploreLessonTemplates";
import type { ExploreStep } from "../../../lib/activities/exploreLessonSpec";
import ExploreConceptText from "./ExploreConceptText";
import { positionDisplacementScene } from "../../../lib/math/positionDisplacementScene";
import type { VectorExploreActivityCallbacks } from "../../../lib/activities/vectorExploreSequence";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import PositionDisplacementFigure from "./PositionDisplacementFigure";

const DEFAULT_START = { x: -2, y: 3 };
const DEFAULT_TARGET = { x: 1, y: 1 };

// Same five approved phases; skip zero-length reveals without dividing by zero.
function discoveryTiming(vector: { x: number; y: number }) {
  const movement = mathematicalMovementDuration(vector), arrow = movement;
  const horizontal = mathematicalMovementDuration({ x: vector.x, y: 0 });
  const vertical = mathematicalMovementDuration({ x: 0, y: vector.y });
  const hold = 1040, duration = movement + arrow + horizontal + vertical + hold;
  return { duration, positionAt(position: number) {
    const elapsed = position * duration;
    if (elapsed < movement) return 0.25 * elapsed / movement;
    if (elapsed < movement + arrow) return 0.25 + 0.15 * (elapsed - movement) / arrow;
    if (elapsed < movement + arrow + horizontal) return 0.4 + 0.2 * (elapsed - movement - arrow) / horizontal;
    if (elapsed < movement + arrow + horizontal + vertical) return 0.6 + 0.2 * (elapsed - movement - arrow - horizontal) / vertical;
    return 0.8 + 0.2 * (elapsed - movement - arrow - horizontal - vertical) / hold;
  } };
}
export const DISPLACEMENT_DISCOVERY_DURATION_MS = discoveryTiming(displacementBetween(DEFAULT_START, DEFAULT_TARGET)).duration;

/** Lovable's concise concept composition. The shared adapter owns all timing;
 * this wrapper starts once and settles interruptions to a complete static scene. */
export default function DisplacementConceptExplanation({ canInteract, onContinue, onCompletionChange, configuration }: Partial<VectorExploreActivityCallbacks> & { canInteract?: () => boolean; configuration?: Extract<ExploreStep, { type: "position-discovery" }> } = {}) {
  const start = configuration?.start ?? DEFAULT_START, target = configuration?.target ?? DEFAULT_TARGET;
  const vector = displacementBetween(start, target), timing = discoveryTiming(vector);
  const explanation = exploreExplanation({ type: "position-discovery", start, target });
  const playback = useAnimationPlayback({ durationMs: timing.duration, maxFrameMs: 100 });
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
  const scene = positionDisplacementScene(start, target, playback.status === "playing" ? timing.positionAt(playback.position) : 1);
  return <div className="free-vector-concept" ref={setRoot}>
    <ExploreActivityLayout instruction={configuration?.question ?? "A vector describes a displacement."}
      primaryAction={onContinue ? { label: "Continue", onClick: () => { if (active()) { pause(); onContinue(); } } } : undefined}>
      <div className="free-vector-concept-content">
        <p><ExploreConceptText text={explanation.introduction!} vector={vector} family="position" /></p>
        <PositionDisplacementFigure scene={scene} />
        <p><ExploreConceptText text={explanation.conclusion!} vector={vector} family="position" /></p>
        <button type="button" className="concept-replay" onClick={() => { if (active()) playback.replay(); }}>Replay</button>
      </div>
    </ExploreActivityLayout>
  </div>;
}
