import { vectorDisplacementActivities, type DisplacementChallenge } from "./vectorDisplacement";
import { displacementBetween } from "../math/displacement";
import { addVectors, clampCoordinate, hasTargetMagnitude, snapToGrid, type Vector2 } from "../math/vectors";

type EndpointChallenge = Extract<DisplacementChallenge, { kind: "endpoints" }>;
const activity = vectorDisplacementActivities.find(item => item.id === "A1");
if (!activity) throw new Error("Discover displacement requires the approved A1 definitions.");
export const DISCOVER_CHALLENGES: readonly EndpointChallenge[] = activity.challenges.map(challenge => {
  if (challenge.kind !== "endpoints") throw new Error("Discover displacement requires endpoint challenges.");
  return challenge;
});

export const DISCOVER_DOMAIN = Object.freeze({ xMin: -6, xMax: 6, yMin: -6, yMax: 6 });
export const DISCOVER_STEP = 0.1;
export const DISCOVER_TOLERANCE = 0.3;
export const DISCOVER_REVEAL_DURATION_MS = 700;
export const DISCOVER_EXPLANATION = "Displacement describes the change from your initial position to your final position.";

export type DiscoverArrowId = "forward" | "reverse" | "origin";
export interface DiscoverArrow {
  readonly id: DiscoverArrowId;
  readonly start: Readonly<Vector2>;
  readonly end: Readonly<Vector2>;
}
const ARROW_ORDERS: readonly (readonly DiscoverArrowId[])[] = [
  ["reverse", "forward", "origin"], ["origin", "reverse", "forward"], ["forward", "origin", "reverse"], ["forward", "reverse", "origin"],
];

export function discoverJourney(challenge: EndpointChallenge) {
  return challenge.reverseJourney ? { start: challenge.end, end: challenge.start } : { start: challenge.start, end: challenge.end };
}

/** Endpoints, not answer keys: the origin alternative represents the same free
 * vector, but does not connect this journey's actual starting/ending positions. */
export function discoverArrowOptions(challengeIndex: number): readonly DiscoverArrow[] {
  const challenge = DISCOVER_CHALLENGES[challengeIndex];
  if (!Number.isInteger(challengeIndex) || !challenge) throw new RangeError("Unknown Discover challenge.");
  const origin = { x: 0, y: 0 };
  const journey = discoverJourney(challenge);
  const options: Record<DiscoverArrowId, DiscoverArrow> = {
    forward: { id: "forward", start: challenge.start, end: challenge.end },
    reverse: { id: "reverse", start: challenge.end, end: challenge.start },
    origin: { id: "origin", start: origin, end: addVectors(origin, displacementBetween(journey.start, journey.end)) },
  };
  return ARROW_ORDERS[challengeIndex].map(id => options[id]);
}

/** Ordered endpoint equality also enforces direction. Matching components alone
 * is insufficient for the question about this particular journey's endpoints. */
export function connectsJourneyEndpoints(challenge: EndpointChallenge, arrow: DiscoverArrow): boolean {
  displacementBetween(arrow.start, arrow.end); // Reuse finite-input/result validation.
  const journey = discoverJourney(challenge);
  return arrow.start.x === journey.start.x && arrow.start.y === journey.start.y &&
    arrow.end.x === journey.end.x && arrow.end.y === journey.end.y;
}

export function constrainDiscoverPosition(point: Readonly<Vector2>): Vector2 {
  if (![point.x, point.y].every(Number.isFinite)) throw new RangeError("Discover positions must be finite.");
  const component = (value: number, min: number, max: number) => Number(snapToGrid(clampCoordinate(value, min, max), DISCOVER_STEP).toFixed(1)) || 0;
  return {
    x: component(point.x, DISCOVER_DOMAIN.xMin, DISCOVER_DOMAIN.xMax),
    y: component(point.y, DISCOVER_DOMAIN.yMin, DISCOVER_DOMAIN.yMax),
  };
}
export function reachedDiscoverDestination(point: Readonly<Vector2>, challenge: EndpointChallenge): boolean {
  const allowance = 8 * Number.EPSILON * Math.max(1, Math.abs(point.x), Math.abs(point.y), Math.abs(challenge.end.x), Math.abs(challenge.end.y));
  return hasTargetMagnitude(displacementBetween(point, challenge.end), 0, DISCOVER_TOLERANCE + allowance);
}

export type DiscoverStage = "move" | "arrived" | "identify" | "revealing" | "review" | "explain" | "concept";
export type DiscoverFeedback = "destination" | "arrived" | "selection" | "reverse" | "origin" | "correct" | null;
export interface DiscoverSubmission {
  readonly id: number;
  readonly arrow: DiscoverArrow;
  /** Determined on Check, presented only after the submitted scene is observable. */
  readonly feedback: "correct" | "reverse" | "origin";
}
export interface DiscoverDisplacementState {
  /** One interactive position; submitted arrow consequences are derived separately. */
  readonly position: Readonly<Vector2>;
  readonly education: Readonly<{
    challengeIndex: number;
    stage: DiscoverStage;
    selectedArrow: DiscoverArrowId | null;
    feedback: DiscoverFeedback;
    /** Retained on retry to give the next submission a fresh identity. */
    submission?: Readonly<DiscoverSubmission>;
  }>;
  readonly run: number;
}
export type DiscoverCommand =
  | { readonly type: "move"; readonly point: Readonly<Vector2> }
  | { readonly type: "translate"; readonly displacement: Readonly<Vector2> }
  | { readonly type: "choose"; readonly arrowId: DiscoverArrowId }
  | { readonly type: "finish-reveal"; readonly submissionId: number }
  | { readonly type: "retry" }
  | { readonly type: "check" | "continue" | "reset" };
export type DiscoverAction = DiscoverCommand & { readonly challengeId: string; readonly run: number; readonly stage: DiscoverStage };

function initializeChallenge(challengeIndex: number, run: number): DiscoverDisplacementState {
  return {
    position: { ...discoverJourney(DISCOVER_CHALLENGES[challengeIndex]).start },
    education: { challengeIndex, stage: DISCOVER_CHALLENGES[challengeIndex].reverseJourney ? "identify" : "move", selectedArrow: null, feedback: null }, run,
  };
}
export function createDiscoverDisplacementState(): DiscoverDisplacementState {
  return initializeChallenge(0, 0);
}

/** Completion belongs to the final successful answer and stays valid while the
 * learner explores its concept explanation; illustration choices are not assessed. */
export function isDiscoverDisplacementComplete(state: DiscoverDisplacementState): boolean {
  return state.education.challengeIndex === DISCOVER_CHALLENGES.length - 1 &&
    (state.education.stage === "explain" || state.education.stage === "concept");
}

/** Four experiences, not frames/attempts; concept exploration adds no fifth assessment. */
export function discoverCompletedExperiences(state: DiscoverDisplacementState): number {
  return state.education.challengeIndex + (state.education.stage === "explain" || state.education.stage === "concept" ? 1 : 0);
}

/** Activity-local educational transitions; no DOM, timing or lesson progression.
 * Challenge/run/stage identities reject late events, including an old Continue
 * retained from the successful destination check within the same challenge. */
export function discoverDisplacementReducer(state: DiscoverDisplacementState, action: DiscoverAction): DiscoverDisplacementState {
  const { challengeIndex, stage } = state.education;
  const challenge = DISCOVER_CHALLENGES[challengeIndex];
  if (action.run !== state.run || action.challengeId !== challenge.id || action.stage !== stage) return state;
  if (action.type === "reset") return initializeChallenge(0, state.run + 1);
  if (action.type === "move" || action.type === "translate") {
    if (stage !== "move") return state;
    const point = action.type === "move" ? action.point : addVectors(state.position, action.displacement);
    return { ...state, position: constrainDiscoverPosition(point), education: { ...state.education, feedback: null } };
  }
  if (action.type === "check" && stage === "move") {
    return reachedDiscoverDestination(state.position, challenge)
      ? { ...state, position: { ...challenge.end }, education: { ...state.education, stage: "arrived", feedback: "arrived" } }
      : { ...state, education: { ...state.education, feedback: "destination" } };
  }
  if (action.type === "choose" && stage === "identify") {
    const arrow = discoverArrowOptions(challengeIndex).find(option => option.id === action.arrowId);
    if (!arrow) return state;
    if (state.education.selectedArrow === arrow.id && state.education.feedback === null) return state;
    return { ...state, education: { ...state.education, selectedArrow: arrow.id, feedback: null } };
  }
  if (action.type === "check" && stage === "identify") {
    const arrow = discoverArrowOptions(challengeIndex).find(option => option.id === state.education.selectedArrow);
    if (!arrow) return { ...state, education: { ...state.education, feedback: "selection" } };
    const correct = connectsJourneyEndpoints(challenge, arrow);
    const snapshot = Object.freeze({ ...arrow, start: Object.freeze({ ...arrow.start }), end: Object.freeze({ ...arrow.end }) });
    const submission: DiscoverSubmission = Object.freeze({
      id: (state.education.submission?.id ?? 0) + 1, arrow: snapshot,
      feedback: correct ? "correct" : arrow.id === "origin" ? "origin" : "reverse",
    });
    return { ...state, education: { ...state.education, stage: "revealing", feedback: null, submission } };
  }
  if (action.type === "finish-reveal" && stage === "revealing") {
    const submission = state.education.submission;
    if (!submission || action.submissionId !== submission.id) return state;
    return { ...state, education: { ...state.education,
      stage: submission.feedback === "correct" ? "explain" : "review", feedback: submission.feedback } };
  }
  if (action.type === "retry" && stage === "review") {
    return { ...state, education: { ...state.education, stage: "identify", feedback: null } };
  }
  if (action.type === "continue" && stage === "arrived") {
    return { ...state, education: { ...state.education, stage: "identify", feedback: null } };
  }
  if (action.type === "continue" && stage === "explain") {
    return isDiscoverDisplacementComplete(state)
      ? { ...state, education: { ...state.education, stage: "concept", feedback: null } }
      : initializeChallenge(challengeIndex + 1, state.run);
  }
  return state;
}

/** Authored feedback stays separate from rendering and mathematical validation. */
export const DISCOVER_FEEDBACK = {
  destination: "Move the blue point closer to B, then check again.",
  arrived: "You reached B, the final position. A marks where you started. Next, identify the arrow joining them.",
  selection: "Select an arrow, then check your answer.",
  reverse: "This arrow points from B to A: the opposite displacement.",
  origin: "This arrow represents the same free vector, but it does not connect this journey’s initial and final positions A and B.",
  correct: `${DISCOVER_EXPLANATION} A → B joins the initial and final positions.`,
} as const;

export function discoverFeedbackMessage(feedback: Exclude<DiscoverFeedback, null>, challenge: EndpointChallenge): string {
  if (challenge.reverseJourney) {
    if (feedback === "correct") return "Returning from B to A reverses the displacement. The arrow now points the opposite way.";
    if (feedback === "reverse") return "This arrow repeats the outward journey A → B. To return, the arrow must start at B.";
    if (feedback === "origin") return "This arrow has the return displacement, but it does not join B to A.";
  }
  return DISCOVER_FEEDBACK[feedback];
}
