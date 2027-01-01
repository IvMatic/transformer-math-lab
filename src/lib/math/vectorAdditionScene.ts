import { addVectors, type Vector2 } from "./vectors";
import { displacementBetween, displacementReveal } from "./displacement";

type Point = Readonly<Vector2>;
export interface AdditionSceneInput { readonly start: Point; readonly addends: readonly [Point, Point] }
export interface AdditionArrow { readonly start: Point; readonly end: Point; readonly vector: Point }
export interface VectorAdditionScene {
  readonly A: Point; readonly B: Point; readonly C: Point;
  readonly reversedIntermediate: Point;
  readonly u: Point; readonly v: Point; readonly resultant: Point;
  readonly forward: readonly [AdditionArrow, AdditionArrow];
  readonly reversed: readonly [AdditionArrow, AdditionArrow];
}
function finiteCopy(point: Point): Point {
  displacementBetween({ x: 0, y: 0 }, point);
  return Object.freeze({ ...point });
}
function endpoint(start: Point, vector: Point): Point { return finiteCopy(addVectors(start, vector)); }
function arrow(start: Point, end: Point, vector: Point): AdditionArrow { return Object.freeze({ start, end, vector }); }

/** Pure geometry, independent of content limits, SVG, playback and correctness.
 * Copies prevent later input mutation; every derived position is finite-checked. */
export function vectorAdditionScene(input: AdditionSceneInput): VectorAdditionScene {
  const A = finiteCopy(input.start), u = finiteCopy(input.addends[0]), v = finiteCopy(input.addends[1]);
  const B = endpoint(A, u), C = endpoint(B, v), resultant = endpoint(u, v);
  const reversedIntermediate = endpoint(A, v);
  // Validate both construction orders even when only one is currently displayed.
  endpoint(reversedIntermediate, u);
  return Object.freeze({ A, B, C, reversedIntermediate, u, v, resultant,
    forward: Object.freeze([arrow(A, B, u), arrow(B, C, v)] as const),
    reversed: Object.freeze([arrow(A, reversedIntermediate, v), arrow(reversedIntermediate, endpoint(reversedIntermediate, u), u)] as const),
  });
}
export function additionPredictionScene(scene: VectorAdditionScene, vector: Point) {
  const submitted = finiteCopy(vector), end = endpoint(scene.A, submitted);
  return Object.freeze({ vector: submitted, end, start: scene.A });
}
export function additionMovementPoint(start: Point, end: Point, progress: number): Point {
  const reveal = displacementReveal(start, end, progress);
  return progress >= 1 ? end : progress <= 0 ? start : reveal.end;
}
