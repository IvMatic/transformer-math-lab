import { useMemo } from "react";
import katex from "katex";
import { displacementBetween, displacementReveal } from "../../../lib/math/displacement";
import { additionMovementPoint, additionPredictionScene, type VectorAdditionScene } from "../../../lib/math/vectorAdditionScene";
import { vectorAdditionLayout, ADDITION_PLANE } from "../../../lib/visualization/vectorAdditionLayout";
import type { additionDiscoveryFrame } from "../../../lib/animation/vectorAdditionPlayback";
import type { DisplacementPreview } from "../../../lib/activities/displacementActivity";
import type { Vector2 } from "../../../lib/math/vectors";
import CartesianPlane from "../../visualization/CartesianPlane";
import PointMarker from "../../visualization/PointMarker";
import VectorArrow from "../../visualization/VectorArrow";
import { pair } from "./GroupBFigures";
import "./VectorAddition.css";

/** Same pure figure for prediction, construction and order/cancellation comparison.
 * One SVG, unchanged endpoints, identity-based addend colors and merged point labels. */
export default function VectorAdditionFigure({ scene, prediction, submitted = false, position = 0, preview, frame }: {
  scene: VectorAdditionScene; prediction?: Readonly<Vector2>; submitted?: boolean; position?: number;
  preview?: DisplacementPreview; frame?: ReturnType<typeof additionDiscoveryFrame>;
}) {
  const coordinates = ADDITION_PLANE.coordinates, order = frame?.order ?? "uv";
  const segments = order === "uv" ? scene.forward : scene.reversed;
  const result = prediction ? additionPredictionScene(scene, prediction) : null;
  const displayed = preview?.vector ?? prediction;
  // At most 12√2 units between permitted predictions: 32 intervals plus the
  // layout's 18-SVG-unit shaft radius conservatively cover the moving arrowhead.
  const sweep = preview ? Array.from({ length: 33 }, (_, i) => displacementReveal(preview.from, preview.to, i / 32).end) : undefined;
  const layout = vectorAdditionLayout(scene, { order, prediction, resultant: !!frame, sweep });
  const moving = frame?.point ?? (submitted && result ? additionMovementPoint(scene.A, result.end, position) : scene.A);
  const description = `A ${pair(scene.A)}. First addend u ${pair(scene.u)}. Second addend v ${pair(scene.v)}. Target C ${pair(scene.C)}. ${frame ? `Resultant ${pair(scene.resultant)}. The blue point follows the construction.` : result ? `${submitted ? "Submitted" : "Preview only"} displacement ${pair(result.vector)} ends at P ${pair(result.end)}.${submitted ? "" : " The learner point stays at A until Check."}` : "Complete the editable components."}`;
  return <svg className="discover-field discover-cartesian-field group-b-field vector-addition-field" viewBox="0 0 456 456" role="img" aria-label={frame ? `Addition construction in ${order} order. ${description}` : description}
    data-addition-order={order} data-addition-phase={frame?.kind ?? (submitted ? "submission" : "prediction")} data-label-warnings={layout.warnings.length}>
    <CartesianPlane {...ADDITION_PLANE} showAxisArrowheads />
    {layout.points.map(p => {
      const target = p.id.split("/").includes("C"), label = layout.labels.find(l => l.id === p.id)!;
      return <g key={p.id} className={target ? "discover-destination" : undefined}>
        <PointMarker position={p.position} coordinates={coordinates} radius={target ? 14 : p.radius} color={target ? "horizontal" : "slate"} label={p.id} labelPosition={label.position} />
      </g>;
    })}
    <PointMarker position={moving} coordinates={coordinates} radius={7} outlined />
    {segments.map((s, i) => {
      const identity = order === "uv" ? i === 0 ? "u" : "v" : i === 0 ? "v" : "u";
      const progress = frame ? i === 0 ? frame.first : frame.second : 1;
      const label = layout.labels.find(l => l.id === identity);
      return <g key={identity} className={`addition-${identity}`} data-addend={identity}>
        {progress > 0 && <VectorArrow start={s.start} vector={displacementReveal({ x: 0, y: 0 }, s.vector, progress).vector} coordinates={coordinates} color={identity === "u" ? "teal" : "violet"} />}
        {label && progress === 1 && <text className="addition-vector-label" x={label.position.u} y={label.position.v} textAnchor="middle">{identity}</text>}
      </g>;
    })}
    {frame && frame.resultant > 0 && <VectorArrow start={scene.A} vector={displacementReveal({ x: 0, y: 0 }, scene.resultant, frame.resultant).vector} coordinates={coordinates} />}
    {!frame && displayed && <VectorArrow start={scene.A} vector={displayed} coordinates={coordinates} />}
  </svg>;
}

/** Finite computed substitutions only; no lesson-authored TeX or HTML. */
export function AdditionEquation({ scene, cancellation }: { scene: VectorAdditionScene; cancellation?: VectorAdditionScene }) {
  const html = useMemo(() => {
    const column = (v: Readonly<Vector2>) => {
      displacementBetween({ x: 0, y: 0 }, v);
      return String.raw`\begin{pmatrix}${v.x}\\${v.y}\end{pmatrix}`;
    };
    const colored = (name: "addition-u-value" | "addition-v-value", value: string) => String.raw`\htmlClass{${name}}{${value}}`;
    const calculation = `${colored("addition-u-value", column(scene.u))}+${colored("addition-v-value", column(scene.v))}=${column(scene.resultant)}`;
    const equation = cancellation
      ? String.raw`\begin{gathered}${colored("addition-u-value", "\\mathbf u")}+${colored("addition-v-value", "\\mathbf v")}=${colored("addition-v-value", "\\mathbf v")}+${colored("addition-u-value", "\\mathbf u")}=${column(scene.resultant)}\\${colored("addition-u-value", column(cancellation.u))}+${colored("addition-v-value", column(cancellation.v))}=${column(cancellation.resultant)}=\mathbf0\end{gathered}`
      : String.raw`\mathbf r=${calculation}`;
    return katex.renderToString(equation, { output: "htmlAndMathml", throwOnError: true, strict: "ignore",
      trust: context => context.command === "\\htmlClass" && (context.class === "addition-u-value" || context.class === "addition-v-value"),
    });
  }, [scene, cancellation]);
  return <div className="group-b-notation addition-equation" dangerouslySetInnerHTML={{ __html: html }} />;
}
