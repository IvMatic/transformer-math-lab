/** Hard bound per axis, checked before allocating or iterating. */
export const MAX_TICKS_PER_AXIS = 1000;

/**
 * Inclusive, ascending multiples of interval, anchored at mathematical zero.
 * Throws RangeError for invalid bounds/interval, excessive counts, or ranges
 * whose tick indices/spacing cannot be represented reliably as JS numbers.
 * Quotient boundary tolerance is 8 * EPSILON * max(1, |quotient|),
 * capped at 1e-9 of one interval.
 * Tick values use 15 significant digits to remove decimal multiplication noise;
 * reject rounding greater than 1e-9 intervals or collapsed adjacent values.
 * This normalization applies to display ticks, never to mathematical state.
 */
export function generateTicks(min: number, max: number, interval: number): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max || !Number.isFinite(max - min)) {
    throw new RangeError("Tick domain must have finite, strictly increasing bounds and finite span.");
  }
  if (!Number.isFinite(interval) || interval <= 0) {
    throw new RangeError("Grid interval must be finite and strictly positive.");
  }
  const lower = min / interval;
  const upper = max / interval;
  const tolerance = (value: number) => Math.min(1e-9, 8 * Number.EPSILON * Math.max(1, Math.abs(value)));
  const first = Math.ceil(lower - tolerance(lower));
  const last = Math.floor(upper + tolerance(upper));
  if (!Number.isSafeInteger(first) || !Number.isSafeInteger(last)) {
    throw new RangeError("Tick indices exceed safe numerical precision.");
  }
  const count = Math.max(0, last - first + 1);
  if (count > MAX_TICKS_PER_AXIS) {
    throw new RangeError(`At most ${MAX_TICKS_PER_AXIS} ticks per axis are supported.`);
  }
  const ticks: number[] = [];
  for (let offset = 0; offset < count; offset++) {
    const raw = (first + offset) * interval;
    const value = Number(raw.toPrecision(15));
    if (!Number.isFinite(value) || Math.abs(raw - value) / interval > 1e-9 ||
        (ticks.length > 0 && value <= ticks[ticks.length - 1])) {
      throw new RangeError("Tick spacing exceeds supported numerical precision.");
    }
    ticks.push(value === 0 ? 0 : value);
  }
  return ticks;
}
