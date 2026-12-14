import { useCallback, useEffect, useRef } from "react";
import { useAnimationPlayback } from "../../../hooks/useAnimationPlayback";
import { FREE_VECTOR_CONCEPT, FREE_VECTOR_CONCEPT_DURATION_MS, freeVectorConceptScene } from "../../../lib/activities/displacementConcept";
import ExploreActivityLayout from "../../learning/ExploreActivityLayout";
import FreeVectorConceptFigure from "./FreeVectorConceptFigure";

/** Lovable's concise concept composition. The shared adapter owns all timing;
 * this wrapper starts once and settles interruptions to a complete static scene. */
export default function DisplacementConceptExplanation({ canInteract, onContinue }: {
  canInteract: () => boolean;
  onContinue?: () => void;
}) {
  const playback = useAnimationPlayback({ durationMs: FREE_VECTOR_CONCEPT_DURATION_MS, maxFrameMs: 100 });
  const root = useRef<HTMLDivElement | null>(null);
  const { containerRef, play, pause, seek } = playback;
  const setRoot = useCallback((node: HTMLDivElement | null) => { root.current = node; containerRef(node); }, [containerRef]);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const doc = node.ownerDocument, win = doc.defaultView;
    const motion = win?.matchMedia?.("(prefers-reduced-motion: reduce)");
    let disposed = false;
    const blocked = () => !node.isConnected || doc.hidden || !!node.closest("[hidden], [inert]") ||
      (node.closest("dialog") !== null && !node.closest("dialog")!.open) || !motion || motion.matches;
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
  const scene = freeVectorConceptScene(playback.status === "playing" ? playback.position : 1);
  return <div className="free-vector-concept" ref={setRoot}>
    <ExploreActivityLayout instruction={FREE_VECTOR_CONCEPT.title} hint={FREE_VECTOR_CONCEPT.introduction}
      primaryAction={onContinue ? { label: "Continue", onClick: () => { if (canInteract()) { pause(); onContinue(); } } } : undefined}>
      <div className="free-vector-concept-content">
        <FreeVectorConceptFigure scene={scene} />
        <p>{FREE_VECTOR_CONCEPT.conclusion}</p>
      </div>
    </ExploreActivityLayout>
  </div>;
}
