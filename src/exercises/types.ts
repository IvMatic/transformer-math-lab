
export interface NumericExercise {
  id: string;
  title: string;
  question: string;
  correctAnswer: number;
  tolerance?: number;
  successFeedback: string;
  generalHint: string;
  mistakes?: {
    answer: number;
    feedback: string;
  }[];
}


export interface MultipleChoiceOption {
  id: string;
  text: string;
  feedback: string;
}

export interface MultipleChoiceExercise {
  id: string;
  title: string;
  question: string;
  options: MultipleChoiceOption[];
  correctOptionId: string;
}



export interface EquationBlank {
  id: string;
  label: string;
  correctAnswer: number;
  tolerance?: number;
  hint: string;
}

export type EquationPart =
  | {
      type: "math";
      tex: string;
    }
  | {
      type: "blank";
      blankId: string;
    };

export interface FillInBlankExercise {
  id: string;
  title: string;
  question: string;
  parts: EquationPart[];
  blanks: EquationBlank[];
  successFeedback: string;
}
