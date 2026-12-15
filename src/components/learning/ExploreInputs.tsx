import type { ButtonHTMLAttributes } from "react";
import "./ExploreInputs.css";

/** Native controlled controls only. Experiments own selection, validation and state. */
export function ExploreChoiceTile({ selected, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return <button {...props} type="button" aria-pressed={selected} className={`explore-choice-tile ${className}`.trim()} />;
}

/** Lucide reset paths, ISC/MIT: /licenses/lucide.txt. */
export function ExploreResetButton({ onReset, className = "" }: { onReset: () => void; className?: string }) {
  return <button className={`explore-reset-control ${className}`.trim()} type="button" aria-label="Start over" title="Start over" onClick={onReset}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
    </svg><span>Start over</span>
  </button>;
}

/** Presentation for future authored numerical challenges; not a new activity. */
export function ExploreNumberTiles({ values, value, onChange, disabled = false, label }: {
  values: readonly number[]; value: number | null; onChange: (value: number) => void; disabled?: boolean; label: string;
}) {
  if (values.length === 0 || !values.every(Number.isFinite) || new Set(values).size !== values.length ||
    (value !== null && (!Number.isFinite(value) || !values.includes(value)))) throw new RangeError("Number tiles require unique finite choices and a valid selection.");
  return <div className="explore-number-tiles" role="group" aria-label={label}>
    {values.map(n => <ExploreChoiceTile key={n} selected={value === n} disabled={disabled} onClick={() => onChange(n)}>{n}</ExploreChoiceTile>)}
  </div>;
}

/** Pair/column notation uses controlled buttons, not a second vector state or parser.
 * Null is unanswered; zero remains an explicit mathematical value. */
export function ExploreComponentSlots({ values, activeIndex, onActivate, disabled = false, label, fixed = [false, false], format = "column" }: {
  values: readonly [number | null, number | null]; activeIndex: 0 | 1; onActivate: (index: 0 | 1) => void; disabled?: boolean; label: string;
  fixed?: readonly [boolean, boolean]; format?: "pair" | "column";
}) {
  if (values.length !== 2 || !values.every((v, i) => (v === null && !fixed[i]) || (v !== null && Number.isFinite(v))) || (activeIndex !== 0 && activeIndex !== 1)) throw new RangeError("Component slots require finite values or unanswered editable slots.");
  return <span className={`explore-component-slots${format === "pair" ? " explore-component-pair" : ""}`} role="group" aria-label={label}>
    {format === "pair" ? <span className="explore-pair-punctuation" aria-hidden="true">(</span> : <span className="explore-vector-bracket" aria-hidden="true" />}
    <span className="explore-vector-values">{([0, 1] as const).map(index => <span className="explore-component-entry" key={index}>
      {format === "pair" && index === 1 && <span aria-hidden="true">,</span>}
      {fixed[index] ? <span className="explore-fixed-component" role="img" aria-label={`${index === 0 ? "Horizontal" : "Vertical"} component: ${values[index]} (fixed)`}>{values[index]}</span>
        : <ExploreChoiceTile selected={activeIndex === index} disabled={disabled}
          data-unanswered={values[index] === null || undefined} aria-label={`${index === 0 ? "Horizontal" : "Vertical"} component: ${values[index] ?? "unanswered"}`} onClick={() => onActivate(index)}>{values[index] ?? "?"}</ExploreChoiceTile>}
    </span>)}</span>
    {format === "pair" ? <span className="explore-pair-punctuation" aria-hidden="true">)</span> : <span className="explore-vector-bracket" aria-hidden="true" />}
  </span>;
}
