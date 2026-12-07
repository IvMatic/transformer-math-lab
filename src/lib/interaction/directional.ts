import type { Vector2 } from "../math/vectors";

export type Direction = "up" | "left" | "down" | "right";

export function directionForKey(key: string): Direction | null {
  switch (key) {
    case "ArrowUp": return "up";
    case "ArrowLeft": return "left";
    case "ArrowDown": return "down";
    case "ArrowRight": return "right";
    default: return null;
  }
}

/** Interaction intent in mathematical coordinates, never SVG/client pixels.
 * The owner applies its own bounds and snapping. No position is stored here. */
export function directionalDisplacement(direction: Direction, step: number): Vector2 {
  if (!Number.isFinite(step) || step <= 0) throw new RangeError("Directional step must be positive and finite.");
  switch (direction) {
    case "up": return { x: 0, y: step };
    case "left": return { x: -step, y: 0 };
    case "down": return { x: 0, y: -step };
    case "right": return { x: step, y: 0 };
    default: throw new RangeError("Unknown movement direction.");
  }
}
