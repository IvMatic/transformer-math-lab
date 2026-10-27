
import { useState } from "react";
import type { NumericExercise as ExerciseData } from "../../exercises/types";
import { checkNumericAnswer } from "../../lib/exercises/checkNumericAnswer";
import "./NumericExercise.css";


interface Props {
  exercise: ExerciseData;
}

export default function NumericExercise({ exercise }: Props) {
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);

  function checkAnswer() {
    const result = checkNumericAnswer(answer, exercise);

    setFeedback(result.feedback);
    setIsCorrect(result.correct);
  }

  return (
    <section className="numeric-exercise">
      <h3>{exercise.title}</h3>
      <p>{exercise.question}</p>

      <label htmlFor={exercise.id}>
        Your answer
      </label>

      <input
        id={exercise.id}
        type="number"
        step="any"
        value={answer}
        onChange={(event) => {
          setAnswer(event.target.value);
          setFeedback("");
          setIsCorrect(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            checkAnswer();
          }
        }}
      />

      <button type="button" onClick={checkAnswer}>
        Check Answer
      </button>

      {feedback && (
        <p
          role="status"
          className={
            isCorrect
              ? "numeric-feedback correct"
              : "numeric-feedback"
          }
        >
          {feedback}
        </p>
      )}
    </section>
  );
}
