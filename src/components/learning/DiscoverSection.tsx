import type { ReactNode } from "react";
import "./DiscoverSection.css";

export const DISCOVER_SECTIONS = Object.freeze({
  introduction: Object.freeze({ number: "01", label: "Introduction" }),
  predict: Object.freeze({ number: "02", label: "Predict" }),
  investigate: Object.freeze({ number: "03", label: "Investigate" }),
  understand: Object.freeze({ number: "04", label: "Understand" }),
  "explain-reflect": Object.freeze({ number: "04", label: "Explain and reflect" }),
  "explore-further": Object.freeze({ number: "05", label: "Explore further" }),
});
export type DiscoverSectionKind = keyof typeof DISCOVER_SECTIONS;
export interface DiscoverSectionProps {
  readonly kind: DiscoverSectionKind;
  /** Authored stable identifier, unique within the page. Heading uses `${id}-heading`. */
  readonly id: string;
  readonly children?: ReactNode;
  /** Opt into the existing lesson controller's sequential navigation. */
  readonly step?: boolean;
}

/** Static presentation: no hooks, state, effects or client directive. Astro can
 * server-render it, and the existing experiment island can reuse the same markup.
 * The lesson controller owns step visibility attributes, including before island
 * hydration; suppress only that section element's attribute mismatch warnings.
 * Lesson h1 → phase h2 → section h3 → experiment/question subsection h4.
 */
export default function DiscoverSection({ kind, id, children, step = false }: DiscoverSectionProps) {
  const section = Object.hasOwn(DISCOVER_SECTIONS, kind) ? DISCOVER_SECTIONS[kind] : undefined;
  if (!section || !id.trim() || /\s/.test(id)) throw new Error("DiscoverSection requires a canonical kind and a nonempty section ID without whitespace.");
  return <section suppressHydrationWarning={step} className="discover-section" id={id} data-discover-kind={kind} data-discover-step={step ? kind : undefined} data-step-title={step ? section.label : undefined} aria-labelledby={`${id}-heading`}>
    <h3 id={`${id}-heading`} tabIndex={step ? -1 : undefined}><span className="discover-section-number" aria-hidden="true">{section.number}</span><span>{section.label}</span></h3>
    <div className="discover-section-content">{children}</div>
  </section>;
}
