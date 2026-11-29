import { useId, useState } from "react";
import "./ExploreFurther.css";

export interface ExploreFurtherQuestion<ActionId extends string = string> {
  readonly id: string;
  readonly question: string;
  readonly explanation: string;
  readonly actionId?: ActionId;
}
export interface ExploreFurtherQuestionSet<ActionId extends string = string> {
  readonly id: string;
  readonly questions: readonly ExploreFurtherQuestion<ActionId>[];
}
export interface ExploreFurtherProps<ActionId extends string = string> {
  readonly questionSets: readonly ExploreFurtherQuestionSet<ActionId>[];
  /** Host-owned allowlisted action dispatch; absent means no experiment controls. */
  /** Suppress the inner heading when a canonical DiscoverSection already labels it. */
  readonly showHeading?: boolean;
  readonly onAction?: (actionId: ActionId) => void;
}

/** Only set selection and expanded question IDs are state; never an experiment vector. */
export default function ExploreFurther<ActionId extends string>({ questionSets, onAction, showHeading = true }: ExploreFurtherProps<ActionId>) {
  const id = `explore-further-${useId().replace(/:/g, "")}`;
  const [view, setView] = useState<{ setIndex: number; expanded: readonly string[] }>({ setIndex: 0, expanded: [] });
  const questions = questionSets.flatMap((set) => set.questions);
  if (!questionSets.length || new Set(questionSets.map((set) => set.id)).size !== questionSets.length ||
      new Set(questions.map((q) => q.id)).size !== questions.length ||
      questionSets.some((set) => !set.id.trim() || !set.questions.length) ||
      questions.some((q) => !q.id.trim() || !q.question.trim() || !q.explanation.trim() || (q.actionId !== undefined && !q.actionId.trim()))) {
    throw new Error("ExploreFurther requires nonempty sets, unique stable IDs, questions and explanations.");
  }
  const setIndex = view.setIndex % questionSets.length;
  const current = questionSets[setIndex];
  const Container = showHeading ? "section" : "div";
  return <Container className="explore-further" aria-labelledby={showHeading ? `${id}-heading` : undefined}>
    {showHeading && <h4 id={`${id}-heading`}>Explore Further</h4>}
    <p className="explore-further-status" role="status">Curated question set {setIndex + 1} of {questionSets.length}</p>
    <div className="explore-further-questions" data-question-set={current.id}>
      {current.questions.map((question) => <details key={question.id} data-question-id={question.id}
        open={view.expanded.includes(question.id)}
        onToggle={(event) => {
          const open = event.currentTarget.open;
          setView((previous) => {
            if (previous.expanded.includes(question.id) === open) return previous;
            return { ...previous, expanded: open ? [...previous.expanded, question.id] : previous.expanded.filter((key) => key !== question.id) };
          });
        }}>
        <summary>{question.question}</summary>
        <div className="explore-further-explanation">
          <p>{question.explanation}</p>
          {question.actionId !== undefined && onAction && <button type="button" className="explore-further-action"
            data-action-id={question.actionId} onClick={() => onAction(question.actionId!)}
          >Try in the experiment<span className="explore-further-sr-only">: {question.question}</span></button>}
        </div>
      </details>)}
    </div>
    {questionSets.length > 1 && <button type="button" className="explore-further-more"
      onClick={() => setView((previous) => ({ ...previous, setIndex: (previous.setIndex + 1) % questionSets.length }))}
    >Show more questions</button>}
  </Container>;
}
