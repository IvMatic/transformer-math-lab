export interface PlaybackConfig {
  readonly durationMs: number;
  /** Optional positive finite per-advance cap. Omit to consume all elapsed time. */
  readonly maxFrameMs?: number;
}

export interface PlaybackState {
  /** The sole authoritative timeline value; no cached elapsed time or scene state. */
  readonly position: number;
  readonly status: "paused" | "playing" | "completed";
}

export type PlaybackAction =
  | { readonly type: "play" | "resume" | "pause" | "reset" | "replay" }
  | { readonly type: "seek"; readonly position: number }
  | { readonly type: "advance"; readonly elapsedMs: number };

export function createPlaybackState(): PlaybackState {
  return { position: 0, status: "paused" };
}

/**
 * Pure playback controller: state, command and configuration -> next state.
 * The caller owns state and supplies nonnegative finite elapsed milliseconds.
 * No clock, frame scheduling, browser lifecycle, scene geometry or side effects.
 *
 * Default advance: Δposition = elapsedMs / durationMs. An explicit maxFrameMs
 * instead consumes min(elapsedMs,maxFrameMs); excess time is discarded, never
 * queued. For legacy VectorConstruction use durationMs=4500, maxFrameMs=100.
 * Capped timing intentionally depends on frame partitioning; uncapped timing
 * is partition-independent up to ordinary floating-point error.
 *
 * Play/resume preserve position and do nothing at completion. Reset pauses at 0;
 * replay plays from 0. Every seek pauses (even while playing), clamps finite
 * positions to [0,1], and marks exactly 1 completed. Paused/completed states
 * ignore valid advances. Completion is derived from position, not another flag.
 *
 * A positive advance within 4*EPSILON of 1 completes to avoid rounding residue
 * after repeated fractional advances. This tolerance is normalized presentation
 * time, not a mathematical scene tolerance; seeks and zero advances do not snap.
 *
 * Throws RangeError for invalid config, elapsed time, seek position or state
 * (including inconsistent status at position 1). Validation applies even to
 * otherwise ignored actions. Inputs are never mutated or retained.
 */
export function playbackReducer(
  state: PlaybackState,
  action: PlaybackAction,
  config: PlaybackConfig,
): PlaybackState {
  if (!Number.isFinite(config.durationMs) || config.durationMs <= 0 ||
      (config.maxFrameMs !== undefined && (!Number.isFinite(config.maxFrameMs) || config.maxFrameMs <= 0))) {
    throw new RangeError("Playback duration and optional frame cap must be positive and finite.");
  }
  if (!Number.isFinite(state.position) || state.position < 0 || state.position > 1 ||
      !["paused", "playing", "completed"].includes(state.status) ||
      ((state.position === 1) !== (state.status === "completed"))) {
    throw new RangeError("Playback state must have a consistent status and position in [0,1].");
  }
  switch (action.type) {
    case "play":
    case "resume":
      return state.status === "completed" ? state : { position: state.position, status: "playing" };
    case "pause":
      return state.status === "completed" ? state : { position: state.position, status: "paused" };
    case "reset": return createPlaybackState();
    case "replay": return { position: 0, status: "playing" };
    case "seek": {
      if (!Number.isFinite(action.position)) throw new RangeError("Seek position must be finite.");
      const position = Math.max(0, Math.min(1, action.position)) || 0;
      return { position, status: position === 1 ? "completed" : "paused" };
    }
    case "advance": {
      if (!Number.isFinite(action.elapsedMs) || action.elapsedMs < 0) {
        throw new RangeError("Elapsed milliseconds must be finite and nonnegative.");
      }
      if (state.status !== "playing" || action.elapsedMs === 0) return state;
      const elapsed = Math.min(action.elapsedMs, config.maxFrameMs ?? action.elapsedMs);
      // Avoid division overflow for valid tiny durations or enormous elapsed times.
      const increment = elapsed >= config.durationMs ? 1 : elapsed / config.durationMs;
      const next = Math.min(1, state.position + increment);
      const position = 1 - next <= 4 * Number.EPSILON ? 1 : next;
      return { position, status: position === 1 ? "completed" : "playing" };
    }
    default: throw new RangeError("Unknown playback action.");
  }
}
