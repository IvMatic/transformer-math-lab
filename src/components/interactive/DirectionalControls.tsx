import { directionalDisplacement, type Direction } from "../../lib/interaction/directional";
import type { Vector2 } from "../../lib/math/vectors";
import "./DirectionalControls.css";

export interface DirectionalControlsProps {
  onMove: (displacement: Readonly<Vector2>) => void;
  /** Mathematical units per activation. The experiment owns quantization/bounds. */
  step?: number;
  label?: string;
  descriptionId?: string;
}

const DIRECTIONS: readonly [Direction, string][] = [["up", "↑"], ["left", "←"], ["down", "↓"], ["right", "→"]];

/** Stateless native buttons. Touch, mouse and Enter/Space share the same action. */
export default function DirectionalControls({ onMove, step = 1, label = "Directional movement", descriptionId }: DirectionalControlsProps) {
  directionalDisplacement("up", step); // Validate configuration before interaction/SSR.
  return <div className="directional-controls" data-directional-controls="" role="group" aria-label={label} aria-describedby={descriptionId}>
    {DIRECTIONS.map(([direction, symbol]) => <button key={direction} type="button"
      data-direction={direction} aria-label={`Move ${direction}`}
      onClick={() => onMove(directionalDisplacement(direction, step))}>
      <span aria-hidden="true">{symbol}</span>
    </button>)}
  </div>;
}
