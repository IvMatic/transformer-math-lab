import { MOVEMENT_BOUNDS, MOVEMENT_STEP, MOVEMENT_TOLERANCE } from "./movement";
import { DISPLACEMENT_VALUES } from "./displacementActivity";
import { DISCOVER_DOMAIN } from "./discoverDisplacement";

const displacement = Object.freeze({
  domain: Object.freeze({ xMin: -8, xMax: 8, yMin: -8, yMax: 8 }),
  coordinates: Object.freeze({ originX: 228, originY: 228, scale: 25.5 }),
  choices: DISPLACEMENT_VALUES,
  size: 456,
});

/** Validation contracts copied from the approved presentation constants.
 * Regression tests bind them to production. Rendering integration is GE-003.2. */
export const EXPLORE_LESSON_PRESETS = Object.freeze({
  movement: Object.freeze({
    domain: MOVEMENT_BOUNDS,
    increment: MOVEMENT_STEP,
    tolerance: MOVEMENT_TOLERANCE,
    coordinates: Object.freeze({ originX: 48, originY: 384, scale: 60 }),
    size: 456,
  }),
  displacement,
  addition: Object.freeze({ domain: displacement.domain, coordinates: displacement.coordinates, size: displacement.size }),
  discovery: Object.freeze({
    domain: DISCOVER_DOMAIN,
    coordinates: Object.freeze({ originX: 228, originY: 228, scale: 34 }),
    size: 456,
  }),
});
