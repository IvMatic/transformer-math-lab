
import { useState } from "react";
import { vectorMagnitude } from "../../lib/math/vectors";
import "./VectorMagnitudeExercise.css";

export default function VectorMagnitudeExercise() {
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);

  const vector = { x: -3, y: 4 };
  const correctMagnitude = vectorMagnitude(vector);

  function checkAnswer() {
    if (answer.trim() === "") {
      setFeedback("Enter an answer before checking.");
      setIsCorrect(false);
      return;
    }

    const numericAnswer = Number(answer);

    if (!Number.isFinite(numericAnswer)) {
      setFeedback("Please enter a valid number.");
      setIsCorrect(false);
      return;
    }

    if (Math.abs(numericAnswer - correctMagnitude) < 0.001) {
      setFeedback(
        "Correct! Squaring the components gives 9 and 16. " +
        "Their sum is 25, and the square root is 5."
      );
      setIsCorrect(true);
      return;
    }

    if (numericAnswer === -5) {
      setFeedback(
        "Your answer has the correct absolute value, but " +
        "a vector's magnitude represents length. " +
        "Length cannot be negative."
      );
    } else if (numericAnswer === 7) {
      setFeedback(
        "You may have added the absolute values of the " +
        "components: 3 + 4 = 7. " +
        "Euclidean magnitude uses the Pythagorean theorem instead."
      );
    } else if (numericAnswer === 25) {
      setFeedback(
        "You correctly calculated the sum of the squares! " +
        "But 25 is the squared magnitude. " +
        "What final operation is missing?"
      );
    } else {
      setFeedback(
        "Not quite. Square both components, add the results, " +
        "and then take the square root. Try again."
      );
    }

    setIsCorrect(false);
  }

  return (
    <section className="math-exercise">
      <h3>Calculate the Vector Magnitude</h3>

      <p>
        Given the vector <strong>v = (-3, 4)</strong>,
        calculate its Euclidean magnitude.
      </p>

      <label htmlFor="magnitude-answer">
        Your answer
      </label>

      <input
        id="magnitude-answer"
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
          className={isCorrect ? "feedback-correct" : "feedback"}
          role="status"
        >
          {feedback}
        </p>
      )}
    </section>
  );
}
