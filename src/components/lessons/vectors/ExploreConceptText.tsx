import { Fragment, type ReactNode } from "react";
import { displacementChangeWords } from "../../../lib/activities/exploreLessonTemplates";
import type { Vector2 } from "../../../lib/math/vectors";

/** Trusted template emphasis only; lesson data cannot provide HTML or classes. */
export default function ExploreConceptText({ text, vector, family }: { text: string; vector: Readonly<Vector2>; family: "position" | "equivalent" }) {
  const { horizontal, vertical } = displacementChangeWords(vector);
  const terms: Record<string, (value: string) => ReactNode> = family === "position" ? {
    "displacement vector": value => <strong>{value}</strong>,
    [horizontal]: value => <span className="group-b-horizontal-value">{value}</span>,
    [vertical]: value => <span className="group-b-vertical-value">{value}</span>,
    "horizontal change": value => <span className="group-b-horizontal-value">{value}</span>,
    "vertical change": value => <span className="group-b-vertical-value">{value}</span>,
  } : {
    [`${horizontal} and ${vertical}`]: value => <strong>{value}</strong>,
    "same free vector": value => <strong>{value}</strong>,
    "same zero vector": value => <strong>{value}</strong>,
  };
  const pattern = new RegExp(`(${Object.keys(terms).sort((a, b) => b.length - a.length).join("|")})`, "g");
  return <>{text.split(pattern).map((part, i) => <Fragment key={i}>{Object.hasOwn(terms, part) ? terms[part](part) : part}</Fragment>)}</>;
}
