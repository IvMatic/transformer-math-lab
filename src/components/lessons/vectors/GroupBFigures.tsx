import { useMemo, type KeyboardEvent, type ReactNode, type SVGProps } from "react";
import katex from "katex";
import { mathToSvg, type CartesianConfig } from "../../../lib/math/coordinates";
import { displacementBetween, displacementReveal } from "../../../lib/math/displacement";
import { componentConstructionScene, type componentsConceptScene, type equivalentDisplacementScene } from "../../../lib/math/componentConstruction";
import { placePointLabels } from "../../../lib/visualization/labelPlacement";
import { COMPONENT_START, COMPONENT_TARGET, DESTINATION_START, DESTINATIONS, REFERENCE_VECTOR, SIGNED_VECTORS, type DestinationId, type SignedId, type GroupBSubmission } from "../../../lib/activities/vectorComponents";
import { displacementPrediction, type DisplacementActivityConfig, type DisplacementPreview } from "../../../lib/activities/displacementActivity";
import { addVectors } from "../../../lib/math/vectors";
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
/** v2.2 prediction domain: fixed before input, with equal axis scales and space
 * around the highest permitted Step 3 result, (2,7). Legacy figures keep their plane. */
export const DISPLACEMENT_ACTIVITY_PLANE = { domain: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 }, coordinates: { originX: 228, originY: 228, scale: 25.5 }, size: 456, axisExtension: 0, labelInterval: 2 } as const;
const ORIGIN = { x: 0, y: 0 };
export const pair = (v: Readonly<Vector2>) => `(${v.x}, ${v.y})`;

export const SIGNED_CANDIDATE_CLASSES = ["group-b-vector-one", "group-b-vector-two", "group-b-vector-three", "group-b-vector-four"] as const;

export function VectorNotation({ vector, colored = false, bold = false }: { vector: Readonly<Vector2>; colored?: boolean; bold?: boolean }) {
  const html = useMemo(() => {
    displacementBetween(ORIGIN, vector);
    const component = (value: number, name: string) => colored ? String.raw`\htmlClass{${name}}{${value > 0 ? "+" : ""}${value}}` : String(value);
    const x = component(vector.x, "group-b-horizontal-value"), y = component(vector.y, "group-b-vertical-value");
    const symbol = bold ? String.raw`\mathbf{v}` : String.raw`\vec v`;
    return katex.renderToString(String.raw`${symbol}=(${x},${y})=\begin{pmatrix}${x}\\${y}\end{pmatrix}`, {
      output: "htmlAndMathml", throwOnError: true, strict: "ignore",
      // Only our two literal classes on finite numeric components are trusted.
      // No user-authored TeX, HTML, styles, links or arbitrary class names enter here.
      trust: context => context.command === "\\htmlClass" && (context.class === "group-b-horizontal-value" || context.class === "group-b-vertical-value"),
    });
  }, [vector.x, vector.y, colored, bold]);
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

type GeometrySubmission = Extract<GroupBSubmission, { start: Readonly<Vector2> }>;
/** The existing component predictor's configurable presentation. Draft geometry
 * never evaluates correctness; only the captured submission moves the blue point. */
export function ConfiguredDisplacementFigure({ configuration, values, submission, position, preview }: {
  configuration: DisplacementActivityConfig; values: readonly [number | null, number | null]; submission: GeometrySubmission | null; position: number;
  preview?: DisplacementPreview;
}) {
  const plane = DISPLACEMENT_ACTIVITY_PLANE, coordinates = plane.coordinates;
  const prediction = submission ?? displacementPrediction(configuration, values);
  if (submission && !submission.positions) throw new RangeError("Configured displacement needs captured endpoint pairs.");
  const positions = prediction?.positions;
  const pairs = positions ?? configuration.pairs;
  const displayedVector = !submission && preview ? preview.vector : prediction?.vector;
  // Two-component retargeting sweeps an area, not just its boundary arrows.
  // Reserve a conservative cover of that sweep for label placement only.
  // Sixteen linear intervals span at most 216.4 SVG units in this domain;
  // the 14-unit envelope covers the half-interval gap plus the 6.25-unit head.
  const previewSweep = !submission && preview && configuration.components.every(c => c.kind === "editable")
    ? Array.from({ length: 17 }, (_, i) => displacementReveal(preview.from, preview.to, i / 16).end) : null;
  const originOccupied = pairs.some(p => (p.start.x === 0 && p.start.y === 0) || (p.target.x === 0 && p.target.y === 0));
  const axes = cartesianPlaneLabelObstacles(coordinates, plane);
  const labelled = pairs.flatMap((p, i) => [
    { id: `${p.id}-start`, center: mathToSvg(p.start, coordinates), radius: 7, text: pairs.length === 1 ? "A" : `A${i + 1}` },
    { id: `${p.id}-target`, center: mathToSvg(p.target, coordinates), radius: 15.5, text: pairs.length === 1 ? "B" : `B${i + 1}` },
  ]);
  if (!originOccupied) labelled.push({ id: "origin", center: mathToSvg(ORIGIN, coordinates), radius: 4, text: "O" });
  // Axis-coincident points have fewer valid label positions. Give them priority
  // without changing the reviewed single-point label ordering.
  const originSvg = mathToSvg(ORIGIN, coordinates);
  const atOrigin = (p: typeof labelled[number]) => p.center.u === originSvg.u && p.center.v === originSvg.v;
  const priority = (p: typeof labelled[number]) => atOrigin(p) ? 1 : p.center.u === originSvg.u || p.center.v === originSvg.v ? 0 : 2;
  const requests = originOccupied ? [...labelled].sort((a, b) => priority(a) - priority(b)) : labelled;
  // A/B plus one digit fit a conservative 32-unit envelope at the existing
  // 18-unit font; single-letter labels retain the reviewed 20-unit envelope.
  const labels = placePointLabels(requests.map(p => ({ ...p, width: p.text.length === 1 ? 20 : 32, ascent: 21, descent: 5 })), {
    bounds: { left: 8, top: 8, right: 448, bottom: 448 }, points: [...axes.points, ...labelled,
      ...(previewSweep ? (positions ?? []).map(p => ({ center: mathToSvg(p.start, coordinates), radius: 14 })) : [])],
    additionalGaps: pairs.length > 1 || previewSweep ? [8, 16, 24, 32] : undefined,
    // Reserve the entire predicted arrow, not a moving frame, for stable labels.
    arrows: [...axes.arrows, ...(positions ?? []).flatMap(p =>
      (previewSweep ?? (!submission && preview ? [preview.from, preview.to] : [prediction!.vector])).map(vector => ({ start: mathToSvg(p.start, coordinates), end: mathToSvg(addVectors(p.start, vector), coordinates), strokeWidth: previewSweep ? 28 : 14, headLength: 17.5, headWidth: 17.5 })))],
  });
  const label = (id: string) => labels.find(l => l.id === id)!.position;
  const description = pairs.map((p, i) => pairs.length === 1 ? `${p.id}: initial ${pair(p.start)}, orange target ${pair(p.target)}`
    : `A${i + 1}: initial ${pair(p.start)}, orange target B${i + 1} ${pair(p.target)}${p.target.x === 0 && p.target.y === 0 ? ", the origin O" : ""}`).join(". ");
  return <svg className="discover-field discover-cartesian-field group-b-field" viewBox="0 0 456 456" preserveAspectRatio="xMidYMid meet" role="img"
    aria-label={`${description}. ${prediction ? `${submission ? "Submitted" : "Preview only"} displacement ${pair(prediction.vector)}.${submission ? ` Resulting endpoints: ${positions!.map(p => pair(p.end)).join(", ")}.` : " Initial points remain stationary until Check."}` : configuration.components.every(c => c.kind === "editable") ? "Complete both components to preview your displacement." : "Choose the missing component to preview a displacement."}`}>
    <CartesianPlane {...plane} showAxisArrowheads />
    {/* Layer every guide/marker before every arrow, so one pair's marker cannot
     * cover another pair's arrowhead. All blue points share this one position. */}
    {positions?.map(p => displayedVector && <ComponentGuides key={p.id} scene={componentConstructionScene(p.start, displayedVector, 1)} coordinates={coordinates} colored />)}
    {pairs.map((p, i) => {
      return <g key={p.id}>
        <PointMarker position={p.start} coordinates={coordinates} color="slate" radius={4} label={labelled[i * 2].text} labelPosition={label(`${p.id}-start`)} />
        <g className="discover-destination"><PointMarker position={p.target} coordinates={coordinates} color="horizontal" radius={14} label={labelled[i * 2 + 1].text} labelPosition={label(`${p.id}-target`)} /></g>
      </g>;
    })}
    {!originOccupied && <PointMarker position={ORIGIN} coordinates={coordinates} color="slate" radius={3} label="O" labelPosition={label("origin")} />}
    {positions?.map(p => displayedVector && <VectorArrow key={p.id} start={p.start} vector={displayedVector} coordinates={coordinates} />)}
    {pairs.map((p, i) => {
      const result = positions?.[i];
      const current = submission && result ? displacementReveal(result.start, result.end, position).end : p.start;
      return <PointMarker key={p.id} position={current} coordinates={coordinates} radius={7} outlined />;
    })}
  </svg>;
}

export function ComponentPredictionFigure({ submission, position, configuration, values = [null, null], preview }: { submission: GeometrySubmission | null; position: number; configuration?: DisplacementActivityConfig; values?: readonly [number | null, number | null]; preview?: DisplacementPreview }) {
  if (configuration) return <ConfiguredDisplacementFigure configuration={configuration} values={values} submission={submission} position={position} preview={preview} />;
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
  const plane = DISPLACEMENT_PLANE, coordinates = plane.coordinates;
  const arrow = displacementReveal(scene.start, addVectors(scene.start, scene.vector), scene.arrowProgress);
  const representatives = scene.showTranslation ? scene.familiar.slice(1).map(p => displacementReveal(p.start, p.end, scene.translationProgress)) : [];
  const special = ["horizontal-only", "vertical-only", "zero-vector", "fractional"].includes(scene.phase);
  const endpoints = [
    { id: scene.phase === "zero-vector" ? "A = B" : "A", position: scene.start, destination: false },
    { id: "B", position: addVectors(scene.start, scene.vector), destination: true },
    ...representatives.flatMap((p, i) => [{ id: `A${i + 2}`, position: p.start, destination: false }, { id: `B${i + 2}`, position: scene.familiar[i + 1].end, destination: true }]),
  ].filter((p, i) => !endpointsCoincide(p.position, scene.start) || i === 0);
  const axes = cartesianPlaneLabelObstacles(coordinates, plane);
  const labels = placePointLabels(endpoints.map(p => ({ id: p.id, center: mathToSvg(p.position, coordinates), radius: p.destination ? 14 : 6, width: Math.max(26, p.id.length * 10), ascent: 18, descent: 5 })), {
    bounds: { left: 10, top: 10, right: 446, bottom: 446 }, additionalGaps: [12, 24, 40],
    points: [...axes.points, ...endpoints.map(p => ({ center: mathToSvg(p.position, coordinates), radius: p.destination ? 14 : 6 }))],
    arrows: [...axes.arrows, ...[{ start: scene.start, end: addVectors(scene.start, scene.vector) }, ...(scene.showTranslation ? scene.familiar.slice(1) : []), ...(scene.showReverse ? [{ start: scene.familiar[0].end, end: scene.familiar[0].start }] : [])].map(a => ({ start: mathToSvg(a.start, coordinates), end: mathToSvg(a.end, coordinates), strokeWidth: 3, headLength: 13, headWidth: 13 }))],
  });
  const description = `Displacement ${pair(scene.vector)} from ${pair(scene.start)}. ${scene.showTranslation ? "The three familiar arrows have identical components (−2, 3)." : ""} ${scene.showReverse ? "Magenta dashed reverse: (2, −3), opposite direction, equal length." : ""} ${scene.phase === "zero-vector" ? "Coincident endpoints: no displacement and no direction." : ""}`;
  const reverseNotation = scene.showReverse ? katex.renderToString(String.raw`\overrightarrow{BA}=(${scene.reverseVector.x},${scene.reverseVector.y})=\begin{pmatrix}${scene.reverseVector.x}\\${scene.reverseVector.y}\end{pmatrix}`, { output: "htmlAndMathml", throwOnError: true }) : null;
  return <>
    <svg className="free-vector-concept-figure discover-cartesian-field group-b-field" viewBox="0 0 456 456" preserveAspectRatio="xMidYMid meet" role="img" aria-label={description}>
      <CartesianPlane {...plane} showAxisArrowheads />
      {scene.showGuides && <ComponentGuides scene={scene.construction} coordinates={coordinates} colored annotated />}
      {endpoints.map(p => <g key={p.id} className={p.destination ? "discover-destination" : "discover-initial"}><PointMarker position={p.position} coordinates={coordinates} color={p.destination ? "horizontal" : "inherit"} radius={p.destination ? 14 : 6} label={p.id} labelPosition={labels.find(l => l.id === p.id)!.position} /></g>)}
      <VectorArrow start={arrow.start} vector={arrow.vector} coordinates={coordinates} />
      {representatives.map((p, i) => <g key={i} className="group-b-translated"><VectorArrow start={p.start} vector={p.vector} coordinates={coordinates} color="slate" /></g>)}
      {scene.showReverse && <g className="concept-reverse"><VectorArrow start={scene.reverse.start} vector={scene.reverse.vector} coordinates={coordinates} color="magenta" /></g>}
      {special && <PointMarker position={arrow.end} coordinates={coordinates} radius={4} outlined />}
    </svg>
    <div className={`group-b-concept-notation${scene.showReverse ? " concept-reverse-notation" : ""}`}>
      {reverseNotation ? <div className="group-b-notation" dangerouslySetInnerHTML={{ __html: reverseNotation }} /> : scene.showNotation && <VectorNotation vector={scene.vector} colored />}
    </div>
  </>;
}

function endpointsCoincide(a: Readonly<Vector2>, b: Readonly<Vector2>) { return a.x === b.x && a.y === b.y; }

/** The concise Explore view of the same family. All three representatives share
 * one supplied scene position; labels reserve final arrows, so they do not drift. */
export function EquivalentDisplacementFigure({ scene, svgProps, children, showComponents = false }: { scene: ReturnType<typeof equivalentDisplacementScene>; svgProps?: SVGProps<SVGSVGElement>; children?: ReactNode; showComponents?: boolean }) {
  const plane = DISPLACEMENT_PLANE, coordinates = plane.coordinates;
  const endpoints = scene.representatives.flatMap((p, i) => [
    { id: `A${i + 1}`, position: p.start, destination: false },
    { id: `B${i + 1}`, position: p.target, destination: true },
  ]);
  const axes = cartesianPlaneLabelObstacles(coordinates, plane);
  const labels = placePointLabels(endpoints.map(p => ({ id: p.id, center: mathToSvg(p.position, coordinates), radius: p.destination ? 14 : 6, width: 26, ascent: 18, descent: 5 })), {
    bounds: { left: 10, top: 10, right: 446, bottom: 446 }, additionalGaps: [12, 24, 40],
    points: [...axes.points, ...endpoints.map(p => ({ center: mathToSvg(p.position, coordinates), radius: p.destination ? 14 : 6 }))],
    arrows: [...axes.arrows, ...scene.representatives.map(p => ({ start: mathToSvg(p.start, coordinates), end: mathToSvg(p.target, coordinates), strokeWidth: 3, headLength: 13, headWidth: 13 }))],
  });
  return <svg className="free-vector-concept-figure discover-cartesian-field group-b-field" viewBox="0 0 456 456" preserveAspectRatio="xMidYMid meet" role="img"
    aria-label={`Three points move simultaneously by ${pair(scene.vector).replaceAll("-", "−")}: ${scene.representatives.map((p, i) => `A${i + 1} ${pair(p.start)} to B${i + 1} ${pair(p.target)}`).join('; ')}. All three blue arrows represent the same free vector.${scene.representatives[2].target.x === 0 && scene.representatives[2].target.y === 0 ? " B3 is the origin." : ""}`} {...svgProps}>
    <CartesianPlane {...plane} showAxisArrowheads />
    {showComponents && <ComponentGuides scene={componentConstructionScene(scene.representatives[0].start, scene.representatives[0].arrow.vector, 1)} coordinates={coordinates} colored />}
    {endpoints.map(p => <g key={p.id} className={p.destination ? "discover-destination" : "discover-initial"}><PointMarker position={p.position} coordinates={coordinates} color={p.destination ? "horizontal" : "inherit"} radius={p.destination ? 14 : 6} label={p.id} labelPosition={labels.find(l => l.id === p.id)!.position} /></g>)}
    {scene.position > 0 && scene.representatives.map((p, i) => <VectorArrow key={i} start={p.arrow.start} vector={p.arrow.vector} coordinates={coordinates} />)}
    {scene.representatives.map((p, i) => <PointMarker key={i} position={p.point} coordinates={coordinates} radius={4} outlined />)}
    {children}
  </svg>;
}
