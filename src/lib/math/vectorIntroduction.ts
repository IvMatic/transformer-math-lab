import { addVectors, clampCoordinate, snapToGrid, vectorMagnitude, type Vector2 } from "./vectors";

/** An unlabelled Euclidean plane; the same unit scale is used in both directions.
 * Coordinates are internal mathematical data, not learner-facing notation. */
export const INTRODUCTION_DOMAIN = Object.freeze({ xMin: -5, xMax: 5, yMin: -3, yMax: 3 });
export const MOVEMENT_TOLERANCE = 0.2;
export const INTRODUCTION_VARIATIONS = Object.freeze([
  Object.freeze({ id: "right-and-up", start: Object.freeze({ x: -3, y: -1 }), destination: Object.freeze({ x: 3, y: 1 }) }),
  Object.freeze({ id: "left-and-down", start: Object.freeze({ x: 3, y: 2 }), destination: Object.freeze({ x: -2, y: -1 }) }),
  Object.freeze({ id: "straight-up", start: Object.freeze({ x: 1, y: -2 }), destination: Object.freeze({ x: 1, y: 2 }) }),
] as const);
export type IntroductionVariationId = typeof INTRODUCTION_VARIATIONS[number]["id"];

export function introductionVariation(id: IntroductionVariationId) {
  const result = INTRODUCTION_VARIATIONS.find(item => item.id === id);
  if (!result) throw new RangeError("Unknown introductory movement variation.");
  return result;
}
function finite(point: Readonly<Vector2>) {
  if (![point.x, point.y].every(Number.isFinite)) throw new RangeError("Positions must be finite.");
}
export function displacementBetween(start: Readonly<Vector2>, end: Readonly<Vector2>): Vector2 {
  finite(start); finite(end);
  const vector = { x: end.x - start.x, y: end.y - start.y };
  finite(vector);
  return vector;
}
/** Quarter-unit pointer snapping is an experiment policy, outside transforms. */
export function constrainIntroductionPoint(point: Readonly<Vector2>): Vector2 {
  finite(point);
  return {
    x: snapToGrid(clampCoordinate(point.x, INTRODUCTION_DOMAIN.xMin, INTRODUCTION_DOMAIN.xMax), 0.25),
    y: snapToGrid(clampCoordinate(point.y, INTRODUCTION_DOMAIN.yMin, INTRODUCTION_DOMAIN.yMax), 0.25),
  };
}
export function destinationReached(point: Readonly<Vector2>, destination: Readonly<Vector2>): boolean {
  return vectorMagnitude(displacementBetween(point, destination)) <= MOVEMENT_TOLERANCE;
}
/** Bound the starting point so BOTH ends of the translated arrow stay visible.
 * The displacement itself is never rounded, rescaled or component-clamped. */
export function constrainTranslationStart(point: Readonly<Vector2>, vector: Readonly<Vector2>): Vector2 {
  finite(point); finite(vector);
  const d = INTRODUCTION_DOMAIN;
  const xMin = d.xMin - Math.min(0, vector.x), xMax = d.xMax - Math.max(0, vector.x);
  const yMin = d.yMin - Math.min(0, vector.y), yMax = d.yMax - Math.max(0, vector.y);
  if (xMin > xMax || yMin > yMax) throw new RangeError("Displacement does not fit the introductory plane.");
  return { x: clampCoordinate(point.x, xMin, xMax), y: clampCoordinate(point.y, yMin, yMax) };
}
/** Deterministic straight-arrow reveal, not a reconstruction of the travelled path. */
export function displacementReveal(start: Readonly<Vector2>, end: Readonly<Vector2>, position: number) {
  if (!Number.isFinite(position)) throw new RangeError("Reveal position must be finite.");
  const vector = displacementBetween(start, end);
  const u = clampCoordinate(position, 0, 1);
  const revealed = { x: vector.x * u, y: vector.y * u };
  const endpoint = addVectors(start, revealed);
  finite(endpoint);
  return { start, vector: revealed, end: endpoint };
}
export interface IntroductionState {
  readonly movement: { readonly variation: IntroductionVariationId; readonly point: Readonly<Vector2> };
  readonly translation: { readonly variation: IntroductionVariationId; readonly start: Readonly<Vector2> };
}
export function createIntroductionState(): IntroductionState {
  const first = INTRODUCTION_VARIATIONS[0];
  return { movement: { variation: first.id, point: { ...first.start } }, translation: { variation: first.id, start: { x: -3, y: 1 } } };
}
export type IntroductionAction =
  | { readonly type: "move" | "translate"; readonly point: Readonly<Vector2> }
  | { readonly type: "variation"; readonly activity: "movement" | "translation" };
/** Each experiment owns one position; displacement/endpoints are always derived.
 * Explicit variations reset only that experiment, never the other activity. */
export function introductionReducer(state: IntroductionState, action: IntroductionAction): IntroductionState {
  if (action.type === "variation") {
    const previous = state[action.activity].variation;
    const index = INTRODUCTION_VARIATIONS.findIndex(item => item.id === previous);
    const next = INTRODUCTION_VARIATIONS[(index + 1) % INTRODUCTION_VARIATIONS.length];
    return action.activity === "movement"
      ? { ...state, movement: { variation: next.id, point: { ...next.start } } }
      : { ...state, translation: { variation: next.id, start: constrainTranslationStart({ x: -next.start.x, y: -next.start.y }, displacementBetween(next.start, next.destination)) } };
  }
  if (action.type === "move") return { ...state, movement: { ...state.movement, point: constrainIntroductionPoint(action.point) } };
  const variation = introductionVariation(state.translation.variation);
  const vector = displacementBetween(variation.start, variation.destination);
  return { ...state, translation: { ...state.translation, start: constrainTranslationStart(constrainIntroductionPoint(action.point), vector) } };
}
