import { describe, expect, it } from "vitest";
import { createPlaybackState, playbackReducer, type PlaybackAction, type PlaybackConfig, type PlaybackState } from "./playback";

const config = Object.freeze({ durationMs: 1000 });
const reduce = (state: PlaybackState, action: PlaybackAction, timing: PlaybackConfig = config) => playbackReducer(state, action, timing);
const playing = (): PlaybackState => reduce(createPlaybackState(), { type: "play" });
const advance = (state: PlaybackState, elapsedMs: number, timing: PlaybackConfig = config) => reduce(state, { type: "advance", elapsedMs }, timing);

describe("Pure playback transitions", () => {
  it("starts paused at zero with independent state objects", () => {
    expect(createPlaybackState()).toEqual({ position: 0, status: "paused" });
    expect(createPlaybackState()).not.toBe(createPlaybackState());
  });
  it("plays and advances normalized position from supplied milliseconds", () => {
    expect(advance(playing(), 250)).toEqual({ position: 0.25, status: "playing" });
    expect(advance(playing(), 250, { durationMs: 2000 })).toEqual({ position: 0.125, status: "playing" });
  });
  it("preserves position through pause and resumes without counting paused time", () => {
    const paused = reduce(advance(playing(), 250), { type: "pause" });
    expect(paused).toEqual({ position: 0.25, status: "paused" });
    expect(advance(paused, 10000)).toBe(paused);
    expect(advance(reduce(paused, { type: "resume" }), 250)).toEqual({ position: 0.5, status: "playing" });
    expect(reduce(paused, { type: "play" })).toEqual(reduce(paused, { type: "resume" }));
  });
  it("does not restart on repeated Play or Resume", () => {
    const state = advance(playing(), 400);
    expect(reduce(state, { type: "play" })).toEqual(state);
    expect(reduce(state, { type: "resume" })).toEqual(state);
  });
  it.each([1000, 1500, Number.MAX_VALUE])("completes and clamps an advance of %s ms", (elapsed) => {
    const state = advance(playing(), elapsed);
    expect(state).toEqual({ position: 1, status: "completed" });
    for (const type of ["play", "resume", "pause"] as const) expect(reduce(state, { type })).toBe(state);
    expect(advance(state, 100)).toBe(state);
  });
  it("completes exactly from a partial position", () => {
    expect(advance(advance(playing(), 250), 750)).toEqual({ position: 1, status: "completed" });
  });
  it("removes only endpoint rounding residue from repeated fractional advances", () => {
    let state = playing();
    for (let i = 0; i < 10; i++) state = advance(state, 100);
    expect(state).toEqual({ position: 1, status: "completed" });
    expect(advance(playing(), 999.999)).toEqual({ position: 0.999999, status: "playing" });
  });
  it.each(["paused", "playing", "completed"] as const)("resets and replays from %s", (status) => {
    const source: PlaybackState = { position: status === "completed" ? 1 : 0.4, status };
    expect(reduce(source, { type: "reset" })).toEqual(createPlaybackState());
    expect(reduce(source, { type: "replay" })).toEqual({ position: 0, status: "playing" });
  });
  it.each(["paused", "playing", "completed"] as const)("seeking from %s always pauses and can leave completion", (status) => {
    const source: PlaybackState = { position: status === "completed" ? 1 : 0.4, status };
    expect(reduce(source, { type: "seek", position: 0.7 })).toEqual({ position: 0.7, status: "paused" });
    expect(reduce(source, { type: "seek", position: 1 })).toEqual({ position: 1, status: "completed" });
    expect(reduce(source, { type: "seek", position: 0 })).toEqual(createPlaybackState());
  });
  it.each([-Number.MAX_VALUE, -1, -0, 1, 2, Number.MAX_VALUE])("clamps finite seek %s", (position) => {
    const state = reduce(playing(), { type: "seek", position });
    expect(state.position).toBe(Math.max(0, Math.min(1, position)) || 0);
    expect(Object.is(state.position, -0)).toBe(false);
  });
  it("does not snap a seek near completion or advance while paused", () => {
    const position = 1 - Number.EPSILON;
    const state = reduce(playing(), { type: "seek", position });
    expect(state).toEqual({ position, status: "paused" });
    expect(advance(state, 0)).toBe(state);
    expect(advance(reduce(state, { type: "play" }), 0).status).toBe("playing");
  });
});

describe("Explicit timing policies", () => {
  it("consumes full interrupted-frame elapsed time by default", () => {
    expect(advance(playing(), 800).position).toBe(0.8);
  });
  it("discards excess capped time without a queued catch-up", () => {
    const capped = { durationMs: 1000, maxFrameMs: 100 };
    const state = advance(playing(), 800, capped);
    expect(state.position).toBe(0.1);
    expect(advance(state, 10, capped).position).toBeCloseTo(0.11, 14);
  });
  it("matches legacy construction progress increments with duration 4500 and cap 100", () => {
    const timing = { durationMs: 4500, maxFrameMs: 100 };
    let state = playing(), legacyProgress = 0;
    for (const elapsed of [16, 32, 2500, 8, 100, 1000]) {
      state = advance(state, elapsed, timing);
      legacyProgress = Math.min(3, legacyProgress + Math.min(elapsed / 1000, 0.1) / 1.5);
      expect(state.position * 3).toBeCloseTo(legacyProgress, 12);
    }
  });
  it("is partition-independent within floating-point tolerance only when uncapped", () => {
    const whole = advance(playing(), 600);
    let parts = playing();
    for (let i = 0; i < 6; i++) parts = advance(parts, 100);
    expect(parts.position).toBeCloseTo(whole.position, 14);
    const capped = { durationMs: 1000, maxFrameMs: 100 };
    expect(advance(playing(), 600, capped).position).toBe(0.1);
    expect(advance(advance(playing(), 300, capped), 300, capped).position).toBe(0.2);
  });
  it("supports extreme positive finite durations without nonfinite state", () => {
    expect(advance(playing(), Number.MAX_VALUE, { durationMs: Number.MIN_VALUE })).toEqual({ position: 1, status: "completed" });
    expect(advance(playing(), Number.MAX_VALUE, { durationMs: Number.MAX_VALUE })).toEqual({ position: 1, status: "completed" });
    expect(advance(playing(), 0)).toEqual(playing());
  });
});

describe("Validation, determinism and independence", () => {
  it.each([0, -1, NaN, Infinity, -Infinity])("rejects invalid duration or cap %s", (invalid) => {
    expect(() => reduce(playing(), { type: "pause" }, { durationMs: invalid })).toThrow(RangeError);
    expect(() => reduce(createPlaybackState(), { type: "play" }, { durationMs: 1000, maxFrameMs: invalid })).toThrow(RangeError);
  });
  it.each([NaN, Infinity, -Infinity])("rejects nonfinite seek and elapsed %s even when inactive", (invalid) => {
    for (const state of [createPlaybackState(), playing(), { position: 1, status: "completed" } as const]) {
      expect(() => advance(state, invalid)).toThrow(RangeError);
      expect(() => reduce(state, { type: "seek", position: invalid })).toThrow(RangeError);
    }
  });
  it("rejects negative elapsed time and numeric strings without coercion", () => {
    expect(() => advance(playing(), -1)).toThrow(RangeError);
    expect(() => advance(playing(), "100" as unknown as number)).toThrow(RangeError);
    expect(() => reduce(playing(), { type: "seek", position: "0.5" as unknown as number })).toThrow(RangeError);
    expect(() => reduce(playing(), { type: "pause" }, { durationMs: "1000" as unknown as number })).toThrow(RangeError);
  });
  it.each([
    { position: -1, status: "paused" }, { position: 2, status: "playing" },
    { position: NaN, status: "paused" }, { position: Infinity, status: "playing" },
    { position: 1, status: "playing" }, { position: 1, status: "paused" },
    { position: 0.5, status: "completed" }, { position: 0, status: "unknown" },
  ])("rejects inconsistent source state %o", (state) => {
    expect(() => reduce(state as PlaybackState, { type: "reset" })).toThrow(RangeError);
  });
  it("rejects unknown actions", () => {
    expect(() => reduce(playing(), { type: "unknown" } as unknown as PlaybackAction)).toThrow(RangeError);
  });
  it("has deterministic transitions without mutating state, action or configuration", () => {
    const source = Object.freeze(playing());
    const action = Object.freeze({ type: "advance", elapsedMs: 200 } as const);
    expect(reduce(source, action)).toEqual(reduce(source, action));
    expect(source).toEqual({ position: 0, status: "playing" });
    expect(action).toEqual({ type: "advance", elapsedMs: 200 });
    expect(config).toEqual({ durationMs: 1000 });
  });
  it("keeps independent caller-owned timelines without shared mutable state", () => {
    let first = playing(), second = playing();
    first = advance(first, 300);
    second = advance(second, 100, { durationMs: 2000 });
    expect(first.position).toBe(0.3);
    expect(second.position).toBe(0.05);
    first = reduce(first, { type: "reset" });
    expect(first.position).toBe(0);
    expect(second.position).toBe(0.05);
  });
});
