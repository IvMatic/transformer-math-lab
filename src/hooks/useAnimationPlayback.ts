import { useCallback, useLayoutEffect, useReducer, useRef, type RefCallback } from "react";
import {
  createPlaybackState, playbackReducer,
  type PlaybackAction, type PlaybackConfig, type PlaybackState,
} from "../lib/animation/playback";

export interface AnimationPlayback extends PlaybackState {
  /** Attach to the experiment wrapper to observe its hidden lesson ancestors. */
  readonly containerRef: RefCallback<HTMLElement>;
  readonly play: () => void;
  readonly pause: () => void;
  readonly resume: () => void;
  readonly reset: () => void;
  readonly replay: () => void;
  readonly seek: (position: number) => void;
}

interface Request { action: PlaybackAction; config: PlaybackConfig }
function reduce(state: PlaybackState, request: Request) {
  return playbackReducer(state, request.action, request.config);
}
interface Lifecycle {
  send: (action: PlaybackAction) => void;
  sync: (status: PlaybackState["status"]) => void;
  observeContainer: () => void;
}

/**
 * Browser adapter only; the reducer is the sole owner of playback state.
 * Starts paused, including SSR. No browser globals are read during rendering.
 * First RAF after every start establishes a baseline without advancing time.
 * Subsequent monotonic timestamps supply elapsed ms to the configured reducer.
 * Invalid/backward timestamps pause safely. One pending frame per instance.
 *
 * Attach containerRef for hidden-panel/phase observation. Document hiding,
 * hidden ancestors and dynamic reduced motion pause without automatic resume.
 * Under reduced motion Play/Resume are suppressed; Replay resets paused. Manual
 * seeking (including authored steps) and Reset remain available. If matchMedia
 * or frame scheduling is unavailable, continuous playback is conservatively off.
 *
 * Changing durationMs/maxFrameMs pauses and preserves normalized position (and
 * completion); equivalent values do not interrupt playback. Cleanup cancels all
 * work. Effect reconnection/Strict Mode pauses rather than resuming a stale loop.
 * The caller owns accessible controls, stage descriptions and static alternatives.
 */
export function useAnimationPlayback({ durationMs, maxFrameMs }: PlaybackConfig): AnimationPlayback {
  // Reuse reducer validation on every render, including invalid config changes.
  const initial = playbackReducer(createPlaybackState(), { type: "pause" }, { durationMs, maxFrameMs });
  const [state, dispatch] = useReducer(reduce, initial);
  const container = useRef<HTMLElement | null>(null);
  const lifecycle = useRef<Lifecycle | null>(null);

  useLayoutEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const config = { durationMs, maxFrameMs };
    const motion = typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let frame: number | null = null;
    let previousTime: number | null = null;
    let generation = 0;
    let disposed = false;
    let requested = false; // Scheduling intent, never a copy of position/status.

    function stop() {
      generation++;
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      previousTime = null;
    }
    function blocked() {
      return document.hidden || !!container.current?.closest("[hidden]") ||
        !motion || motion.matches || typeof window.requestAnimationFrame !== "function" ||
        typeof window.cancelAnimationFrame !== "function";
    }
    function pause() {
      requested = false;
      stop();
      dispatch({ action: { type: "pause" }, config });
    }
    function schedule() {
      if (disposed || !requested || frame !== null) return;
      const token = generation;
      frame = window.requestAnimationFrame((time) => {
        if (disposed || token !== generation) return;
        frame = null;
        if (blocked() || !Number.isFinite(time) || time < 0 ||
            (previousTime !== null && time < previousTime)) { pause(); return; }
        if (previousTime !== null) {
          dispatch({ action: { type: "advance", elapsedMs: time - previousTime }, config });
        }
        previousTime = time;
        schedule(); // Completion is cancelled by the following committed state.
      });
    }
    function interruptIfBlocked() { if (blocked()) pause(); }
    const observer = typeof MutationObserver === "function" ? new MutationObserver(interruptIfBlocked) : null;
    function observeContainer() {
      observer?.disconnect();
      for (let node = container.current; node; node = node.parentElement) {
        observer?.observe(node, { attributes: true, attributeFilter: ["hidden"] });
      }
      interruptIfBlocked();
    }
    const runtime: Lifecycle = {
      send(action) {
        if (disposed) return;
        if (action.type === "play" || action.type === "resume") {
          if (blocked()) { pause(); return; }
          requested = true;
        } else {
          // Pause, reset, replay and seek all discard the prior frame baseline.
          // Validate before side effects so an invalid seek doesn't strand playback.
          playbackReducer(createPlaybackState(), action, config);
          stop();
          requested = action.type === "replay" && !blocked();
          if (action.type === "replay" && !requested) action = { type: "reset" };
        }
        dispatch({ action, config });
      },
      sync(status) {
        if (status !== "playing") { requested = false; stop(); }
        else if (blocked()) pause();
        else schedule();
      },
      observeContainer,
    };
    lifecycle.current = runtime;
    document.addEventListener("visibilitychange", interruptIfBlocked);
    motion?.addEventListener("change", interruptIfBlocked);
    // Configuration changes and effect reconnection preserve position, paused.
    pause();
    observeContainer();
    return () => {
      disposed = true;
      requested = false;
      stop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", interruptIfBlocked);
      motion?.removeEventListener("change", interruptIfBlocked);
      if (lifecycle.current === runtime) lifecycle.current = null;
    };
  }, [durationMs, maxFrameMs]);

  // Reconcile every commit, including Replay while status remains "playing".
  // Existing pending frames keep their baseline through ordinary position updates.
  useLayoutEffect(() => { lifecycle.current?.sync(state.status); });
  const containerRef = useCallback<RefCallback<HTMLElement>>((node) => {
    container.current = node;
    lifecycle.current?.observeContainer();
  }, []);
  const play = useCallback(() => lifecycle.current?.send({ type: "play" }), []);
  const pause = useCallback(() => lifecycle.current?.send({ type: "pause" }), []);
  const resume = useCallback(() => lifecycle.current?.send({ type: "resume" }), []);
  const reset = useCallback(() => lifecycle.current?.send({ type: "reset" }), []);
  const replay = useCallback(() => lifecycle.current?.send({ type: "replay" }), []);
  const seek = useCallback((position: number) => lifecycle.current?.send({ type: "seek", position }), []);
  return { ...state, containerRef, play, pause, resume, reset, replay, seek };
}
