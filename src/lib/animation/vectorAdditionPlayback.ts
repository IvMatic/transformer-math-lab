import { mathematicalMovementDuration } from "./mathematicalTiming";
import { additionMovementPoint, type VectorAdditionScene } from "../math/vectorAdditionScene";

export interface AdditionPhase {
  readonly scene: VectorAdditionScene;
  readonly order: "uv" | "vu";
  readonly kind: "first" | "second" | "resultant" | "hold";
  readonly durationMs: number;
}
/** A bounded composition on the existing single playback clock, not a controller.
 * Reading holds are independent of mathematical movement. Zero segments take no
 * movement time; a zero resultant never removes nonzero outward/return phases. */
export function additionDiscoveryTimeline(scene: VectorAdditionScene, cancellation?: VectorAdditionScene) {
  const phases: AdditionPhase[] = [];
  function construction(current: VectorAdditionScene, order: "uv" | "vu", resultant: boolean) {
    const arrows = order === "uv" ? current.forward : current.reversed;
    for (const [index, arrow] of arrows.entries()) {
      const durationMs = mathematicalMovementDuration(arrow.vector);
      if (durationMs > 0) phases.push({ scene: current, order, kind: index === 0 ? "first" : "second", durationMs });
    }
    if (resultant) {
      const durationMs = mathematicalMovementDuration(current.resultant);
      if (durationMs > 0) phases.push({ scene: current, order, kind: "resultant", durationMs });
    }
    phases.push({ scene: current, order, kind: "hold", durationMs: 650 });
  }
  construction(scene, "uv", true);
  if (cancellation) { construction(scene, "vu", true); construction(cancellation, "uv", true); }
  return Object.freeze({ phases: Object.freeze(phases.map(phase => Object.freeze(phase))), durationMs: phases.reduce((total, phase) => total + phase.durationMs, 0) });
}
export function additionDiscoveryFrame(timeline: ReturnType<typeof additionDiscoveryTimeline>, progress: number) {
  if (!Number.isFinite(progress)) throw new RangeError("Addition playback progress must be finite.");
  let time = Math.min(1, Math.max(0, progress)) * timeline.durationMs;
  let phase = timeline.phases[timeline.phases.length - 1];
  for (const candidate of timeline.phases) {
    phase = candidate;
    if (time < candidate.durationMs) break;
    time -= candidate.durationMs;
  }
  const u = progress >= 1 ? 1 : Math.min(1, time / phase.durationMs);
  const arrows = phase.order === "uv" ? phase.scene.forward : phase.scene.reversed;
  const first = phase.kind === "first" ? u : 1;
  const second = phase.kind === "first" ? 0 : phase.kind === "second" ? u : 1;
  const resultant = phase.kind === "resultant" ? u : phase.kind === "hold" ? 1 : 0;
  const point = phase.kind === "first" ? additionMovementPoint(arrows[0].start, arrows[0].end, first)
    : phase.kind === "second" ? additionMovementPoint(arrows[1].start, arrows[1].end, second)
    : phase.kind === "resultant" ? additionMovementPoint(phase.scene.A, phase.scene.C, resultant) : phase.scene.C;
  return { scene: phase.scene, order: phase.order, first, second, resultant, point, kind: phase.kind };
}
