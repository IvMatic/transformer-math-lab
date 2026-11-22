
import { useId, useState } from "react";

import type {
  MultipleChoiceExercise as ExerciseData,
} from "../../exercises/types";

import {
  checkMultipleChoiceAnswer,
} from "../../lib/exercises/checkMultipleChoiceAnswer";

import "./MultipleChoiceExercise.css";

interface Props {
  exercise: ExerciseData;
}

export default function MultipleChoiceExercise({
  exercise,
}: Props) {
  const groupId = useId();

  const [selectedId, setSelectedId] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const result = submitted
    ? checkMultipleChoiceAnswer(selectedId, exercise)
    : null;

  function reset() {
    setSelectedId("");
    setSubmitted(false);
  }

  return (
    <section className="mc-exercise">
      <p className="mc-label">
        Conceptual Checkpoint
      </p>

      <h3>{exercise.title}</h3>

      <fieldset>
        <legend>{exercise.question}</legend>

        <div className="mc-options">
          {exercise.options.map((option, index) => {
            const selected = selectedId === option.id;

            return (
              <label
                key={option.id}
                className={[
                  "mc-option",
                  selected ? "mc-selected" : "",
                ].join(" ")}
              >
                <input
                  type="radio"
                  name={groupId}
                  value={option.id}
                  checked={selected}
                  onChange={() => {
                    setSelectedId(option.id);
                    setSubmitted(false);
                  }}
                />

                <span
                  className="mc-letter"
                  aria-hidden="true"
                >
                  {String.fromCharCode(65 + index)}
                </span>

                <span>{option.text}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {result && (
        <div
          role="status"
          className={
            result.correct
              ? "mc-feedback mc-correct"
              : "mc-feedback mc-incorrect"
          }
        >
          <strong>
            {result.correct
              ? "Correct!"
              : "Think about it again."}
          </strong>

          <p>{result.feedback}</p>
        </div>
      )}

      <button
        type="button"
        className="mc-check"
        disabled={!selectedId || submitted}
        onClick={() => setSubmitted(true)}
      >
        Check Answer
      </button>

      {submitted && (
        <button
          type="button"
          className="mc-reset"
          onClick={reset}
        >
          Try Again
        </button>
      )}
    </section>
  );
}
