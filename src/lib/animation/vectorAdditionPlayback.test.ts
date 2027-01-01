import { describe, expect, it } from "vitest";
import { vectorAdditionScene } from "../math/vectorAdditionScene";
import { additionDiscoveryFrame, additionDiscoveryTimeline } from "./vectorAdditionPlayback";

const ordinary = vectorAdditionScene({ start: { x: 0, y: 0 }, addends: [{ x: 3, y: 0 }, { x: 2, y: 2 }] });
const cancellation = vectorAdditionScene({ start: { x: 0, y: 0 }, addends: [{ x: 3, y: -2 }, { x: -3, y: 2 }] });
describe("Single-clock addition composition", () => {
  it("uses four units/second for each segment and keeps reading holds independent", () => {
    const timeline = additionDiscoveryTimeline(ordinary);
    expect(timeline.phases.map(p => p.kind)).toEqual(["first", "second", "resultant", "hold"]);
    expect(timeline.phases[0].durationMs).toBe(750);
    expect(timeline.phases[1].durationMs).toBeCloseTo(Math.sqrt(8) * 250);
    expect(timeline.phases[2].durationMs).toBeCloseTo(Math.sqrt(29) * 250);
    expect(timeline.phases[3].durationMs).toBe(650);
    const frame = additionDiscoveryFrame(timeline, 375 / timeline.durationMs);
    expect(frame.point).toEqual({ x: 1.5, y: 0 }); expect(frame.first).toBe(0.5); expect(frame.second).toBe(0);
  });
  it("retains nonzero outward-and-return movement when the resultant is zero", () => {
    const timeline = additionDiscoveryTimeline(cancellation), duration = Math.sqrt(13) * 250;
    expect(timeline.phases.map(p => p.kind)).toEqual(["first", "second", "hold"]);
    expect(timeline.durationMs).toBeCloseTo(duration * 2 + 650);
    const turn = additionDiscoveryFrame(timeline, duration / timeline.durationMs).point;
    expect(turn.x).toBeCloseTo(3, 12); expect(turn.y).toBeCloseTo(-2, 12);
    const returning = additionDiscoveryFrame(timeline, duration * 1.5 / timeline.durationMs);
    expect(returning.kind).toBe("second"); expect(returning.point.x).toBeCloseTo(1.5); expect(returning.point.y).toBeCloseTo(-1);
    expect(additionDiscoveryFrame(timeline, 1).point).toEqual({ x: 0, y: 0 });
  });
  it("composes both construction orders and cancellation on one timeline", () => {
    const timeline = additionDiscoveryTimeline(ordinary, cancellation);
    const reverse = timeline.phases.find(p => p.order === "vu")!;
    expect(reverse.scene.v).toEqual({ x: 2, y: 2 });
    expect(reverse.durationMs).toBeCloseTo(Math.sqrt(8) * 250);
    expect(timeline.phases.at(-1)?.scene).toBe(cancellation);
    expect(additionDiscoveryFrame(timeline, 1)).toMatchObject({ first: 1, second: 1, resultant: 1, point: { x: 0, y: 0 } });
  });
  it.each([0, 1])("skips a zero addend at index %i without division by zero", index => {
    const addends: [{ x: number; y: number }, { x: number; y: number }] = [{ x: 2, y: 0 }, { x: 2, y: 0 }]; addends[index] = { x: 0, y: 0 };
    const timeline = additionDiscoveryTimeline(vectorAdditionScene({ start: { x: 0, y: 0 }, addends }));
    expect(timeline.phases.filter(p => p.kind === "first" || p.kind === "second")).toHaveLength(1);
    for (const p of [0, 0.2, 0.5, 1]) expect(Object.values(additionDiscoveryFrame(timeline, p).point).every(Number.isFinite)).toBe(true);
  });
  it("keeps an all-zero construction static with no directional phase", () => {
    const scene = vectorAdditionScene({ start: { x: 0, y: 0 }, addends: [{ x: 0, y: 0 }, { x: 0, y: 0 }] });
    const timeline = additionDiscoveryTimeline(scene);
    expect(timeline.phases.map(p => p.kind)).toEqual(["hold"]);
    expect(additionDiscoveryFrame(timeline, 0.5).point).toEqual({ x: 0, y: 0 });
  });
  it.each([NaN, Infinity])("rejects nonfinite progress %s", progress => {
    expect(() => additionDiscoveryFrame(additionDiscoveryTimeline(ordinary), progress)).toThrow(RangeError);
  });
});
