import { DISCOVER_DOMAIN } from "../../../lib/activities/discoverDisplacement";

/** Shared presentation, independent of answers and mathematical interaction state.
 * One-unit margin surrounds every submitted endpoint in Group 1. */
export const DISPLACEMENT_PLANE = {
  domain: DISCOVER_DOMAIN,
  coordinates: { originX: 220, originY: 220, scale: 30 },
  size: 440, axisExtension: 10, labelInterval: 2, destination: "B",
} as const;
export const RETURN_DISPLACEMENT_PLANE = { ...DISPLACEMENT_PLANE, destination: "A" } as const;
