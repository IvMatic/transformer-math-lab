import { useId, useState } from "react";
import ProgressiveHints from "./ProgressiveHints";
import "./DiscoverPrediction.css";

export interface DiscoverPredictionOption {
  /** Stable and unique within this question. */
  readonly id: string;
  readonly text: string;
  readonly feedback: string;
}
/** Serializable educational configuration; contains no interaction state or executable actions. */
export interface DiscoverPredictionProps {
  /** Stable content identity, independent of the unique radio group for each instance. */
  readonly predictionId: string;
  /** Plain text, including Unicode mathematical notation; no HTML injection. */
  readonly question: string;
  readonly options: readonly DiscoverPredictionOption[];
  readonly hint?: string;
  readonly hints?: readonly string[];
  /** Discovery may acknowledge a choice without giving the answer away. */
  readonly feedbackMode?: "immediate" | "investigate";
  /** Optional phase vocabulary; other consumers retain their existing Hint label. */
  readonly hintLabels?: Readonly<{ show: string; hide: string }>;
}

/** An unscored invitation to predict. Native radios own keyboard interaction;
 * only the selected option is state. Feedback is derived, not separately cached.
 * LessonNavigation hides this island rather than remounting it.
 */
export default function DiscoverPrediction({ predictionId, question, options, hint, hints, hintLabels, feedbackMode = "immediate" }: DiscoverPredictionProps) {
  const id = `discover-prediction-${useId().replace(/:/g, "")}`;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  if (!predictionId.trim() || !question.trim() || options.length < 2 || new Set(options.map((option) => option.id)).size !== options.length ||
      options.some((option) => !option.id.trim() || !option.text.trim() || !option.feedback.trim())) {
    throw new Error("DiscoverPrediction requires a stable prediction ID, a question and at least two uniquely identified options with text and feedback.");
  }
  const selected = options.find((option) => option.id === selectedId);

  return <div className="discover-prediction" data-prediction-id={predictionId}>
    <fieldset>
      <legend>{question}</legend>
      <div className="discover-prediction-options">
        {options.map((option) => <label key={option.id}
          className={`discover-prediction-option${selectedId === option.id ? " is-selected" : ""}`}>
          <input type="radio" name={id} value={option.id} checked={selectedId === option.id}
            onChange={() => setSelectedId(option.id)} />
          <span>{option.text}</span>
        </label>)}
      </div>
    </fieldset>
    <div className="discover-prediction-feedback" role="status" aria-live="polite" aria-atomic="true">
      {selected && <p>{feedbackMode === "investigate" ? "Prediction noted. Test it in Investigate; you can change your answer or continue unsure." : selected.feedback}</p>}
    </div>
    {hints ? <ProgressiveHints hints={hints} /> : hint && <details className="discover-prediction-hint">
      <summary>{hintLabels ? <><span className="prediction-hint-show">{hintLabels.show}</span><span className="prediction-hint-hide">{hintLabels.hide}</span></> : "Hint"}</summary>
      <p>{hint}</p>
    </details>}
  </div>;
}
