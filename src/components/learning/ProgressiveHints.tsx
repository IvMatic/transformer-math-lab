import { useState } from "react";
import "./ProgressiveHints.css";

export interface ProgressiveHintsProps { readonly hints: readonly string[] }
/** On-demand guidance only: one hint is visible at a time, without penalties. */
export default function ProgressiveHints({ hints }: ProgressiveHintsProps) {
  const [index, setIndex] = useState(-1);
  if (!hints.length || hints.some((hint) => !hint.trim())) throw new Error("ProgressiveHints requires nonempty authored hints.");
  return <div className="progressive-hints">
    <button type="button" aria-expanded={index >= 0} onClick={() => setIndex((before) => before >= hints.length - 1 ? -1 : before + 1)}>
      {index < 0 ? "Show hint" : index < hints.length - 1 ? "Show next hint" : "Hide hint"}
    </button>
    <div role="status" aria-live="polite" aria-atomic="true">
      {index >= 0 && <p>Hint {index + 1} of {hints.length}: {hints[index]}</p>}
    </div>
  </div>;
}
