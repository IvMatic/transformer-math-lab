
import { useState } from "react";
import katex from "katex";

import type {
  FillInBlankExercise as ExerciseData,
} from "../../exercises/types";

import {
  checkEquationBlank,
} from "../../lib/exercises/checkEquationBlank";

import "./FillInBlankExercise.css";

interface Props {
  exercise: ExerciseData;
}

export default function FillInBlankExercise({
  exercise,
}: Props) {
  const [answers, setAnswers] = useState<
    Record<string, string>
  >({});

  const [submitted, setSubmitted] = useState(false);

  const allFilled = exercise.blanks.every(
    (blank) => (answers[blank.id] ?? "").trim() !== ""
  );

  const allCorrect = exercise.blanks.every(
    (blank) =>
      checkEquationBlank(
        answers[blank.id] ?? "",
        blank
      )
  );

  function updateAnswer(id: string, value: string) {
    setAnswers((previous) => ({
      ...previous,
      [id]: value,
    }));

    setSubmitted(false);
  }

  function reset() {
    setAnswers({});
    setSubmitted(false);
  }

  return (
    <section className="fib-exercise">
      <p className="fib-label">
        Mathematical Challenge
      </p>

      <h3>{exercise.title}</h3>

      <p>{exercise.question}</p>

      <form
        onSubmit={(event) => {
          event.preventDefault();

          if (allFilled) {
            setSubmitted(true);
          }
        }}
      >
        <div className="fib-equation">
          {exercise.parts.map((part, index) => {
            if (part.type === "math") {
              return (
                <span
                  key={index}
                  className="fib-math"
                  dangerouslySetInnerHTML={{
                    __html: katex.renderToString(
                      part.tex,
                      {
                        throwOnError: false,
                        displayMode: false,
                      }
                    ),
                  }}
                />
              );
            }

            const blank = exercise.blanks.find(
              (item) => item.id === part.blankId
            );

            if (!blank) return null;

            const correct = checkEquationBlank(
              answers[blank.id] ?? "",
              blank
            );

            const status = submitted
              ? correct
                ? "fib-correct"
                : "fib-incorrect"
              : "";

            return (
              <input
                key={blank.id}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                aria-label={blank.label}
                aria-invalid={submitted && !correct}
                className={`fib-input ${status}`}
                value={answers[blank.id] ?? ""}
                onChange={(event) =>
                  updateAnswer(
                    blank.id,
                    event.target.value
                  )
                }
                placeholder="?"
              />
            );
          })}
        </div>

        {submitted && (
          <div
            className="fib-feedback"
            role="status"
          >
            {allCorrect ? (
              <>
                <strong>Correct!</strong>
                <p>{exercise.successFeedback}</p>
              </>
            ) : (
              <>
                <strong>Keep working!</strong>

                {exercise.blanks
                  .filter(
                    (blank) =>
                      !checkEquationBlank(
                        answers[blank.id] ?? "",
                        blank
                      )
                  )
                  .map((blank) => (
                    <p key={blank.id}>
                      <strong>{blank.label}:</strong>{" "}
                      {blank.hint}
                    </p>
                  ))}
              </>
            )}
          </div>
        )}

        <button
          type="submit"
          className="fib-check"
          disabled={!allFilled || submitted}
        >
          Check Answer
        </button>

        {submitted && (
          <button
            type="button"
            className="fib-reset"
            onClick={reset}
          >
            Try Again
          </button>
        )}
      </form>
    </section>
  );
}
