import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type SVGProps } from "react";
import katex from "katex";
import { useCoordinateDrag } from "../../../hooks/useCoordinateDrag";
import { useExploreReveal } from "../../../hooks/useExploreReveal";
import { mathematicalMovementDuration } from "../../../lib/animation/mathematicalTiming";
import { equivalentDisplacementScene } from "../../../lib/math/componentConstruction";
import { mathToSvg } from "../../../lib/math/coordinates";
import { displacementBetween, displacementReveal } from "../../../lib/math/displacement";
import { positionDisplacementScene } from "../../../lib/math/positionDisplacementScene";
import { clampCoordinate, snapToGrid, type Vector2 } from "../../../lib/math/vectors";
import PositionDisplacementFigure from "./PositionDisplacementFigure";
import { EquivalentDisplacementFigure, VectorNotation } from "./GroupBFigures";
import { DISPLACEMENT_PLANE } from "./displacementPlane";

const START = { x: -2, y: 3 }, END = { x: 1, y: 1 };
const VECTOR = { x: -2, y: 3 };
const ARROW_DELTAS: Readonly<Record<string, readonly [number, number] | undefined>> = {
  ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 0.5], ArrowDown: [0, -0.5],
};
const bounded = (p: Readonly<Vector2>, limit: number) => ({
  x: snapToGrid(clampCoordinate(p.x, -limit, limit), 0.5),
  y: snapToGrid(clampCoordinate(p.y, -limit, limit), 0.5),
});

/** Local interaction adapter for these two figures. Geometry remains in their
 * parents; native pointermove, capture and conversion stay in useCoordinateDrag. */
function useMathFigure(vector: Readonly<Vector2>, onMove: (id: string, point: Readonly<Vector2>) => void) {
  const [run, setRun] = useState(0);
  const duration = mathematicalMovementDuration(vector);
  const reveal = useExploreReveal(run ? String(run) : null, duration || 1, duration === 0);
  const root = useRef<HTMLDivElement | null>(null);
  const selected = useRef<string | null>(null);
  const drag = useCoordinateDrag({ coordinates: DISPLACEMENT_PLANE.coordinates, onChange(point) {
    if (selected.current && reveal.active()) { setRun(0); onMove(selected.current, point); }
  } });
  const setRoot = useCallback((node: HTMLDivElement | null) => { root.current = node; reveal.ref(node); }, [reveal.ref]);
  const { cancel } = drag;
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const interrupt = () => { if (!reveal.active()) { selected.current = null; cancel(); } };
    const observer = new MutationObserver(interrupt);
    for (let ancestor: HTMLElement | null = node; ancestor; ancestor = ancestor.parentElement) observer.observe(ancestor, { attributes: true, attributeFilter: ["hidden", "inert", "open"] });
    node.ownerDocument.addEventListener("visibilitychange", interrupt);
    return () => { observer.disconnect(); node.ownerDocument.removeEventListener("visibilitychange", interrupt); cancel(); };
  }, [cancel, reveal.active]);
  function change(action: () => void) {
    if (!reveal.active()) return;
    cancel(); selected.current = null; setRun(0); action();
  }
  const svgProps: SVGProps<SVGSVGElement> = { ref: drag.svgRef, ...drag.handlers, role: "group",
    onPointerDown(event) {
      const handle = (event.target as Element).closest?.("[data-math-point]");
      if (!handle || !reveal.active()) return;
      selected.current = handle.getAttribute("data-math-point");
      drag.handlers.onPointerDown(event);
    },
  };
  function handle(id: string, point: Readonly<Vector2>, label: string) {
    const p = mathToSvg(point, DISPLACEMENT_PLANE.coordinates);
    return <circle key={id} className="math-point-handle" cx={p.u} cy={p.v} r={30} tabIndex={0} role="button" data-math-point={id}
      aria-label={`${label} (${point.x}, ${point.y}). Use arrow keys to move by half a unit.`}
      onKeyDown={(event: KeyboardEvent<SVGCircleElement>) => {
        const delta = ARROW_DELTAS[event.key];
        if (!delta || event.altKey || event.ctrlKey || event.metaKey || !reveal.active()) return;
        event.preventDefault();
        change(() => onMove(id, { x: point.x + delta[0], y: point.y + delta[1] }));
      }} />;
  }
  return { ref: setRoot, svgProps, handle, change, position: run && reveal.status === "playing" ? reveal.position : 1,
    replay: () => { if (reveal.active()) { cancel(); selected.current = null; setRun(n => n + 1); } } };
}

export function PositionMathFigure() {
  const [points, setPoints] = useState({ start: START, end: END });
  const vector = displacementBetween(points.start, points.end);
  const interaction = useMathFigure(vector, (id, point) => setPoints(p => ({ ...p, [id]: bounded(point, 5) })));
  const scene = positionDisplacementScene(points.start, points.end, 1);
  const arrow = displacementReveal(points.start, points.end, interaction.position);
  const difference = (end: number, start: number) => `${end}-${start < 0 ? `(${start})` : start}`;
  const calculation = katex.renderToString(String.raw`\overrightarrow{AB}=(${difference(points.end.x, points.start.x)},\;${difference(points.end.y, points.start.y)})=(${vector.x},${vector.y})`, { output: "htmlAndMathml", displayMode: true, throwOnError: true });
  return <div ref={interaction.ref} className="math-interactive-figure">
    <figure>
      <PositionDisplacementFigure scene={{ ...scene, arrow, point: arrow.end, showNotation: false }} svgProps={interaction.svgProps}>
        {interaction.handle("start", points.start, "Initial position A")}
        {interaction.handle("end", points.end, "Final position B")}
      </PositionDisplacementFigure>
      <div className="math-equation position-forward-notation" aria-live="polite" aria-atomic="true" dangerouslySetInnerHTML={{ __html: calculation }} />
      <figcaption>Drag A or B, or focus a point and use the arrow keys.</figcaption>
    </figure>
    <div className="math-figure-actions">
      <button type="button" onClick={interaction.replay}>Replay displacement</button>
      <button type="button" onClick={() => interaction.change(() => setPoints({ start: points.end, end: points.start }))}>Swap A and B</button>
      <button type="button" aria-label="Reset displacement visualization" onClick={() => interaction.change(() => setPoints({ start: START, end: END }))}>Reset</button>
    </div>
  </div>;
}

export function EquivalentMathFigure() {
  const [vector, setVector] = useState(VECTOR);
  const [copyStart, setCopyStart] = useState({ x: 2, y: -3 });
  const starts = [{ x: -3, y: 1 }, { x: 0, y: 2 }, copyStart] as const;
  const interaction = useMathFigure(vector, (id, point) => {
    if (id === "tip") setVector(bounded(displacementBetween(starts[0], point), 3));
    else setCopyStart(bounded(point, 3));
  });
  const scene = equivalentDisplacementScene(interaction.position, { vector, starts });
  return <div ref={interaction.ref} className="math-interactive-figure">
    <figure>
      <EquivalentDisplacementFigure scene={scene} svgProps={interaction.svgProps} showComponents>
        {interaction.handle("tip", scene.representatives[0].target, "Endpoint B1; changes all three vectors")}
        {interaction.handle("copy", copyStart, "Starting point A3; translates the third representative")}
      </EquivalentDisplacementFigure>
      <VectorNotation vector={vector} colored bold />
      <figcaption>Drag B1 to change the vector. Drag A3 to translate its arrow. Focus either point to use the arrow keys.</figcaption>
    </figure>
    <div className="math-figure-actions">
      <button type="button" onClick={interaction.replay}>Replay together</button>
      <button type="button" aria-label="Reset equivalent vectors visualization" onClick={() => interaction.change(() => { setVector(VECTOR); setCopyStart({ x: 2, y: -3 }); })}>Reset</button>
    </div>
    {vector.x === 0 && vector.y === 0 && <p className="math-live-result" aria-live="polite">No displacement: each endpoint coincides with its starting point.</p>}
  </div>;
}
