import { useMemo, type KeyboardEvent } from "react";
import katex from "katex";
import { mathToSvg, type CartesianConfig } from "../../../lib/math/coordinates";
import { displacementBetween, displacementReveal } from "../../../lib/math/displacement";
import { componentConstructionScene, type componentsConceptScene } from "../../../lib/math/componentConstruction";
import { placePointLabels } from "../../../lib/visualization/labelPlacement";
import { COMPONENT_START, COMPONENT_TARGET, DESTINATION_START, DESTINATIONS, REFERENCE_VECTOR, SIGNED_VECTORS, type DestinationId, type SignedId, type GroupBSubmission } from "../../../lib/activities/vectorComponents";
import type { Vector2 } from "../../../lib/math/vectors";
import CartesianPlane from "../../visualization/CartesianPlane";
import PointMarker from "../../visualization/PointMarker";
import VectorArrow from "../../visualization/VectorArrow";
import { DISPLACEMENT_PLANE } from "./displacementPlane";
import { cartesianPlaneLabelObstacles, displacementLabelPlacement } from "./displacementLabelPlacement";
import "./GroupBActivities.css";

// Fixed before any input. Every permitted A+(dx,dy) is in [-5,7]², with a
// one-unit mathematical margin. Square domain and one uniform scale throughout.
export const COMPONENT_PLANE = { domain: { xMin: -6, xMax: 8, yMin: -6, yMax: 8 }, coordinates: { originX: 200, originY: 256, scale: 28 }, size: 456, axisExtension: 0, labelInterval: 2 } as const;
const ORIGIN = { x: 0, y: 0 };
export const pair = (v: Readonly<Vector2>) => `(${v.x}, ${v.y})`;

export const SIGNED_CANDIDATE_CLASSES = ["group-b-vector-one", "group-b-vector-two", "group-b-vector-three", "group-b-vector-four"] as const;

export function VectorNotation({ vector, colored = false }: { vector: Readonly<Vector2>; colored?: boolean }) {
  const html = useMemo(() => {
    displacementBetween(ORIGIN, vector);
    const component = (value: number, name: string) => colored ? String.raw`\htmlClass{${name}}{${value > 0 ? "+" : ""}${value}}` : String(value);
    const x = component(vector.x, "group-b-horizontal-value"), y = component(vector.y, "group-b-vertical-value");
    return katex.renderToString(String.raw`\vec v=(${x},${y})=\begin{pmatrix}${x}\\${y}\end{pmatrix}`, {
      output: "htmlAndMathml", throwOnError: true, strict: "ignore",
      // Only our two literal classes on finite numeric components are trusted.
      // No user-authored TeX, HTML, styles, links or arbitrary class names enter here.
      trust: context => context.command === "\\htmlClass" && (context.class === "group-b-horizontal-value" || context.class === "group-b-vertical-value"),
    });
  }, [vector.x, vector.y, colored]);
  return <div className="group-b-notation" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Coordinate differences only; no arrowheads suggesting a travelled path. */
export function ComponentGuides({ scene, coordinates, colored = false, annotated = false }: { scene: ReturnType<typeof componentConstructionScene>; coordinates: CartesianConfig; colored?: boolean; annotated?: boolean }) {
  const segments = [scene.horizontal, scene.vertical];
  const planeObstacles = annotated ? cartesianPlaneLabelObstacles(coordinates, DISPLACEMENT_PLANE) : null;
  const labels = annotated ? placePointLabels(segments.flatMap((segment, i) => {
    const from = mathToSvg(segment.start, coordinates), to = mathToSvg(segment.end, coordinates);
    return segment.progress === 1 && (from.u !== to.u || from.v !== to.v) ? [{ id: String(i), center: { u: (from.u + to.u) / 2, v: (from.v + to.v) / 2 }, radius: 2, width: 30, ascent: 19, descent: 5 }] : [];
  }), {
    bounds: { left: 8, top: 8, right: 448, bottom: 448 },
    points: [...planeObstacles!.points, { center: mathToSvg(ORIGIN, coordinates), radius: 5 }],
    arrows: [...planeObstacles!.arrows,
      { start: mathToSvg(scene.resultant.start, coordinates), end: mathToSvg(scene.point, coordinates), strokeWidth: 3.5, headLength: 17.5, headWidth: 17.5 },
      ...segments.map(s => ({ start: mathToSvg(s.start, coordinates), end: mathToSvg(s.end, coordinates), strokeWidth: 3, headLength: 0, headWidth: 0 }))],
  }) : [];
  return <g className={`group-b-guides${colored ? " group-b-colored-guides" : ""}`}>{segments.map((segment, i) => {
    const a = mathToSvg(segment.start, coordinates), b = mathToSvg(segment.end, coordinates);
    return segment.progress > 0 && (a.u !== b.u || a.v !== b.v) ? <line key={i} className={i === 0 ? "group-b-horizontal-guide" : "group-b-vertical-guide"} x1={a.u} y1={a.v} x2={b.u} y2={b.v} /> : null;
  })}{labels.map(label => {
    const segment = segments[Number(label.id)], vector = displacementBetween(segment.start, segment.end), value = label.id === "0" ? vector.x : vector.y;
    const text = value > 0 ? `+${value}` : String(value).replace("-", "−");
    return <text key={label.id} className={label.id === "0" ? "group-b-horizontal-value" : "group-b-vertical-value"} x={label.position.u} y={label.position.v} textAnchor="middle">{text}</text>;
  })}</g>;
}

export function ComponentPredictionFigure({ submission, position }: { submission: Extract<GroupBSubmission, { start: Readonly<Vector2> }> | null; position: number }) {
  const plane = COMPONENT_PLANE, coordinates = plane.coordinates;
  const scene = submission ? componentConstructionScene(submission.start, submission.vector, position) : null;
  const labels = displacementLabelPlacement(COMPONENT_START, COMPONENT_TARGET, coordinates, scene?.point, true,
    submission ? { start: submission.start, end: submission.end } : undefined, plane, [{ start: COMPONENT_START, end: COMPONENT_TARGET }]);
  return <svg className="discover-field discover-cartesian-field group-b-field" viewBox="0 0 456 456" preserveAspectRatio="xMidYMid meet" role="img" aria-label="A at (1, 1), destination B at (5, 4). Orange dashed reference: A to B. After Check, teal horizontal and violet vertical guides show your submitted changes, with a blue displacement arrow.">
    <CartesianPlane {...plane} showAxisArrowheads />
    <g className="discover-initial"><PointMarker position={COMPONENT_START} coordinates={coordinates} color="inherit" radius={7} label="A" labelPosition={labels.A} /></g>
    <g className="discover-destination"><PointMarker position={COMPONENT_TARGET} coordinates={coordinates} color="horizontal" radius={14} label="B" labelPosition={labels.B} /></g>
    <g className="discover-initial"><PointMarker position={ORIGIN} coordinates={coordinates} color="inherit" label="O" labelPosition={labels.O} /></g>
    <g className="discover-reference"><VectorArrow start={COMPONENT_START} vector={displacementBetween(COMPONENT_START, COMPONENT_TARGET)} coordinates={coordinates} color="horizontal" /></g>
    {scene && <>
      <ComponentGuides scene={scene} coordinates={coordinates} colored />
      {scene.resultant.progress > 0 && <VectorArrow start={scene.resultant.start} vector={displacementBetween(scene.resultant.start, scene.resultant.end)} coordinates={coordinates} />}
      <PointMarker position={scene.point} coordinates={coordinates} radius={6} outlined />
    </>}
  </svg>;
}

function activate(event: KeyboardEvent<SVGGElement>, locked: boolean, action: () => void) {
  if (!locked && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); action(); }
}
export function SignedVectorsFigure({ selected, locked, onSelect, position, submitted }: { selected: readonly SignedId[]; locked: boolean; onSelect: (id: SignedId) => void; position: number; submitted: boolean }) {
  const coordinates = DISPLACEMENT_PLANE.coordinates;
  const planeObstacles = cartesianPlaneLabelObstacles(coordinates, DISPLACEMENT_PLANE);
  const labels = placePointLabels(SIGNED_VECTORS.map(option => ({ id: option.id, center: mathToSvg(option.vector, coordinates), radius: 8, width: 26, ascent: 18, descent: 5 })), {
    bounds: { left: 8, top: 8, right: 448, bottom: 448 }, points: [...planeObstacles.points, ...SIGNED_VECTORS.map(o => ({ center: mathToSvg(o.vector, coordinates), radius: 10 }))],
    arrows: [...planeObstacles.arrows, ...SIGNED_VECTORS.map(o => ({ start: mathToSvg(ORIGIN, coordinates), end: mathToSvg(o.vector, coordinates), strokeWidth: 5.5, headLength: 27.5, headWidth: 27.5 }))],
  });
  return <svg className="discover-field discover-cartesian-field group-b-field" viewBox="0 0 456 456" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Select all arrows pointing left with no vertical change. Numbered arrows match the controls below.">
    <CartesianPlane {...DISPLACEMENT_PLANE} showAxisArrowheads />
    {SIGNED_VECTORS.map((option, i) => <g key={option.id} className={`group-b-candidate-arrow ${SIGNED_CANDIDATE_CLASSES[i]}${selected.includes(option.id) ? " group-b-selected-arrow" : ""}`}
      onClick={() => { if (!locked) onSelect(option.id); }}>
      <VectorArrow start={ORIGIN} vector={displacementReveal(ORIGIN, option.vector, submitted && selected.includes(option.id) ? position : 1).vector} coordinates={coordinates} color="inherit" />
    </g>)}
    {SIGNED_VECTORS.map((option, i) => {
      const label = labels[i];
      return <g key={option.id} role="button" tabIndex={locked ? -1 : 0} aria-disabled={locked} aria-pressed={selected.includes(option.id)} aria-label={`Vector ${i + 1}: ${pair(option.vector)}`} className={`group-b-pick ${SIGNED_CANDIDATE_CLASSES[i]}`}
        onClick={() => { if (!locked) onSelect(option.id); }} onKeyDown={e => activate(e, locked, () => onSelect(option.id))}>
        {/* Endpoint-centered hit circles crossed the longer collinear arrow.
          * Hit the visible arrow itself or its collision-free numbered label;
          * the equivalent native answer tiles retain full touch targets. */}
        <rect className="group-b-hit" x={label.box.left - 2} y={label.box.top - 2} width={label.box.right - label.box.left + 4} height={label.box.bottom - label.box.top + 4} />
        <text className={`group-b-point-label group-b-candidate-label${selected.includes(option.id) ? " is-selected" : ""}`} x={labels[i].position.u} y={labels[i].position.v} textAnchor="middle">{i + 1}</text>
      </g>;
    })}
    <g className="discover-initial"><PointMarker position={ORIGIN} coordinates={coordinates} color="inherit" radius={4} /></g>
  </svg>;
}

/** Reserve the plane's axis text/arrowheads and the whole submitted arrow, never
 * a partial frame. Labels therefore stay stable throughout the reveal. */
export function destinationLabelPlacements(submission: Extract<GroupBSubmission, { start: Readonly<Vector2> }> | null) {
  const coordinates = DISPLACEMENT_PLANE.coordinates;
  const planeObstacles = cartesianPlaneLabelObstacles(coordinates, DISPLACEMENT_PLANE);
  const points = [{ id: "A", position: DESTINATION_START }, ...DESTINATIONS.map((d, i) => ({ id: String(i + 1), position: d.point }))];
  return placePointLabels(points.map(p => ({ id: p.id, center: mathToSvg(p.position, coordinates), radius: 14, width: 20, ascent: 20, descent: 5 })), {
    bounds: { left: 8, top: 8, right: 448, bottom: 448 }, points: [...planeObstacles.points, { center: mathToSvg(ORIGIN, coordinates), radius: 6 }, ...points.map(p => ({ center: mathToSvg(p.position, coordinates), radius: 16 }))],
    arrows: [...planeObstacles.arrows, { start: mathToSvg(ORIGIN, coordinates), end: mathToSvg(REFERENCE_VECTOR, coordinates), strokeWidth: 2, headLength: 10, headWidth: 10 },
      ...(submission ? [{ start: mathToSvg(submission.start, coordinates), end: mathToSvg(submission.end, coordinates), strokeWidth: 3.5, headLength: 17.5, headWidth: 17.5 }] : [])],
  });
}
export function DestinationFigure({ selected, locked, onSelect, submission, position, evaluated = false }: { selected: DestinationId | null; locked: boolean; onSelect: (id: DestinationId) => void; submission: Extract<GroupBSubmission, { start: Readonly<Vector2> }> | null; position: number; evaluated?: boolean }) {
  const coordinates = DISPLACEMENT_PLANE.coordinates;
  const labels = destinationLabelPlacements(submission);
  const reveal = submission ? displacementReveal(submission.start, submission.end, position) : null;
  return <svg className="discover-field discover-cartesian-field group-b-field" viewBox="0 0 456 456" preserveAspectRatio="xMidYMid meet" role="group" aria-label="A at (−3, 3). Select a numbered destination. Orange dashed arrow: required reference (3, −2). Blue arrow: submitted displacement after Check. Green marks a verified correct result.">
    <CartesianPlane {...DISPLACEMENT_PLANE} showAxisArrowheads />
    <g className="discover-reference"><VectorArrow start={ORIGIN} vector={REFERENCE_VECTOR} coordinates={coordinates} color="horizontal" /></g>
    <g className="discover-initial"><PointMarker position={ORIGIN} coordinates={coordinates} color="inherit" radius={4} /></g>
    <g className="discover-initial"><PointMarker position={DESTINATION_START} coordinates={coordinates} color="inherit" radius={7} label="A" labelPosition={labels[0].position} /></g>
    {DESTINATIONS.map((option, i) => {
      const p = mathToSvg(option.point, coordinates);
      const verified = evaluated && submission?.correct === true && selected === option.id;
      return <g key={option.id} className={`group-b-pick${selected === option.id ? " is-selected" : ""}${verified ? " is-verified" : ""}`} role="button" tabIndex={locked ? -1 : 0} aria-disabled={locked} aria-pressed={selected === option.id} aria-label={`Destination ${i + 1}: ${pair(option.point)}${verified ? ", verified correct" : ""}`}
        onClick={() => { if (!locked) onSelect(option.id); }} onKeyDown={e => activate(e, locked, () => onSelect(option.id))}>
        <circle className="group-b-hit" cx={p.u} cy={p.v} r={28} />
        <g className="discover-destination"><PointMarker position={option.point} coordinates={coordinates} color="horizontal" radius={11} label={String(i + 1)} labelPosition={labels[i + 1].position} /></g>
      </g>;
    })}
    {reveal && <VectorArrow start={reveal.start} vector={reveal.vector} coordinates={coordinates} />}
  </svg>;
}

/** No playback, learner answer or lesson progress: reusable in the future Math page. */
export function ComponentsConceptFigure({ scene }: { scene: ReturnType<typeof componentsConceptScene> }) {
  const coordinates = DISPLACEMENT_PLANE.coordinates;
  const guides = scene.construction;
  const arrow = displacementReveal(ORIGIN, scene.vector, scene.arrowProgress);
  return <>
    <svg className="free-vector-concept-figure discover-cartesian-field group-b-field" viewBox="0 0 456 456" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Current vector ${pair(scene.vector)}. Equal translated arrows have the same components. A zero component means no change on that axis; the zero vector has no displacement or direction.`}>
      <CartesianPlane {...DISPLACEMENT_PLANE} showAxisArrowheads />
      {scene.showGuides && <ComponentGuides scene={guides} coordinates={coordinates} colored annotated={scene.phase !== "translation"} />}
      <VectorArrow start={ORIGIN} vector={arrow.vector} coordinates={coordinates} />
      {scene.showTranslation && <g className="group-b-translated"><VectorArrow start={scene.translatedStart} vector={scene.vector} coordinates={coordinates} color="slate" /><PointMarker position={scene.translatedStart} coordinates={coordinates} color="slate" radius={5} /></g>}
      {(scene.vector.x !== 0 || scene.vector.y !== 0) && <g className="discover-initial"><PointMarker position={ORIGIN} coordinates={coordinates} color="inherit" radius={4} /></g>}
    </svg>
    <div className="group-b-concept-notation">{scene.showNotation && <VectorNotation vector={scene.vector} colored />}</div>
  </>;
}
